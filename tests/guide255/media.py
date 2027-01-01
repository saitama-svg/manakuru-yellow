from qa import *
for w,h in [(390,844),(1366,800)]:
 p=page(w,h);ev=p.evaluate;wait=p.wait_for_timeout;req=[]
 p.on('request',lambda r:req.append(r.url) if '.mp4' in r.url else None)
 p.goto(origin);wait(2500)
 ev("switchView('usage')");wait(500)
 print(w,'boot',req,ev('[document.documentElement.scrollWidth,film254.canPlayType("video/mp4"),document.querySelector("dialog[open]")?.id]'))
 assert not req
 for name,n in [('basic',18),('observatory',10),('course',8)]:
  p.click('[data-film='+name+']');wait(650)
  print(name,ev('[film254.readyState,film254.error?.message,film254.currentTime,chapters254.length]'))
  p.wait_for_function('film254.currentTime>0 && film254.videoWidth>0')
  assert ev('chapters254.length')==n
  p.select_option('#chapters254',str(n-1));wait(450)
  assert ev('film254.currentTime>=film254.duration-12')
  if name=='observatory':
   p.click('#go254');wait(250);assert ev('mkGameHub.open && film254.paused');ev('mkGameHub.close()')
 p.click('#trailer254 summary');wait(250)
 assert ev('film254.paused && viewer254.hidden')
 ev('pv250Player.play()');wait(300);p.click('[data-film=basic]');wait(350)
 assert ev('pv250Player.paused && !film254.paused')
 p.click('#go254');wait(200)
 assert ev('film254.paused && viewer254.hidden && libraryTab.classList.contains("active")')
 ev("switchView('usage')");wait(200)
 p.route('**/course254.mp4*',lambda r:r.abort());p.click('[data-film=course]');p.wait_for_selector('#retry254')
 p.unroute('**/course254.mp4*');p.click('#retry254');p.wait_for_function('film254.currentTime>0')
 p.click('#go254');wait(250);assert ev('courseTab.classList.contains("active")')
 print('ok',w);p.close()
b.close();pw.stop();srv.shutdown()
