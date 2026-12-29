/* Review is a selection layer. All grading and checkpoints belong to the original deck. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const page=$('spacedView'),advanced=$('spacedAdvancedDetails');
if(!page||!advanced||!$('reviewStyle209')?.sheet)return;
const host=document.createElement('section');
host.id='review209';host.setAttribute('aria-label','復習する問題を選択');
const art='<svg class="r-art" viewBox="0 0 170 134" fill="none" aria-hidden="true"><ellipse cx="86" cy="117" rx="65" ry="7" fill="#efc64f" opacity=".27"/><g stroke="#233757" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><g transform="rotate(-11 81 74)"><rect x="21" y="36" width="105" height="73" rx="10" fill="#83cfc6"/><rect x="21" y="28" width="105" height="73" rx="10" fill="#fff"/><path d="M34 51h12m14-8h44M60 54h29M35 75l6 6 10-15m9 8h37M60 85h22" stroke="#497498" stroke-width="4"/><path d="M34 48l6 6 11-15" stroke="#07816e" stroke-width="5"/></g><circle cx="119" cy="83" r="32" fill="#ffcd30"/><circle cx="119" cy="83" r="24" fill="#fff"/><path d="M119 68v16l11 6" stroke-width="4"/><path d="M125 11v12m-6-6h12M11 28l7-8m-9-6L5 9m145 24v12m-6-6h12" stroke="#e69e0b" stroke-width="4"/></g></svg>';
host.innerHTML=`
 <div class="r-head"><h2>今日の復習</h2><button type="button" id="rStats209">成績・弱点を見る <span aria-hidden="true">→</span></button></div>
 <div class="r-deck"><select aria-label="学習する問題集を切り替える" id="rDeck209"></select><span id="rTotal209"></span></div>
 <div id="rContinue209" hidden><span></span><button type="button">続きから再開</button></div>
 <div class="r-tabs" role="group" aria-label="練習の種類">
 <button type="button" data-r="due">復習 <b></b></button><button type="button" data-r="weak">苦手 <b></b></button><button type="button" data-r="new">未回答 <b></b></button></div>
 <div class="r-grid">
 <div class="r-main">
 <div class="r-hero"><div class="r-flex"><div><div id="rKicker209"></div><h3 id="rTitle209" aria-live="polite"></h3></div>${art}</div>
 <p id="rNote209"></p>
 <div id="rSize209" role="group" aria-label="出題数"><button type="button" data-n="5">上位5問</button><button type="button" data-n="10">上位10問</button><button type="button" data-n="0">全問</button></div>
 <button type="button" id="rGo209"></button></div>
 <button type="button" id="rOther209" hidden></button>
 </div>
 <div class="r-list">
 <div class="r-bar"><h3>出題候補</h3><select id="rFilter209" aria-label="出題条件"></select></div>
 <div id="rRows209"></div>
 <button type="button" id="rMore209" hidden>もっと見る</button>
 </div>
 </div>`;
advanced.before(host);
const back=document.createElement('button');
back.type='button';back.id='rBack209';back.className='summary-btn';back.textContent='復習メニューへ';back.hidden=true;
$('roundSummary').querySelector('.summary-actions').prepend(back);
const filters={
 due:[['all','予定時刻を迎えた問題'],['late','昨日までの分'],['today','今日の分']],
 weak:[['all','現在の弱点'],['wrong','前回 ×'],['unsure','前回 △'],['retry','あと1回で卒業'],['20','正答率20％以下'],['50','正答率50％以下'],['80','正答率80％以下']],
 new:[['all','未回答のみ']]
};
let reviewRound=null;
const previewCount=()=>window.innerWidth<=760?2:4;
let mode='due',filter='all',limit=0,shown=previewCount(),other=null,deckId,visible=false,timer;
const live=()=>started&&!roundComplete&&!!pairs[index];
function selection(now){
 const active=getCurrentDeck();
 const enabled=isSpacedReviewEnabled(active);
 const day=new Date(now);day.setHours(0,0,0,0);
 const rows=active?rankedReviewItems(now):[];
 for(const row of rows){
   const t=enabled?Number(spacedState[getPairKey(pairs[row.index])]?.nextReviewAt)||0:0;
   row.time=t;row.due=t>0&&t<=now;row.late=row.due&&t<day.getTime();
 }
 const due=rows.filter(r=>r.due).sort((a,b)=>Number(b.late)-Number(a.late)||b.priority-a.priority||a.time-b.time||a.index-b.index);
 const weak=rows.filter(r=>r.weak).sort(compareWeak);
 const fresh=rows.filter(r=>r.kind==='new');
 const future=rows.reduce((best,r)=>r.time>now&&(!best||r.time<best)?r.time:best,0);
 return {rows,due,weak,new:fresh,enabled,future,late:due.filter(r=>r.late).length};
}
function choose(s,group,condition){
 if(group==='due')return s.due.filter(r=>condition==='all'||(condition==='late'?r.late:!r.late));
 if(group==='new')return s.new;
 if(['20','50','80'].includes(condition)){
   // Use the same rounded, inclusive accuracy thresholds as 成績・弱点.
   const idx=new Set(getStatsDifficultyIndices(condition));
   return s.rows.filter(r=>idx.has(r.index)).sort(compareWeak);
 }
 return s.weak.filter(r=>condition==='all'||r.kind===condition);
}
function reason(r){
 const flags={wrong:'前回 ×',unsure:'前回 △',retry:'あと1回 ○',low:'正答率80％未満',new:'未回答',steady:'安定'};
 if(mode==='due')return (r.late?'昨日以前':'今日')+(r.weak?' ・ '+flags[r.kind]:' ・ 復習時期');
 if(mode==='weak'&&/^\d/.test(filter))return '正答率 '+r.accuracy+'%';
 return flags[r.kind];
}
function node(tag,cls,txt){
 const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n;
}
function showRows(rows){
 const target=$('rRows209');target.replaceChildren();
 for(const [pos,r] of rows.slice(0,shown).entries()){
   const item=node('details','r-item','');
   const head=node('summary','',''),copy=node('span','r-copy','');
   const question=directionSelect.value==='random'?'問題 '+(r.index+1)+'（向きは出題時に決定）':pairs[r.index][directionSelect.value==='reverse'?1:0];
   copy.append(node('strong','',question),node('small','',reason(r)));
   head.append(node('span','r-number',String(pos+1)),copy);
   const detail=node('div','r-detail','');
   const line=r.accuracy===null?'正答率は未集計':'正答率 '+r.accuracy+'%'+(r.trail?'　直近 '+showAnswerTrail(r.trail):'');
   detail.append(node('div','',question),node('p','',line+(r.time?'　復習予定 '+formatSpacedDate(r.time):'')));
   const one=node('button','','この1問を解く');one.type='button';one.onclick=()=>start(r.index);
   detail.append(one);item.append(head,detail);target.append(item);
 }
 const more=$('rMore209');
 more.hidden=rows.length<=previewCount();
 more.textContent=shown<rows.length?'もっと見る（残り'+(rows.length-shown)+'問）':'折りたたむ';
 if(!rows.length)target.append(node('p','r-empty',!getCurrentDeck()?'問題集を選ぶと、ここに候補が並びます。':mode==='due'&&!isSpacedReviewEnabled()?'自動復習は休止中です。':filter!=='all'?'この条件に合う問題はありません。':'今の候補はありません。'));
}
function decks(s,now){
 const select=$('rDeck209'),list=deckLibrary.filter(d=>!d.archived&&d.id);
 let next=s.future||Infinity;
 const all=list.map(d=>{
  if(d.id===currentDeckId)return {d,n:s.due.length};
  const counts=getDeckSpacedCounts(d,now);
  next=Math.min(next,counts.future||Infinity);
  return {d,n:counts.due};
 });
 all.sort((a,b)=>b.n-a.n);
 const total=all.reduce((sum,v)=>sum+v.n,0);
 other=all.find(x=>x.n&&x.d.id!==currentDeckId);
 select.replaceChildren();
 if(!all.some(x=>x.d.id===currentDeckId))select.add(new Option(getCurrentDeck()?.title||'問題集を選ぶ',''));
 for(const {d,n} of all)select.add(new Option(d.title+'　·　'+(d.spacedReviewEnabled===false?'休止中':'復習 '+n+'問'),d.id));
 select.value=all.some(x=>x.d.id===currentDeckId)?currentDeckId:'';
 select.disabled=!all.length;
 $('rTotal209').textContent='全問題集の復習 '+total+'問';
 $('rOther209').hidden=!other;
 if(other)$('rOther209').textContent=other.d.title+' の復習へ（'+other.n+'問） →';
 return next;
}
function tab(group){
 mode=group;filter='all';shown=previewCount();refresh();
}
function render(){
 const d=getCurrentDeck(),now=Date.now(),s=selection(now);
 deckId=currentDeckId;
 const nextDue=decks(s,now);
 const cp=live()?{activeIndices,roundWrongIndices,roundCorrectIndices}:readValidRoundCheckpoint(true);
 const resume=$('rContinue209');resume.hidden=!cp;
 if(cp)resume.firstElementChild.textContent='一問一答を中断中　'+(cp.roundWrongIndices.length+cp.roundCorrectIndices.length)+' / '+cp.activeIndices.length+'問';
 for(const button of host.querySelectorAll('[data-r]')){
  button.setAttribute('aria-pressed',String(mode===button.dataset.r));button.firstElementChild.textContent=s[button.dataset.r].length;
 }
 const pick=$('rFilter209');
 pick.replaceChildren(...filters[mode].map(([id,name])=>new Option(name,id)));
 pick.value=filter;pick.hidden=mode==='new'||!d||!pairs.length||mode==='due'&&!s.enabled;
 const rows=choose(s,mode,filter),n=rows.length;
 const on=mode==='due',weak=mode==='weak';
 let title=n+'問',kicker=on?'今、復習できる問題':weak?'集中して練習する問題':'まだ解いていない問題';
 let note=on?'昨日以前 '+s.late+'問、今日 '+(s.due.length-s.late)+'問。昨日以前を先に、各グループでは×・△を優先。':weak?'前回の×・△を優先。○が2回続くと、現在の弱点から外れます。':'成績に解答がない問題です。まずは一度、自分で答えてみましょう。';
 if(weak&&/^\d/.test(filter)){kicker='正答率 '+filter+'％以下';note='累計の正答率で抽出。苦手を克服した問題も含み、未回答は除きます。';}
 if(on&&filter!=='all'){kicker=pick.selectedOptions[0].textContent;note=filter==='late'?'日付が変わる前に復習時刻を迎えた問題です。':'今日のうち、すでに復習時刻を迎えた問題です。';}
 let label=(limit?Math.min(limit,n):n)+'問を'+(on?'復習する':'練習する'),action=()=>start();
 if(!d||!pairs.length){
  kicker='最初の一歩';title=d?'問題がありません':'問題集を選ぼう';note='一問一答で解いた結果から、次の復習時刻が決まります。';label='問題集を開く';action=()=>switchView('library');
 }else if(!n){
  if(filter!=='all'){title='該当なし';note='別の条件を選ぶと、出題候補を見直せます。';label='絞り込みを解除';action=()=>tab(mode);}
  else if(on&&!s.enabled){title='自動復習は休止中';note='再開するまで予定は動きません。苦手・未回答は練習できます。';label='再開する';action=()=>toggleSpacedReview();}
  else{
   title=on?'今の復習は0問':weak?'今の弱点は0問':'全問に回答済み';
   note=on?(s.future?'次の復習は '+formatSpacedDate(s.future)+' です。':'問題を解くと復習予定が作られます。'):weak?'前回の×・△などがここに並びます。':'苦手な問題を確認したり、成績を振り返ったりできます。';
   if(on&&other){label='次の問題集を確認（'+other.n+'問）';note+=' 次は「'+other.d.title+'」です。';$('rOther209').hidden=true;action=()=>changeDeck(other.d.id);}
   else if(!weak&&s.weak.length){label='苦手 '+s.weak.length+'問を見る';action=()=>tab('weak');}
   else if(mode!=='new'&&s.new.length){label='未回答 '+s.new.length+'問を見る';action=()=>tab('new');}
   else if(!on&&s.due.length){label='復習 '+s.due.length+'問を見る';action=()=>tab('due');}
   else {label='成績を見る';action=()=>switchView('stats');}
  }
 }
 if(!on&&d&&!s.enabled)note+=' 自動復習は休止中です。';
 if(n&&limit&&n>limit)note+=' 上位'+limit+'問をランダムに出題します。';
 $('rTitle209').textContent=title;$('rKicker209').textContent=kicker;$('rNote209').textContent=note;
 $('rGo209').textContent=label;$('rGo209').onclick=action;
 $('rSize209').hidden=n<=5;
 if(n<=5||n<=10&&limit===10)limit=0;
 for(const b of host.querySelectorAll('[data-n]')){b.hidden=+b.dataset.n>=n;b.setAttribute('aria-pressed',String(limit===+b.dataset.n));}
 showRows(rows);
 page.classList.add('ready209');
 clearTimeout(timer);
 if(visible){
  const midnight=new Date(now);midnight.setHours(24,0,0,0);
  // Update the cross-deck count at the next deadline or local midnight.
  timer=setTimeout(()=>{if(visible)refresh()},Math.min(midnight.getTime(),nextDue)-now+50);
 }
}
function refresh(){
 try{render()}catch(err){page.classList.remove('ready209');console.error('復習画面を従来の表示に戻しました',err)}
}
function changeDeck(id){
 const target=deckLibrary.find(d=>d.id===id&&!d.archived);
 if(!target||id===currentDeckId||deckId!==currentDeckId)return refresh();
 if(live()&&!saveRoundCheckpoint()){alert('中断位置を保存できなかったため、問題集の変更を止めました。');return refresh();}
 openDeck(target,false);limit=0;tab('due');
}
function start(single){
 if(!visible||deckId!==currentDeckId||!getCurrentDeck()||currentStatsKey!==getDeckStatsStorageKey(currentDeckId))return refresh();
 let rows=choose(selection(Date.now()),mode,filter);
 if(single!==undefined)rows=rows.filter(r=>r.index===single);
 const indices=rows.slice(0,limit||rows.length).map(r=>r.index);
 if(!indices.length)return refresh();
 if(!confirmReviewStart209())return;
 const kind=mode==='due'?'spacedReview':mode==='weak'?'weakReview':'normal';
 if(switchView('roulette')){beginRound(indices,kind);reviewRound=activeIndices;}
}
$('rDeck209').onchange=e=>changeDeck(e.target.value);
$('rOther209').onclick=()=>{if(other)changeDeck(other.d.id)};
$('rStats209').onclick=()=>switchView('stats');
$('rContinue209').lastElementChild.onclick=()=>{if(live())switchView('roulette');else if(readValidRoundCheckpoint(true))resumeSavedRoundCheckpoint();else refresh()};
$('rFilter209').onchange=e=>{filter=e.target.value;shown=previewCount();refresh()};
$('rMore209').onclick=()=>{
 const fold=shown>=choose(selection(Date.now()),mode,filter).length;
 shown=fold?previewCount():shown+10;
 refresh();
 if(fold)host.querySelector('.r-bar').scrollIntoView({block:'nearest'});
};
for(const b of host.querySelectorAll('[data-r]'))b.onclick=()=>tab(b.dataset.r);
for(const b of host.querySelectorAll('[data-n]'))b.onclick=()=>{limit=+b.dataset.n;refresh()};
back.onclick=()=>switchView('spaced');
document.addEventListener('manakuru:summary209',()=>{back.hidden=reviewRound!==activeIndices&&!['spacedReview','weakReview'].includes(studyMode);reviewRound=null});
document.addEventListener('manakuru:view205',e=>{
 visible=e.detail==='spaced';clearTimeout(timer);
 if(visible){mode='due';filter='all';limit=0;shown=previewCount();refresh();}
});
document.addEventListener('manakuru:schedule209',()=>{if(visible)refresh()});
document.addEventListener('visibilitychange',()=>{if(visible&&!document.hidden)refresh()});
})();
