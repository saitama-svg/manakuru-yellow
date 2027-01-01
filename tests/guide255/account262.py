"""Local modal and scripts, synthetic delayed responses only. No Supabase connection."""
from qa import *
html=(root/'index.html').read_text()
dialog=html[html.index('<div id="manakuruAccountModal"'):html.index('<script src="https://cdn.jsdelivr.net/npm/@supabase/')]
fixture='<!doctype html><meta charset=utf-8><button id="accountOpenBtn">test</button>'+dialog
setup="""
window.MANAKURU_SUPABASE_CONFIG={url:'https://example.invalid',publishableKey:'sb_publishable_fixture'};
window.MANAKURU_CLOUD_DATA_BRIDGE={prefix:'fixture',collect:()=>({}),replace:()=>{window.writes++},editing:()=>false,canRead:()=>true};
window.writes=0;window.calls=[];window.uid=null;
window.delays={};
window.gate=key=>{let release;let promise=new Promise(r=>release=r);delays[key]={promise,release}};
const waitFor=key=>delays[key]?.promise;
const session=()=>uid?{user:{id:uid}}:null;
const fake={
 auth:{getSession:async()=>({data:{session:session()}}),onAuthStateChange:cb=>{window.notify=cb}},
 functions:{invoke:async()=>{const old=uid;calls.push('issue'+old);await waitFor('issue');return {data:{codes:Array(10).fill('sample-'+old)}}}},
 from:table=>({select:cols=>({eq:(field,id)=>({maybeSingle:async()=>{
   if(field!=='user_id'||!cols.includes('user_id'))throw Error('missing owner');
   calls.push(table+id);await waitFor(table+id);
   if(table==='profiles')return {data:{user_id:window.wrongProfile?'X':id,nickname:'name-'+id,login_id:'id-'+id}};
   if(window.failCloud)return {error:{message:'network timeout'}};
   return {data:{user_id:window.badRow?'X':id,revision:1,data:{format:'manakuru-cloud-data',version:1,entries:{}}}};
 }})})}),
 rpc:async name=>{
  const old=uid;calls.push(name+old);await waitFor(name+old);
  if(name==='manakuru_get_my_learning_points')return {data:{ranking_opt_in:!!window.optIn,today_points:old==='A'?17:23}};
  if(name==='manakuru_save_cloud_data')window.writes++;
  return {data:[]};
 }
};
window.supabase={createClient:()=>fake};
window.login=id=>{uid=id;notify(id?'SIGNED_IN':'SIGNED_OUT',session())};
window.confirm=()=>true;
"""
def check(w,h):
 p=page(w,h);errors=[]
 p.on('pageerror',lambda e:errors.append(str(e)))
 p.route(origin+'local-fixture',lambda r:r.fulfill(status=200,content_type='text/html; charset=utf-8',body=fixture))
 p.goto(origin+'local-fixture')
 ev=p.evaluate;wait=p.wait_for_function
 ev('()=>{'+setup+'}')
 for f in ['sync235.js','account-auth.js']:p.add_script_tag(path=str(root/f))
 ev('accountOpenBtn.click()')
 ev("gate('manakuru_get_my_learning_pointsA');badRow=true;login('A')")
 wait("calls.includes('manakuru_get_my_learning_pointsA')")
 ev("login('B')")
 wait("mkRankingTodayPoints.textContent==='23'")
 ev("delays.manakuru_get_my_learning_pointsA.release()")
 p.wait_for_timeout(100)
 assert ev("mkRankingTodayPoints.textContent==='23' && mkAccountNickname.textContent==='name-B'")
 wait("mkCloudSyncStatus.textContent.includes('アカウントを確認できない')")
 assert ev('writes===0')
 ev("gate('issue');mkRecoveryReissueBtn.click()")
 wait("calls.includes('issueB')")
 ev("login('A');delays.issue.release()")
 wait("mkRankingTodayPoints.textContent==='17' && !mkRecoveryReissueBtn.disabled")
 assert ev('mkRecoveryCodesPanel.hidden && !mkRecoveryCodesList.childElementCount')
 ev("mkRecoveryReissueBtn.click()")
 wait('mkRecoveryCodesList.childElementCount===10')
 ev("mkAccountClose.click()")
 assert ev("!mkRecoveryCodesList.childElementCount && mkRecoveryCodesPanel.hidden")
 ev("accountOpenBtn.click();gate('issue');mkRecoveryReissueBtn.click()")
 wait("calls.filter(x=>x==='issueA').length===2")
 ev("mkAccountClose.click();accountOpenBtn.click();delays.issue.release()")
 wait('!mkRecoveryReissueBtn.disabled')
 assert ev('!mkRecoveryCodesList.childElementCount')
 ev('mkRecoveryReissueBtn.click()')
 wait('mkRecoveryCodesList.childElementCount===10')
 ev("login(null)")
 wait("!mkAccountSignedOut.hidden")
 assert ev("!mkRecoveryCodesList.childElementCount && !mkAccountLoginId.textContent && mkRankingTodayPoints.textContent==='—' && !mkLoginForm.hidden")
 ev("wrongProfile=true;login('B')")
 wait("mkAccountStatus.textContent.includes('取得できません')")
 assert ev("!mkAccountLoginId.textContent && mkAccountNickname.textContent!=='name-B'")
 ev("wrongProfile=false;login('B')")
 wait("mkAccountLoginId.textContent.includes('id-B')")
 wait("!mkCloudSyncNowBtn.disabled")
 ev("badRow=false;failCloud=true;mkCloudSyncNowBtn.click()")
 wait("mkCloudSyncStatus.textContent.includes('再試行')")
 ev("failCloud=false;optIn=true;localStorage.setItem('manakuru-yellow-cloud-local-owner:v1','A');login('B');mkCloudSyncNowBtn.click()")
 wait("!mkCloudAccountSwitch.hidden")
 assert ev('writes===0')
 wait("mkRankingOptInToggle.checked")
 ev("MANAKURU_RANKING.awardQuestion(['cat','猫'],true)")
 assert not ev("calls.includes('manakuru_award_question_pointsB')")
 ev("mkCloudSwitchToThisAccountBtn.click()")
 wait("mkCloudAccountSwitch.hidden && writes===1")
 assert ev("localStorage.getItem('manakuru-yellow-cloud-local-owner:v1')==='B'")
 ev('mkCloudSyncNowBtn.click()')
 wait("mkCloudSyncStatus.textContent.includes('同期済み')")
 ev("MANAKURU_RANKING.awardQuestion(['cat','猫'],true)")
 assert ev("calls.includes('manakuru_award_question_pointsB')")
 assert not errors, errors
 p.close();print(w,h,'PASS')
try:
 check(390,844);check(1366,800)
finally:b.close();pw.stop();srv.shutdown()
