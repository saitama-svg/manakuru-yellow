"""Local v261 exercise using disposable data and Chromium touch events. Run with qa.py."""
from qa import *
errors=[]
p=b.new_page(viewport=dict(width=390,height=844),is_mobile=True,has_touch=True,device_scale_factor=2,
             locale='ja-JP',timezone_id='Asia/Tokyo',service_workers='block',reduced_motion='reduce')
p.route('**/*',lambda r:r.continue_() if r.request.url.startswith(origin) else r.abort())
p.on('pageerror',lambda e: errors.append(str(e)))
p.add_init_script("localStorage.setItem('manakuru.tutorial238.seen','1')")
p.set_default_timeout(6000)
ev=p.evaluate
loc=p.locator
def size(w,h):
 p.set_viewport_size(dict(width=w,height=h));p.wait_for_timeout(100)
def tap(selector):
 loc(selector).first.tap();p.wait_for_timeout(90)
def tool(name):tap('#notes206 [data-writing-action="'+name+'"]')
def start(words):
 ev("""words=>{deckLibrary=[{id:'d261',title:'中学英語',words,updatedAt:Date.now(),direction:'forward',
 questionCount:'all',spacedReviewEnabled:true}]; openDeck(deckLibrary[0],false);switchView('home205')}""",words)
 p.wait_for_timeout(250);tap('main.home button[data-a="begin"]')
 p.wait_for_selector('#focus206:not([hidden])')
 if not ev('outputHandwritingDetails.open'):tap('#write206')
def layout():
 return ev("""() => {
 const root=document.getElementById('focus206'), box=e=>e.getBoundingClientRect(),can=box(outputHandwritingCanvas);
 const inside=e=>{const r=box(e);return r.top>=-1&&r.bottom<=innerHeight+1&&r.left>=-1&&r.right<=innerWidth+1&&r.width>0};
 const bar=[...root.querySelectorAll('.handwriting-toolbar>*')];
 const buttons=[...root.querySelectorAll('#controls206 button')].filter(x=>x.offsetWidth);
 return [root.scrollWidth<=root.clientWidth+1,root.scrollHeight<=root.clientHeight+1,
 [...bar,...buttons,outputHandwritingCanvas,display].every(inside),
 bar.length===7&&bar.every(x=>Math.abs(box(x).top-box(bar[0]).top)<2),
 buttons.every(x=>x.offsetHeight>=42&&x.scrollWidth<=x.clientWidth+1),
 can.width>250&&can.height>135,Math.round(can.width),Math.round(can.height)]
 }""")
def ink():
 return ev("""() => {const s=handwritingPads.output,c=s.canvas;
 return s.ctx.getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x>0)}""")
def stroke():
 r=loc('#outputHandwritingCanvas').bounding_box()
 c=p.context.new_cdp_session(p)
 for kind,points in [('touchStart',[(.12,.18)]),('touchMove',[(.5,.87)]),('touchMove',[(.92,.22)]),('touchEnd',[])]:
  c.send('Input.dispatchTouchEvent',dict(type=kind,touchPoints=[dict(x=r['x']+u*r['width'],y=r['y']+v*r['height']) for u,v in points]))
 p.wait_for_function('!handwritingPads.output.current && handwritingPads.output.strokes.length === 1')
 p.wait_for_timeout(300)
 c.detach()
 assert ink() and ev('handwritingPads.output.strokes.length===1')
def exercise():
 p.goto(origin);p.wait_for_timeout(1900)
 start('star\t星\nsky\t空\nmoon\t月')
 zoom='#notes206 .writing21317-expand'
 assert ev('showingQuestion && roundCorrectIndices.length===0')
 ev("""() => {window.trace261=[];for(let name of ['pointerdown','pointerup','click','manakuru:expand-writing'])window.addEventListener(name,e=>trace261.push([name,e.target.id||e.target.className,focus206.className,handwritingPads.output.current!=null]),{capture:true,passive:true})}""")
 stroke()
 data=ev('JSON.stringify(handwritingPads.output.strokes)')
 tap(zoom)
 assert ev("focus206.classList.contains('roomy261')"),ev("trace261")
 size(844,390)
 assert ink() and ev('JSON.stringify(handwritingPads.output.strokes)')==data
 tool('undo');assert not ink()
 tool('redo');assert ink()
 tool('eraser');assert ev('handwritingPads.output.eraser')
 tool('clear');assert not ink() and not ev('handwritingPads.output.eraser')
 stroke();p.keyboard.press('Escape');p.wait_for_timeout(200)
 assert ev("!focus206.classList.contains('roomy261') && !focus206.hidden") and ink()
 tap('#write206');assert not loc('#outputHandwritingCanvas').is_visible()
 tap('#write206');assert ink()
 tap('#studyRevealButton')
 assert ink() and ev('!showingQuestion && !question206.hidden')
 for w,h in [(320,568),(360,640),(390,844),(430,932),(568,320),(667,375),(740,360),(844,390),(932,430),(768,1024),(1024,768),(1366,800)]:
  size(w,h)
  dims=[]
  for expanded in (False,True):
   assert ev("focus206.classList.contains('roomy261')")==expanded
   result=layout()
   assert all(result[:-2]),(w,h,expanded,result)
   dims.append(result[-2:])
   assert ink()
   tap(zoom)
  assert dims[1][0]*dims[1][1]>dims[0][0]*dims[0][1],dims
  print(w,h,dims)
 size(844,390);tap(zoom);tap('#correctBtn')
 assert ev("showingQuestion && roundCorrectIndices.length===1 && focus206.classList.contains('roomy261')") and not ink()
 assert loc('#notes206 [data-writing-action=undo]').is_disabled()
 tap('#studyRevealButton');p.wait_for_timeout(250);tap('#unsureCorrectBtn')
 assert ev('showingQuestion && roundCorrectIndices.length===2 && roundUnsureIndices.length===1')
 # Wait for the existing 235 ms accidental double tap guard at the same coordinates.
 p.wait_for_timeout(260);tap('#studyRevealButton');tap('#wrongBtn')
 assert ev('roundComplete && roundWrongIndices.length===1 && focus206.hidden')
 print('touch drawing, rotate, history, continuous scoring and finish passed')
 size(320,568)
 ev('clearInMemoryRoundState();clearRoundCheckpointForDeck(currentDeckId)')
 start(('同じ意味になるように英語で表しなさい。'*12)+'\t'+'This is a long sentence. '*18+'\n'+'a'*245+'\t'+'b'*190)
 tap(zoom);tap('#studyRevealButton');p.wait_for_timeout(250)
 assert ev('display.scrollTop>0 && display.scrollWidth<=display.clientWidth+1')
 assert all(layout()[:-2])
 tap(zoom);ev("document.body.dataset.userHandwriting='off'")
 p.wait_for_timeout(100)
 assert not loc('#write206').is_visible() and not loc('#outputHandwritingCanvas').is_visible()
 ev("document.body.dataset.userHandwriting='on'");size(568,320)
 tap('#tools236 summary');tap('#normal206')
 for kind,selector in [('output','#rouletteView'),('input','#inputCardView'),('multiStudy','#multiStudyView')]:
  if kind=='input':ev("switchView('inputCard');inputHandwritingDetails.open=true")
  if kind=='multiStudy':
   ev("""() => {deckLibrary.push({...deckLibrary[0],id:'d262',title:'別の問題集',words:'blue\\t青\\nred\\t赤'});switchView('multiStudy')}""")
   tap('#multiStudySelectVisibleBtn');tap('#multiStudyStartBtn')
   ev('multiStudyHandwritingDetails.open=true')
  tap(selector+' .writing21317-expand')
  assert ev("""() => {const d=document.querySelector('dialog[open].writing21317-dialog');
  return d&&d.scrollWidth<=d.clientWidth+1&&d.scrollHeight<=d.clientHeight+1&&d.querySelector('canvas').offsetHeight>=210}"""),kind
  tap('dialog[open] .writing21317-top button')
  assert ev("!document.querySelector('.writing21317-dialog[open]')")
  print(kind,'dialog passed')
 assert not errors,errors
 print('PASS')
try:exercise()
finally:b.close();pw.stop();srv.shutdown()
