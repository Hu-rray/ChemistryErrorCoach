"""Loopback server. Only the five public assets and specific coaching actions are served."""
from pathlib import Path
import usage
import json, webbrowser, threading, http.client, sys
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from tamu_client import configuration, request, GatewayError
from coach import CoachError, new_practice, read_photos, read_practice, analyze, check

ROOT=Path(__file__).resolve().parent
PORT=8017
HOST=f"127.0.0.1:{PORT}"
URL="http://"+HOST
ASSETS={"/":"index.html","/app.js":"app.js","/style.css":"style.css","/flask.svg":"flask.svg"}
def access(_):
    key,model=configuration()
    models=request("/models",key)
    if model not in [i.get("id") for i in models.get("data",[])]:
        raise CoachError("The configured model is unavailable. Check your TAMU model access.")
    return {"ready":True}
def billing(_):
    key,model=configuration()
    data=usage.public_billing(request("/tamus/billing",key))
    return {"model":model, "shared":data}

ROUTES={"/api/practice":new_practice,"/api/usage":lambda _:usage.aggregate(),"/api/billing":billing,"/api/read":read_photos,"/api/read-practice":read_practice,"/api/analyze":analyze,"/api/check":check,"/api/access":access}
class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,data,code=200,kind="application/json"):
        if isinstance(data,dict) and usage.current.get() is not None:
            data=dict(data, tokenUsage=usage.current.get())
        if not isinstance(data,bytes): data=json.dumps(data,ensure_ascii=False,allow_nan=False).encode()
        self.send_response(code)
        self.send_header("Content-Type",kind+"; charset=utf-8")
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get("Host")!=HOST: return self.reply({},403)
        if self.path=="/healthz":return self.reply({"app":"ChemistryErrorCoach"})
        if self.path not in ASSETS:return self.reply({},404)
        file=ROOT/ASSETS[self.path]
        self.reply(file.read_bytes(),kind={".html":"text/html",".css":"text/css",".js":"text/javascript",".svg":"image/svg+xml"}[file.suffix])
    def do_POST(self):
        usage.current.set(None)
        if self.headers.get("Host")!=HOST or self.headers.get("Origin")!=URL or self.headers.get_content_type()!="application/json":
            return self.reply({},403)
        if self.path=="/api/stop":
            self.reply({"stopped":True})
            threading.Thread(target=self.server.shutdown,daemon=True).start()
            return
        if self.path not in ROUTES: return self.reply({},404)
        try:
            size=int(self.headers.get("Content-Length","0"))
            if not 0<size<12500000: return self.reply({"error":"Choose smaller files."},413)
            data=json.loads(self.rfile.read(size))
            if not isinstance(data,dict):return self.reply({},400)
            self.reply(ROUTES[self.path](data))
        except GatewayError as exc:
            detail=str(exc)
            login="sign-in" in detail
            if login:
                error="TAMU sign-in required. Connect Cloudflare WARP, sign in, then retry here."
            elif "TAMU_OPENAI_API_KEY" in detail:
                error="TAMU key missing. If .env is missing, copy .env.example to .env beside server.py. Set TAMU_OPENAI_API_KEY in .env, save the file, and select TAMU access again."
            else:
                error="TAMU could not complete this request. Check WARP and access, then retry or try the example."
            self.reply({"error":error,"login":login,"gateway":True},502)
        except CoachError as exc:
            self.reply({"error":str(exc)},422)
        except (BrokenPipeError,ConnectionResetError): pass
        except Exception as exc:
            print("Request failed:",type(exc).__name__)
            self.reply({"error":"Could not process this submission. Check your input and try again."},400)

if __name__=="__main__":
    if "--stop" in sys.argv:
        conn=http.client.HTTPConnection("127.0.0.1",PORT,timeout=3)
        try:
            conn.request("GET","/healthz")
            if json.load(conn.getresponse()).get("app")=="ChemistryErrorCoach":
                conn.request("POST","/api/stop","{}",{"Origin":URL,"Content-Type":"application/json"})
                print(conn.getresponse().read().decode())
        except ConnectionRefusedError:
            print("Already stopped.")
        sys.exit(0)
    launch="--no-browser" not in sys.argv
    try:
        server=ThreadingHTTPServer(("127.0.0.1",PORT),Handler)
    except OSError:
        conn=http.client.HTTPConnection("127.0.0.1",PORT,timeout=2)
        conn.request("GET","/healthz")
        if json.load(conn.getresponse()).get("app")=="ChemistryErrorCoach" and launch:
            webbrowser.open(URL)
            sys.exit(0)
        raise
    print("Chemistry Error Coach  |  "+URL+"\nKeep this window open. Press Ctrl+C to stop.")
    if launch: threading.Timer(.4,webbrowser.open,args=(URL,)).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()
