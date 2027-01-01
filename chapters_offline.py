from qa import *
p=page(375,700)
p.goto(origin);p.wait_for_timeout(2150);p.evaluate("switchView('usage')");p.wait_for_timeout(250)
for k,n in [('basic',18),('observatory',10),('course',8)]:
 p.click('[data-film='+k+']')
 p.wait_for_function('film254.currentTime>0 && film254.videoWidth>0')
 starts=p.evaluate('Array.from(chapters254.options,o=>o.text.split("　")[0])')
 for i,t in enumerate(starts):
  m,s=map(int,t.split(':'));sec=60*m+s
  if i:p.select_option('#chapters254',str(i))
  p.wait_for_function('x=>film254.readyState>=2 && !film254.seeking && film254.currentTime>=x && film254.currentTime<x+3',arg=sec)
  assert p.evaluate('chapters254.selectedIndex')==i
 print(k,n,'OK')
p.close()
ctx=b.new_context(viewport={'width':380,'height':775},locale='ja-JP')
ctx.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
p=ctx.new_page();p.set_default_timeout(22000);p.add_init_script("localStorage.setItem('manakuru.tutorial238.seen','1')")
p.goto(origin)
p.wait_for_function('!!navigator.serviceWorker.controller')
print('sw',p.evaluate('caches.keys()'))
import json
version=json.loads((root/'release2365.json').read_text())['version']
items=p.evaluate('async version=> (await (await caches.open("manakuru-yellow-v"+version)).keys()).map(x=>x.url)',version)
assert not any('.mp4' in u for u in items)
assert origin+'guides254.js' in items and origin+'tutorial238.js' in items
ctx.set_offline(True);p.reload(wait_until='domcontentloaded');p.wait_for_timeout(2600)
print('offline',p.evaluate('typeof window.ManaGuides254'),p.evaluate('typeof window.ManakuruTutorial238'))
p.evaluate('switchView("usage")');p.click('#tutorial238Replay');p.click('#tutorial238 [data-act=trial]');p.click('#tutorial238 [data-act=reveal]')
assert '扇状地' in p.locator('#tutorial238').inner_text()
print('offline trial passed')
b.close();pw.stop();srv.shutdown()
