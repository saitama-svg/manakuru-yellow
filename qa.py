import os,threading,sys,re
from functools import partial
from pathlib import Path
from http.server import SimpleHTTPRequestHandler,ThreadingHTTPServer
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parents[2]
class Files(SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def handle(self):
  try: super().handle()
  except (BrokenPipeError,ConnectionResetError):pass
 def do_GET(self):
  file=Path(self.translate_path(self.path))
  if file.suffix!='.mp4' or not file.exists():return super().do_GET()
  size=file.stat().st_size;r=self.headers.get('Range')
  i,j=0,size-1
  if r:
   a,b=r[6:].split('-');i=int(a);j=int(b) if b else size-1
  self.send_response(206 if r else 200)
  if r:self.send_header('Content-Range',f'bytes {i}-{j}/{size}')
  self.send_header('Accept-Ranges','bytes');self.send_header('Content-Length',str(j-i+1));self.send_header('Content-Type','video/mp4');self.end_headers()
  with file.open('rb') as f:f.seek(i);self.wfile.write(f.read(j-i+1))
srv=ThreadingHTTPServer(('127.0.0.1',0),partial(Files,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
origin='http://127.0.0.1:%d/'%srv.server_port
pw=sync_playwright().start()
b=pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
def page(w,h,init="localStorage.setItem('manakuru.tutorial238.seen','1')"):
 p=b.new_page(viewport={'width':w,'height':h},locale='ja-JP',timezone_id='Asia/Tokyo',service_workers='block',reduced_motion='reduce')
 p.set_default_timeout(6000)
 p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
 p.on('pageerror',lambda e:print('pageerror',str(e)[:130]))
 if init:p.add_init_script(init)
 return p
