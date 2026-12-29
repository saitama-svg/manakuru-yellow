/* v228.2 公式講座。新授業の記録は元の講座の修了とは別に扱う。 */
(()=>{
'use strict';
const portal=document.getElementById('coursePortal'),model=window.ManakuruCourse225,player=window.ManakuruLesson2253;
const catalog=window.ManakuruOfficial22802, bank=window.ManakuruBank226, R=window.ManakuruRenewal22804;
if(!portal||!model||!player||!R||!Array.isArray(catalog)||!bank)return;
const byId=id=>document.getElementById(id);
const add=(p,t,cls,text='')=>{const e=document.createElement(t);e.className=cls;e.textContent=text;p.append(e);return e};
const button=(p,cls,text,fn)=>{const e=add(p,'button',cls,text);e.type='button';e.onclick=fn;return e};
function owner(){try{return parent.ManakuruStars?parent.ManakuruStars.owner():parent===window?'guest':null}catch{return null}}
const ui=add(document.body,'dialog','rn-map');
ui.setAttribute('aria-labelledby','rn-title');
ui.addEventListener('keydown',e=>e.stopPropagation());
const entries=[],seen=new Set();
function status(entry){
 const who=owner(),finished=new Set();
 let error=!who;
 if(who)for(const u of entry.units){
  try{
   const link=R.resolve(entry.c.id,u.id,bank);
   const v=JSON.parse(localStorage.getItem(R.key(who,link.course,link.unit)));
   if(v===null)continue;
   if(v.version!==1||!Number.isSafeInteger(v.revision)||v.revision<1)throw Error();
   if(v.revision>=entry.c.revision)finished.add(u.id);
  }catch{error=true}
 }
 const label='対話で学ぶ　'+(error?'→':finished.size+' / '+entry.units.length);
 if(entry.open.textContent!==label)entry.open.textContent=label;
 return {finished,error,who};
}
function refresh(){entries.forEach(status)}
function legacy(entry,n){
 ui.close();
 const key=entry.key;
 if(key==='tri'){
  entry.old.click();
  const id=['area5','sine6','cosine10','triangle11','9','10','11'][n-9]||String(n);
  chooseLesson(id);
  return;
 }
 const frame=byId(key==='mid'?'middleMathCourseFrame':'probabilityCourseFrame');
 const enter=()=>{
  if(portal.hidden===false||frame.closest('[hidden]'))return;
  const w=frame.contentWindow;
  if(key==='prob')w.startLesson((n<=8?'m':'h')+String(n<=8?n:n-8).padStart(2,'0'),false);
  else {
   const el=id=>w.document.getElementById(id);
   if(!el('lessonView').hidden)el('exitButton').click();
   if(!el('lesson23View').hidden)el('exitButton23').click();
   el(n===1?'resumeButton':'startLesson'+String(n).padStart(2,'0')).click();
  }
 };
 const ready=key==='mid'?frame.contentDocument?.getElementById('startLesson02')&&frame.contentDocument.readyState==='complete':frame.contentWindow?.startLesson;
 if(!ready)frame.addEventListener('load',()=>{try{enter()}catch{}},{once:true});
 entry.old.click();if(ready)enter();
}
function openMap(entry,chapter){
 const {c,units}=entry, {finished,error,who}=status(entry);
 const next=units.find(u=>!finished.has(u.id));
 const i=chapter??Math.max(0,c.chapters.findIndex(ch=>ch.units.includes(next)));
 ui.replaceChildren();
 const head=add(ui,'header','rn-head'),title=add(head,'div','');
 add(title,'small','', '対話授業　／　'+(error?'受講記録を確認できません':finished.size+' / '+units.length+' 回 受講済み'));
 add(title,'h2','',c.title).id='rn-title';
 button(head,'rn-close','閉じる',()=>ui.close());
 const body=add(ui,'div','rn-body'),nav=add(body,'nav','rn-nav');
 nav.setAttribute('aria-label','章を選ぶ');
 c.chapters.forEach((ch,j)=>{
  const b=button(nav,'','第'+(j+1)+'章',()=>openMap(entry,j));
  b.setAttribute('aria-label','第'+(j+1)+'章 '+ch.title);
  b.setAttribute('aria-pressed',String(i===j));
 });
 const ch=c.chapters[i];
 add(body,'h3','',ch.title);
 for(const u of ch.units){
  const link=R.resolve(c.id,u.id,bank);
  const row=add(body,'div','rn-row');
  const go=button(row,'rn-go','',()=>{
   if(owner()!==who){openMap(entry);return}
   ui.close();
   try{
    player.official({...c,chapters:[{...ch,units:[u]}]},id=>{
     if(location.protocol==='file:'||!who||who!==id||id!==owner())throw Error('記録先未確認');
     R.complete(localStorage,id,link.course,link.unit,c.revision);refresh();
    });
   }catch{alert('授業を開けませんでした。更新してもう一度お試しください。')}
  });
  const done=finished.has(u.id);
  row.classList.toggle('rn-next',u===next);row.classList.toggle('rn-done',done);
  add(go,'b','',String(link.unit).padStart(2,'0'));
  const name=add(go,'span','',u.title);
  add(name,'small','',done?'✓ 受講済み　もう一度':u===next?'ここから学ぶ →':'対話を始める →');
  button(row,'rn-more','詳しく',()=>legacy(entry,Number(link.unit))).setAttribute('aria-label',u.title+'の従来の授業');
  button(row,'rn-exam','テスト',()=>{ui.close();window.ManakuruTests226.unit(link.course,link.unit)}).setAttribute('aria-label',u.title+'の単元テスト');
 }
 add(body,'p','rn-note','「詳しく」は従来の授業です。対話の受講・従来の修了・テストの合格は別々に記録します。');
 if(!ui.open)ui.showModal();
 nav.children[i].focus({preventScroll:true});
}
for(const c of catalog){
 if(model.validate(c).length||seen.has(c.id)||!/^official-[a-z0-9-]+$/.test(c.id)||c.id.startsWith('official-draft-'))continue;
 const key=c.id.slice(9),units=c.chapters.flatMap(ch=>ch.units);
 const old=byId(({tri:'enterTrigonometryCourse',prob:'enterProbabilityCourse',mid:'enterMiddleMathCourse'})[key]);
 if(!old||units.some(u=>!R.resolve(c.id,u.id,bank))){
  const d=add(portal,'details','portal-course-card');add(d,'summary','',c.title);
  for(const ch of c.chapters)for(const u of ch.units)button(d,'rn-open',u.title,()=>player.tryCourse({...c,chapters:[{...ch,units:[u]}]}));
  continue;
 }
 seen.add(c.id);
 const actions=add(old.parentNode,'div','rn-actions');
 old.before(actions);old.textContent='従来の授業';
 const entry={key,c,old,units};
 entry.open=button(actions,'rn-open','対話で学ぶ',()=>openMap(entry));actions.append(old);
 entries.push(entry);
}
refresh();
function switched(){if(ui.open)ui.close();refresh()}
window.addEventListener('pageshow',refresh);
window.addEventListener('storage',e=>{if(!e.key||e.key.startsWith('manakuru.renewal22804.'))switched()});
try{parent.addEventListener('manakuru-auth-state-changed',switched);parent.addEventListener('manakuru-stars-changed',refresh)}catch{}
})();
