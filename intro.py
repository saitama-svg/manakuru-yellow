from qa import *
p=page(390,844,'');ev=p.evaluate;wait=p.wait_for_timeout
p.goto(origin);wait(4200)
print('first',ev('[tutorial238.open,document.body.className,libraryInitialized,deckLibrary.length,document.querySelector("dialog[open]")?.id,!!document.getElementById("startupSplash"),window.ManakuruWallet?.signed(),document.querySelector("#mky205")?.shadowRoot?.querySelector("main.home")?.className]'))
def tap(a):
 p.click('#tutorial238 [data-act='+a+']');wait(125)
def data():
 return ev('JSON.stringify([deckLibrary,currentDeckId,Object.entries(localStorage).filter(([k])=>/wallet|points|progress|deck|round|companion|review|score/.test(k))])')
assert ev('tutorial238.open')
initial=data()
for grade in ['yes','no','unsure']:
 tap('trial');tap('reveal');assert '扇状地' in p.locator('#tutorial238').inner_text()
 tap(grade)
 if grade!='unsure':tap('home')
assert data()==initial
tap('review');p.wait_for_function('film254.currentTime>=79 && film254.videoWidth>0')
print('jump',ev('[film254.currentTime,chapters254.selectedIndex]'))
p.click('#tutorial238Replay');assert ev('film254.paused');tap('movies');tap('partner')
p.wait_for_function('film254.currentTime>=91 && film254.videoWidth>0')
print('partner',ev('[film254.currentTime,chapters254.selectedIndex]'))
p.reload();wait(4100);assert not ev('tutorial238.open')
p.locator('#mky205 [data-a=trial]').first.click();tap('reveal');tap('yes');tap('geo');wait(300)
print('geo',ev('[officialGeographyGroup.open,officialGeographyGroup.getClientRects().length]'))
assert ev('officialGeographyGroup.open && officialGeographyGroup.getClientRects().length')
for w,h in [(320,568),(1366,768),(844,390)]:
 p.set_viewport_size({'width':w,'height':h});ev("switchView('usage')");wait(300);p.click('#tutorial238Replay');wait(150)
 assert ev('tutorial238.scrollWidth<=tutorial238.clientWidth+1')
 tap('movies');assert ev('tutorial238.scrollWidth<=tutorial238.clientWidth+1')
 p.keyboard.press('Escape');wait(180);assert not ev('tutorial238.open')
for act,tab in [('register','registerTab'),('course','courseTab'),('official','officialGeographyGroup')]:
 ev("switchView('usage')");wait(300);p.click('#tutorial238Replay');tap(act);wait(300)
 print(act,ev(tab+'.className'))
 assert ev(tab+('.getClientRects().length' if act=='official' else '.classList.contains("active")'))
p.close()
cases=[]
for k in ['signed','busy','deck','input','link']:
 q=page(360,760,'')
 q.goto(origin+('?title=test' if k=='link' else ''))
 if k=='signed':q.evaluate("window.ManakuruWallet={signed:()=>true}")
 if k=='deck':q.evaluate("deckLibrary.push({id:'demo',title:'既存',words:[]})")
 if k=='busy':q.evaluate("storageRecoveryRequired=true")
 if k=='input':q.keyboard.press('Tab')
 cases.append((q,k))
for q,k in cases:
 q.wait_for_timeout(4000 if k=='signed' else 200)
 print(k,q.evaluate('tutorial238.open'));assert not q.evaluate('tutorial238.open')
print('PASS')
b.close();pw.stop();srv.shutdown()
