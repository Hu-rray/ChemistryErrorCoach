"""Portable TAMU-only chat client (Python standard library + curl)."""

import json
import os
from pathlib import Path
import subprocess

import tempfile
import usage

ROOT = Path(__file__).resolve().parent
BASE_URL = "https://gateway.api.tamu.ai/v1"
SIGN_IN = "https://tamucs.cloudflareaccess.com/cdn-cgi/access/refresh-identity"


class GatewayError(Exception):
    pass


def configuration():
    config = {}
    env_file = ROOT / ".env"
    if not env_file.exists():
        env_file = ROOT.parent / "TAMU-GPT-Student-Package" / ".env"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8-sig").splitlines():
            if line.strip() and not line.lstrip().startswith("#") and "=" in line:
                name, value = line.split("=", 1)
                config[name.strip()] = value.strip().strip("\"'")
    # Each student copy uses its own project configuration. Inherited OpenAI,
    # Codex, and TAMU environment variables cannot change the billing connection.
    if config.get("TAMU_OPENAI_BASE_URL", BASE_URL).rstrip("/") != BASE_URL:
        raise GatewayError("This launcher sends requests only to the TAMU gateway.")
    key = config.get("TAMU_OPENAI_API_KEY", "")
    if not key or key == "your-tamu-billing-key" or any(c in key for c in "\r\n"):
        raise GatewayError("Set TAMU_OPENAI_API_KEY in the .env file beside this launcher.")
    model = config.get("TAMU_MODEL", "gpt-6-astra")
    if model != "gpt-6-astra":
        raise GatewayError("This student package is configured for gpt-6-astra. Check TAMU_MODEL in .env.")
    return key, model


def request(path, key, payload=None):
    # Supply credentials through stdin, never through process arguments.
    options = {
        "url": BASE_URL + path,
        "header": "Authorization: Bearer " + key,
    }
    lines = [f"{name} = {json.dumps(value)}" for name, value in options.items()]
    lines.append('header = "Accept: application/json"')
    body_path = None
    try:
        if payload is not None:
            # A body file avoids curl's config-line limit for base64 attachments.
            with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", prefix="tamu-gpt-", suffix=".json", delete=False) as body_file:
                body_path = body_file.name
                json.dump(payload, body_file, ensure_ascii=False)
            lines.append('header = "Content-Type: application/json"')
            lines.append("data-binary = " + json.dumps("@" + body_path.replace("\\", "/")))
        result = subprocess.run(
            ["curl.exe" if os.name == "nt" else "curl", "--disable", "--silent", "--show-error", "--connect-timeout", "15",
             "--max-time", "180", "--write-out", "\n%{http_code}", "--config", "-"],
            input=("\n".join(lines) + "\n").encode("utf-8"),
            capture_output=True, timeout=190,
            creationflags=subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0,
        )
    except FileNotFoundError as exc:
        raise GatewayError("curl is required but was not found. Install curl, then run Check TAMU Access again.") from exc
    except subprocess.TimeoutExpired as exc:
        raise GatewayError("Request timed out. It may have been processed; it was not retried.") from exc
    finally:
        if body_path is not None:
            Path(body_path).unlink(missing_ok=True)
    if result.returncode:
        detail = result.stderr.decode("utf-8", errors="replace").replace(key, "[redacted]")
        raise GatewayError("Connection failed. Check Cloudflare WARP. " + detail.strip())
    body, _, status = result.stdout.decode("utf-8", errors="replace").rpartition("\n")
    if status in ("301", "302", "303", "307", "308", "401", "403"):
        raise GatewayError(
            f"TAMU sign-in or access is required (HTTP {status}). Keep Cloudflare WARP connected, "
            f"then sign in at:\n{SIGN_IN}\nIf this continues after sign-in, ask TAMU to check your gateway access."
        )
    try:
        data = json.loads(body)
    except ValueError as exc:
        raise GatewayError(f"TAMU returned an unexpected response (HTTP {status}).") from exc
    if not status.startswith("2") or (isinstance(data, dict) and data.get("error")):
        detail = json.dumps(data, ensure_ascii=False).replace(key, "[redacted]")
        raise GatewayError(f"TAMU gateway error (HTTP {status}): {detail[:1200]}")
    return data


def generate_reply(key, model, messages, max_tokens):
    # TAMU's Responses endpoint reads PDF contents; its Chat Completions route
    # may accept a PDF block without making the PDF available to the model.
    inputs = []
    for message in messages:
        content = message["content"]
        if isinstance(content, list):
            converted = []
            for part in content:
                if part["type"] == "text":
                    converted.append({"type": "input_text", "text": part["text"]})
                elif part["type"] == "image_url":
                    converted.append({"type": "input_image", "image_url": part["image_url"]["url"]})
                elif part["type"] == "file":
                    converted.append({"type": "input_file", **{key: value for key, value in part["file"].items() if key != "workspace_path"}})
                else:
                    raise GatewayError("Unsupported attachment content.")
            content = converted
        inputs.append({"role": message["role"], "content": content})
    payload = {"model": model, "input": inputs, "max_output_tokens": max_tokens, "store": False}
    if model == "gpt-6-astra":
        payload["reasoning"] = {"effort": "low"}
    response = request("/responses", key, payload)
    usage.record(response.get("usage"))
    answers = []
    for output in response.get("output", []):
        if output.get("type") == "message":
            for part in output.get("content", []):
                if part.get("type") == "output_text":
                    answers.append(part["text"])
                elif part.get("type") == "refusal":
                    answers.append(part["refusal"])
    answer = "\n".join(answers)
    if not answer:
        raise GatewayError("No answer text was returned. Try a larger --max-tokens value.")
    return answer, response.get("status") == "incomplete"
