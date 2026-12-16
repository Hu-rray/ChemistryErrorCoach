"""Loopback server. Only the public assets and specific coaching actions are served."""
from pathlib import Path
import errno
import hashlib
import time
import json, webbrowser, threading, http.client, sys
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from tamu_client import SIGN_IN, GatewayError
from coach import CoachError, new_practice, read_photos, read_practice, analyze, check

ROOT=Path(__file__).resolve().parent
PORT=8017
HOST=f"127.0.0.1:{PORT}"
URL="http://"+HOST
ASSETS={"/":"index.html","/app.js":"app.js","/style.css":"style.css","/flask.svg":"flask.svg",
        "/coach-tiger.png":"coach-tiger.png"}

# An already running Python process retains its imports even when the browser
# sees newly updated files. Compare the loaded build when the launcher runs.
APP="ChemistryErrorCoach"
SOURCES=("server.py","practice.py","coach.py","tamu_client.py",*ASSETS.values())
BUILD=hashlib.sha256(b"\0".join((ROOT/name).read_bytes() for name in SOURCES)).hexdigest()[:16]

ROUTES={
    "/api/practice":new_practice, "/api/read":read_photos,
    "/api/read-practice":read_practice, "/api/analyze":analyze, "/api/check":check,
}

class Handler(BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,data,code=200,kind="application/json"):
        if not isinstance(data,bytes): data=json.dumps(data,ensure_ascii=False,allow_nan=False).encode()
        self.send_response(code)
        self.send_header("Content-Type",kind if kind=="image/png" else kind+"; charset=utf-8")
        self.send_header("Content-Length",str(len(data)))
        self.send_header("Cache-Control","no-store")
        self.send_header("X-Content-Type-Options","nosniff")
        self.send_header("Referrer-Policy","no-referrer")
        self.send_header("Content-Security-Policy","default-src 'self'; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'")
        self.end_headers()
        self.wfile.write(data)
    def do_GET(self):
        if self.headers.get("Host")!=HOST: return self.reply({},403)
        if self.path=="/sign-in":
            self.send_response(302)
            self.send_header("Location",SIGN_IN)
            self.send_header("Cache-Control","no-store")
            self.send_header("Referrer-Policy","no-referrer")
            self.end_headers()
            return
        if self.path=="/healthz":return self.reply({"app":APP,"build":BUILD})
        if self.path not in ASSETS:return self.reply({},404)
        file=ROOT/ASSETS[self.path]
        self.reply(file.read_bytes(),kind={".html":"text/html",".css":"text/css",".js":"text/javascript",".svg":"image/svg+xml",".png":"image/png"}[file.suffix])
    def do_POST(self):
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
                error="Your session needs verification. Check your network connection, sign in, then retry."
            elif "API_KEY" in detail:
                error="Missing API key. Copy .env.example to .env beside server.py and set API_KEY in .env."
            else:
                error="The coach could not connect. Check your network and API access, then retry."
            self.reply({"error":error,"login":login,"gateway":True},502)
        except CoachError as exc:
            self.reply({"error":str(exc)},422)
        except (BrokenPipeError,ConnectionResetError): pass
        except Exception as exc:
            print("Request failed:",type(exc).__name__)
            self.reply({"error":"Could not process this submission. Check your input and try again."},400)

def running_server(stop=False):
    """Reuse a matching build or retire an older coach on the same port."""
    conn=http.client.HTTPConnection("127.0.0.1",PORT,timeout=3)
    try:
        try:
            conn.request("GET","/healthz")
        except ConnectionRefusedError:
            return False
        response=conn.getresponse()
        info=json.load(response)
        if response.status!=200 or not isinstance(info,dict) or info.get("app")!=APP:
            raise RuntimeError(f"Another application is using port {PORT}.")
        if not stop and info.get("build")==BUILD:
            return True
        conn.request("POST","/api/stop","{}",{"Origin":URL,"Content-Type":"application/json"})
        response=conn.getresponse()
        if response.status!=200 or not json.load(response).get("stopped"):
            raise RuntimeError("Close the previous coach window and start the app again.")
        return False
    finally:
        conn.close()

def start_server():
    # Shutdown completes just after the old server acknowledges the stop request.
    deadline=time.monotonic()+5
    while True:
        try:
            return ThreadingHTTPServer(("127.0.0.1",PORT),Handler)
        except OSError as exc:
            if exc.errno not in (errno.EADDRINUSE,10048) or time.monotonic()>=deadline:
                raise
            time.sleep(0.1)

if __name__=="__main__":
    if "--stop" in sys.argv:
        running_server(stop=True)
        sys.exit(0)
    launch="--no-browser" not in sys.argv
    if running_server():
        if launch: webbrowser.open(URL)
        sys.exit(0)
    server=start_server()
    print("Chemistry Error Coach  |  "+URL+"\nKeep this window open. Press Ctrl+C to stop.")
    if launch: threading.Timer(.4,webbrowser.open,args=(URL,)).start()
    try: server.serve_forever()
    except KeyboardInterrupt: pass
    finally: server.server_close()
