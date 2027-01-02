"""A01. Run locally against index.html with synthetic users, no network or real account."""
from qa import *
setup=r"""
(()=> {
 const listeners=[],session=()=>m.uid?{user:{id:m.uid}}:null;
 const m=window.fixture={uid:null,checks:0,mc:[],points:[],saves:[],dialogs:[],alerts:[],remote:{},
 login(id){m.uid=id;for(const cb of listeners)cb(id?'SIGNED_IN':'SIGNED_OUT',session())},
 hold(){m.gate=new Promise(r=>m.release=r)},
 deck(label){return {id:label,title:label,words:'cat\t猫\nsky\t空\nstar\t星',updatedAt:Date.now(),direction:'forward',questionCount:'all',spacedReviewEnabled:true}},
 start(){deckLibrary=[m.deck('LOCAL')];openDeck(deckLibrary[0],false);beginRound([0,1]);showAnswer()},
 owner:'manakuru-yellow-cloud-local-owner:v1'};
 window.confirm=msg=>{m.dialogs.push(msg);return true};
 window.alert=msg=>m.alerts.push(msg);
 const fake={
 auth:{getSession:async()=>({data:{session:session()}}),onAuthStateChange:cb=>{listeners.push(cb);return {data:{subscription:{unsubscribe(){}}}}}},
 from:table=>({select:()=>({eq:(field,id)=>({maybeSingle:async()=>{
  if(table==='profiles')return {data:{user_id:id,nickname:'sample'+id,login_id:'id'+id}};
  m.checks++;await m.gate;
  return {data:m.remote[id]||null};
 }})})}),
 rpc:async(name,args)=>{
  const id=m.uid;
  if(name==='manakuru_get_my_learning_points')return {data:{ranking_opt_in:m.opt!==false,today_points:7}};
  if(name==='manakuru_wallet_v164'){
   for(const e of args.p_events)m.mc.push([args.p_owner,e.grade]);
   return {data:{owner:id,history:[],balance:20,migration:0,receipts:args.p_events.map(e=>({id:e.id,status:'ok'}))}};
  }
  if(name.startsWith('manakuru_award_'))m.points.push([id,name]);
  if(name==='manakuru_save_cloud_data'){
   m.saves.push([id,args.p_expected_revision]);const current=m.remote[id]?.revision||0;
   if(current!==args.p_expected_revision)return {data:{result_saved:false,result_revision:current}};
   m.remote[id]={user_id:id,revision:current+1,data:structuredClone(args.p_data)};
   return {data:{result_saved:true,result_revision:current+1}};
  }
  return {data:[]};
 }};
 window.supabase={createClient:()=>fake};
 window.MANAKURU_SUPABASE_CONFIG={url:'https://example.invalid',publishableKey:'sb_publishable_fixture'};
})();
"""
def check(w,h):
 p=page(w,h)
 errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route(origin+'supabase-config.js',lambda r:r.fulfill(content_type='application/javascript',body=setup))
 p.goto(origin)
 ev=p.evaluate;wait=p.wait_for_function
 wait('window.ManakuruStars && libraryInitialized')
 ev("""() => {
 const m=fixture;localStorage.setItem(m.owner,'A');
 m.remote.B={user_id:'B',revision:1,data:{format:'manakuru-cloud-data',version:1,entries:{[STORAGE_PREFIX+':decks']:JSON.stringify([m.deck('CLOUD')])}}};
 m.login('B');
 }""")
 wait("!mkCloudAccountSwitch.hidden && mkRankingOptInToggle.checked && ManakuruStars.owner()==='user:B'")
 ev('fixture.start();recordAnswer(true);ManakuruWallet.record([{course:"manakuru-trigonometry-v1"}])')
 p.wait_for_timeout(700)
 before=ev("[fixture.mc,fixture.points,fixture.saves,ManakuruStars.summary().lit,localStorage.getItem(fixture.owner)]")
 print(w,'before choice',before)
 ev("""() => {
  mockTestStart();renderMultiStudyPage();multiStudyStartBtn.click();
  if(!mockTestState || !multiStudySourceLabel.textContent.includes('LOCAL'))throw Error('study fixture');
 }""")
 clicks=1 if '--single' in sys.argv else 2
 ev('fixture.checks=0;fixture.hold();'+'mkCloudSwitchToThisAccountBtn.click();'*clicks)
 wait('fixture.checks>0')
 p.wait_for_timeout(90)
 ev('fixture.release()')
 wait("localStorage.getItem(fixture.owner)==='B'")
 p.wait_for_timeout(200)
 switched=ev("[fixture.checks,fixture.dialogs.length,currentDeckId,mkCloudSyncStatus.textContent,fixture.saves]")
 print(w,clicks,'click(s)',switched)
 stale=ev('''() => {
  const state=[mockTestState?.deckId||null, multiStudySourceLabel.textContent.includes('LOCAL'),
    !!localStorage.getItem(getRoundCheckpointStorageKey('LOCAL')),localStorage.getItem(AUTOSAVE_BACKUP_KEY)?.includes('LOCAL')];
  if(mockTestState)mockTestSaveDraft(false);
  multiStudyDisplay.click();
  return [...state,JSON.stringify(MANAKURU_CLOUD_DATA_BRIDGE.collect('B')).includes('LOCAL')];
 }''')
 print(w,'old mock, multi, checkpoint, protected backup, stale data',stale)
 ev("""() => {
 const m=fixture;m.points=[];m.mc=[];
 beginRound([0,1]);showAnswer();m.idx=index;
 m.oldSet=Storage.prototype.setItem;
 Storage.prototype.setItem=function(k,v){if(k===currentStatsKey)throw Error('fixture failure');return m.oldSet.call(this,k,v)};
 recordAnswer(true);Storage.prototype.setItem=m.oldSet;
 }""")
 p.wait_for_timeout(200)
 failure=ev('[index===fixture.idx && !showingQuestion,getProblemStat(fixture.idx).correct,fixture.points.length,fixture.alerts.length,fixture.mc.length]')
 print(w,'failed save',failure,errors)
 if '--baseline' in sys.argv:
  print('baseline, old checkpoint keys',ev("Object.keys(MANAKURU_CLOUD_DATA_BRIDGE.collect('B')).filter(k=>k.includes('LOCAL'))"))
  p.close()
  return
 assert stale==[None,False,False,True,False],stale
 assert before==[[],[],[],0,'A'],before
 assert switched[0:3]==[1,1,'CLOUD'] and '失敗' not in switched[3],switched
 assert failure==[True,0,0,1,0],failure
 ev('recordAnswer(true)')
 wait('fixture.mc.length && fixture.points.length')
 assert ev("[getProblemStat(fixture.idx).correct,fixture.mc,fixture.points.length,ManakuruStars.summary().lit]")==[1,[['B','C']],1,1]
 wait("!mkCloudSyncNowBtn.disabled")
 ev("mkCloudSyncNowBtn.click()")
 wait("fixture.saves.length && mkCloudSyncStatus.textContent.includes('同期済み')")
 assert ev("fixture.saves.every(x=>x[0]==='B') && !JSON.stringify(fixture.remote.B.data).includes('LOCAL')")
 print(w,'retry + cloud save PASS')
 # Change the account during a delayed choice. Old responses must not apply.
 ev("fixture.login('A')")
 wait("!mkCloudAccountSwitch.hidden && !mkCloudSwitchToThisAccountBtn.disabled")
 ev("fixture.checks=0;fixture.hold();mkCloudSwitchToThisAccountBtn.click()")
 wait('fixture.checks>0')
 ev("fixture.opt=false;fixture.login('C');fixture.release()")
 wait("!mkCloudAccountSwitch.hidden && !mkCloudSwitchToThisAccountBtn.disabled && mkAccountNickname.textContent==='sampleC'")
 assert ev("localStorage.getItem(fixture.owner)==='B' && currentDeckId==='CLOUD' && !fixture.remote.A")
 # Cancel, then explicitly adopt the local library into the empty account C.
 ev("fixture.savedConfirm=window.confirm;window.confirm=()=>false;mkCloudAdoptLocalForThisAccountBtn.click()")
 wait("!mkCloudAdoptLocalForThisAccountBtn.disabled")
 assert ev("!mkCloudAccountSwitch.hidden && !fixture.remote.C && localStorage.getItem(fixture.owner)==='B'")
 ev("window.confirm=fixture.savedConfirm;mkCloudAdoptLocalForThisAccountBtn.click();mkCloudSwitchToThisAccountBtn.click()")
 wait("!mkCloudAdoptLocalForThisAccountBtn.disabled && localStorage.getItem(fixture.owner)==='C'")
 assert ev("fixture.remote.C.revision===1 && JSON.stringify(fixture.remote.C.data).includes('CLOUD')")
 ev("fixture.mc=[];fixture.points=[];beginRound([0,1]);showAnswer();recordAnswer('unsure')")
 wait("fixture.mc.length===1")
 assert ev("fixture.mc[0].join(',')==='C,U' && !fixture.points.length")
 print(w,'stale response + cancel + explicit adoption + ranking off PASS')
 assert not errors,errors
 p.close()
try:
 for size in [(390,844),(1366,800)]:check(*size)
finally:b.close();pw.stop();srv.shutdown()
