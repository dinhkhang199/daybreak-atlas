import json,subprocess,threading
from pathlib import Path
from playwright.sync_api import sync_playwright
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
site=Path(__file__).resolve().parent
class Handler(SimpleHTTPRequestHandler):
 def __init__(self,*a,**opts):super().__init__(*a,directory=str(site),**opts)
server=ThreadingHTTPServer(('127.0.0.1',0),Handler)
threading.Thread(target=server.serve_forever,daemon=True).start()
local=f'http://127.0.0.1:{server.server_port}/'
from html import escape
stories=json.loads(subprocess.check_output(['node','-e',"console.log(JSON.stringify(require('./stories.js')))"],cwd=site))
with sync_playwright() as pw:
 browser=pw.chromium.launch()
 page=browser.new_page(viewport={'width':1200,'height':630})
 page.goto(local+'sado.html')
 for z in [dict(id='cover',title='Good news from around the world',place='Six illustrated stories + live headlines',topic='A morning edition')]+stories:
  name=z['id'];cover=name=='cover'
  sz=77 if cover else 68 if len(z['title'])<42 else 58 if len(z['title'])<60 else 50
  page.set_content(f'''<!doctype html><html lang="en"><head><base href="{local}"><style>
  *{{box-sizing:border-box}}body{{margin:0;color:#123b32;background:#fbf7eb;display:grid;height:630px;grid-template-columns:585px 615px;font-family:system-ui,sans-serif}}
  section{{display:flex;flex-direction:column;justify-content:space-between;padding:49px 22px 48px 54px}}
  img.scene{{width:615px;height:630px;object-fit:cover;object-position:{82 if name in ["cover","sado"] else 50}% 50%}}
  .brand{{font:700 48px/1 Georgia;letter-spacing:-3px;display:flex;align-items:center;gap:12px}}
  h1{{font:normal {sz}px/1.01 Georgia;margin:20px 0 22px;letter-spacing:-.043em;text-wrap:balance}}
  .tag{{font-size:16px;font-weight:650;color:#ba4324;letter-spacing:.16em;text-transform:uppercase}}
  .bottom{{border-top:2px solid #163b32;font:600 19px system-ui;display:flex;align-items:center;justify-content:space-between;margin-right:28px;padding-top:20px}}
  span{{font:500 20px system-ui;color:#50675c}}b{{color:#b44326}}
  </style></head><body><section>
  <div class="brand"><img src="mark.svg" width="62">Daybreak</div>
  <div><div class="tag">{z['topic']}</div><h1>{escape(z['title'])}</h1><span>{escape(z['place'])}</span></div>
  <div class="bottom">poidh <b>Base / #1627</b></div>
  </section><img class="scene" src="art/{'sado'if cover else name}.svg"></body></html>''')
  assert page.evaluate('document.body.scrollHeight===630 && [...document.images].every(i=>i.complete && i.naturalWidth>0)')
  page.screenshot(path=str(site/('art/'+name+'.png')))
 browser.close()
server.shutdown()
