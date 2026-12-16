import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import tamu_client as client


class ClientTests(unittest.TestCase):
    def test_project_key_and_existing_installations(self):
        with tempfile.TemporaryDirectory() as folder, patch.object(client, "ROOT", Path(folder)):
            env = Path(folder) / ".env"
            env.write_text("API_KEY=your-project-api-key")
            with self.assertRaises(client.GatewayError):
                client.configuration()
            for name in ("API_KEY", "TAMU_OPENAI_API_KEY"):
                env.write_text(f"{name}=example-key")
                self.assertEqual(client.configuration(), ("example-key", "gpt-6-astra"))

    def test_response_text(self):
        response = {"output": [{"type": "message", "content": [
            {"type": "output_text", "text": "Checked"}
        ]}]}
        with patch.object(client, "request", return_value=response) as request:
            result = client.generate_reply("example-key", "gpt-6-astra", [], 100)
        self.assertEqual(result, ("Checked", False))
        self.assertEqual(request.call_args.args[0], "/responses")

    def test_missing_text(self):
        with patch.object(client, "request", return_value={"output": []}):
            with self.assertRaises(client.GatewayError):
                client.generate_reply("example-key", "gpt-6-astra", [], 100)
