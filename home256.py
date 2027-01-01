"""Smoke tests against the local app using only a disposable browser and artificial decks."""
from qa import *
p=page(390,844)
errors=[]
p.on("pageerror",lambda e: errors.append(str(e)))
ev=p.evaluate
def press(name):
 p.locator('main.home button[data-a="'+name+'"]').first.click()
 p.wait_for_timeout(190)
def home():
 ev("switchView('home205')")
 p.wait_for_timeout(165)
def state(expected):
 assert p.locator('.focus256').get_attribute('data-next')==expected
def layout():
 for w,h in [(320,568),(360,740),(375,667),(390,844),(430,890),(768,1024),(844,390),(1024,768),(1366,800)]:
  p.set_viewport_size(dict(width=w,height=h))
  p.wait_for_timeout(60)
  assert ev("""() => {
   const r=document.getElementById('mky205').shadowRoot, q=s=>r.querySelector(s);
   const d=q('#dock').getBoundingClientRect();
   return document.documentElement.scrollWidth<=innerWidth && r.host.scrollWidth<=r.host.clientWidth+1 &&
   [...r.querySelectorAll('.grid256,.grid256>*,.jump256,.jump256 b,.tag256,.start256,.rail')].every(el=>el.scrollWidth<=el.clientWidth+1)&&
   [...r.querySelectorAll('.jump256 b')].every(el=>el.getBoundingClientRect().height<25)&&
   q('.start256').getBoundingClientRect().bottom<=(d.height?d.top:innerHeight);
  }"""),w
 print('layout passed')
p.goto(origin);p.wait_for_timeout(2450)
state('trial');layout()
press('movies256');assert p.locator('dialog#tutorial238 [data-act=partner]').is_visible()
p.keyboard.press('Escape')
press('trial');assert p.locator('#tutorial238 .question255').is_visible()
p.keyboard.press('Escape')
ev(r"""() => {
 const deck=(id,title)=>({id,title,words:'cat\t猫\nsky\t空\nstar\t星',updatedAt:Date.now(),direction:'forward',questionCount:'all',spacedReviewEnabled:true});
 deckLibrary=[deck('A','中学英語｜毎日の復習'),deck('B','中学地理の確認'),deck('C','３学期の漢字')];
 openDeck(deckLibrary[0],false);
}""")
home();state('begin')
press('begin');assert ev('started && !roundComplete && activeIndices.length===3 && index>=0')
ev('saveRoundCheckpoint()');saved=ev('index')
ev('spacedState[getPairKey(pairs[0])].nextReviewAt=1')
home();state('resume');press('resume');assert ev('index')==saved
ev('saveRoundCheckpoint();clearInMemoryRoundState()')
home();state('resume');press('resume');assert ev('index')==saved
print('round and checkpoint passed')
ev('clearInMemoryRoundState();clearRoundCheckpointForDeck(currentDeckId)')
home();state('due');press('due')
assert ev('started && studyMode==="spacedReview" && activeIndices.length===1')
ev('clearInMemoryRoundState();clearRoundCheckpointForDeck(currentDeckId);getCurrentDeck().spacedReviewEnabled=false')
home();state('begin')
ev("""() => {
 getCurrentDeck().title='とても長い問題集の名前 <b>数学</b> ' + 'A'.repeat(120);
 window.ManakuruCompanion.overview244=()=>({active:'lumidra',stage:1,name:'ソラ'});
 userPreferences.theme='night';window.Design2362.theme();
}""")
home();layout()
assert not p.locator('.focus256 h2 b').count()
assert p.locator('.sky256 img').get_attribute('src').endswith('01/lumidra-sm.webp')
ev("document.body.dataset.userMascot='off'")
home();assert not p.locator('.sky256 img').count()
assert not p.locator('.focus256 img').is_visible()
ev("studyHistory=[{total:20,timestamp:Date.now(),mode:'normal'}]")
home();state('chart');press('chart');assert ev("statsTab.classList.contains('active')")
home();press('deck:1')
p.locator('#mky205 #sheet [data-a="use:1:roulette"]').click()
assert ev('currentDeckId==="B" && started && index>=0')
ev('clearInMemoryRoundState();clearRoundCheckpointForDeck(currentDeckId);storageRecoveryRequired=true')
home();state('dataManagementTab')
assert not errors,errors
print('PASS')
b.close();pw.stop();srv.shutdown()
