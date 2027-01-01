/* v206. Presentation only. The v203 grading path still owns every answer. */
(()=>{
 'use strict';
 const el=id=>document.getElementById(id);
 const stage=el('rouletteView'),card=el('display'),pen=el('outputHandwritingDetails');
 const pad=pen?.closest('.handwriting-card'),reveal=el('studyRevealButton'),grades=el('answerControls');
 if(!stage||!card||!pad||!grades||!reveal||!el('focusStyle206')?.sheet)return;
 const svg=d=>'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>';
 const arrow=svg('M20 12H4m7-7-7 7 7 7'),edit=svg('m4 16 13-13 4 4-13 13-5 1zM14 6l4 4');
 const exit=svg('M4 9h5V4m6 0v5h5m0 6h-5v5m-6 0v-5H4');
 const graph=svg('M5 20V9m7 11V4m7 16v-7'),fire=svg('M13 2c0 6-6 7-5 11-2-1-2-3-2-4-5 7 0 13 6 13s11-7 5-14c0 3-1 4-2 4 2-5-2-10-2-10Z');
 const root=document.createElement('section');
 root.id='focus206';root.hidden=true;root.setAttribute('aria-label','一問一答の集中モード');
 root.innerHTML=`
 <div class="q6-shell">
  <header class="q6-top">
   <button type="button" id="back206" aria-label="中断してホームへ" title="中断してホームへ">${arrow}</button>
   <h1 id="deck206"></h1>
   <details id="tools236"><summary aria-label="学習メニュー" title="学習メニュー">…</summary>
     <div><span id="level206"></span>
       <button type="button" id="normal206" title="集中モードを終了（Esc）">${exit}通常表示</button>
     </div>
   </details>
  </header>
  <p id="warning206" role="alert" hidden></p>
  <div class="q6-caption"><span>一問一答</span><b id="step206"></b></div>
  <div class="q6-meter" role="progressbar" id="meter206" aria-label="採点済みの問題数" aria-valuemin="0"><i></i></div>
  <div class="q6-space">
   <div class="q6-task">
    <div class="q6-line">
     <span id="mode206"></span>
     <button type="button" id="write206" aria-controls="outputHandwritingDetails">${edit}手書き</button>
     <button type="button" id="stats206" title="今回の学習記録" aria-haspopup="dialog">${fire}<span id="streak206"></span>${graph}</button>
    </div>
    <div id="prompt206"></div>
    <div id="controls206"></div>
   </div>
   <aside id="notes206" aria-label="手書きスペース"></aside>
  </div>
  <footer class="q6-footer"><span id="tip206"></span><span id="tally206"></span></footer>
 </div>
 <dialog id="info206" aria-labelledby="infoTitle206">
  <h2 id="infoTitle206">学習の記録</h2><p id="name206"></p>
  <div id="score206"></div><p id="explain206"></p>
  <p>△は正答率に含みます。連続正解は○だけで数えます。</p>
  <p>リセットやメニューは「通常表示」から。手書きは採点時や画面を移るときに消えます。</p>
  <form method="dialog"><button>学習に戻る</button></form>
 </dialog>`;
 stage.prepend(root);
 const normal=document.createElement('button');
 normal.type='button';normal.id='enableFocus206';normal.textContent='集中モード';normal.hidden=true;
 el('resetStudyBtn').before(normal);
 const info=el('info206'),notes=el('notes206'),text=el('screen');
 const prompt=document.createElement('div');
 prompt.id='question206';prompt.hidden=true;text.before(prompt);
 const originalReveal=reveal.textContent,labels=Array.from(grades.querySelectorAll('button > span:first-child'));
 const texts=labels.map(n=>n.textContent);
 const anchors=new Map();
 let enabled=true,active=false,lastSlide='',lastReveal=false;
 const live=()=>stage.style.display!=='none'&&started&&!roundComplete&&!!pairs[index]&&activeIndices.length>0;
 function place(node,destination){
   const marker=document.createComment('v206');
   node.before(marker);anchors.set(node,marker);destination.appendChild(node);
 }
 // Reuse the live question, canvas, and grade controls in both layouts.
 const compact=window.matchMedia('(max-width: 760px), (max-height: 540px), (pointer: coarse) and (max-width: 1100px)');
 const step=el('step206'),caption=root.querySelector('.q6-caption'),line=root.querySelector('.q6-line');
 let roomy=false;
 function arrange(){
   const open=active&&root.classList.contains('with-pen');
   if(!open)roomy=false;
   const small=open&&compact.matches;
   root.classList.toggle('compact261',small);
   root.classList.toggle('roomy261',roomy);
   if(roomy)line.append(step);
   else if(small)el('tools236').before(step);
   else caption.append(step);
   const button=pad.querySelector('.writing21317-expand');
   if(button){
     if(active){
       button.removeAttribute('aria-haspopup');
       button.setAttribute('aria-pressed',String(roomy));
       button.title=roomy?'手書き欄を縮小':'手書き欄を拡大';
       button.setAttribute('aria-label',button.title);
       button.textContent=roomy?'縮小':'拡大';
     }else{
       button.setAttribute('aria-haspopup','dialog');
       button.removeAttribute('aria-pressed');
       button.removeAttribute('aria-label');
       button.title='全画面手書き';button.textContent='⛶ 全画面';
     }
   }
 }
 function toggleRoom(){
   roomy=!roomy;arrange();root.scrollTop=0;
   requestAnimationFrame(alignAnswer);
 }
 if(compact.addEventListener)compact.addEventListener('change',arrange);
 else compact.addListener(arrange);
 root.addEventListener('manakuru:expand-writing',e=>{
   if(!active||!root.classList.contains('with-pen'))return;
   e.preventDefault();toggleRoom();
 });
 function mount(){
  active=true;root.hidden=false;
  document.body.classList.add('quiz206');
  place(card,el('prompt206'));place(reveal,el('controls206'));place(grades,el('controls206'));
  place(pad,notes);
  if(el('xpMini'))place(el('xpMini'),el('level206'));
  reveal.innerHTML='答えを見る <kbd id="revealKey206"></kbd>';
  labels.forEach((n,i)=>{n.textContent=['○ 自信あり','△ 自信なし','× 不正解'][i]});
  lastSlide='';
  tap=null;syncPen();saveStatus();
 }
 function unmount(){
  if(!active)return;
  el("tools236").open=false;
  if(info.open)info.close();
  for(const [n,marker] of anchors)marker.replaceWith(n);
  anchors.clear();reveal.textContent=originalReveal;
  labels.forEach((n,i)=>{n.textContent=texts[i]});
  prompt.hidden=true;prompt.textContent='';
  for(const a of ['tabindex','role','aria-label','aria-live'])card.removeAttribute(a);
  root.hidden=true;active=false;arrange();
  document.body.classList.remove('quiz206');
  if(live())fitQuestionDisplay();
 }
 function syncPen(){
  if(!active)return;
  const allowed=document.body.dataset.userHandwriting!=='off';
  const open=allowed&&pen.open;
  el('write206').hidden=!allowed;
  el('write206').setAttribute('aria-expanded',String(open));
  root.classList.toggle('with-pen',open);
  notes.hidden=!open;arrange();
 }
 function saveStatus(){
  if(!active)return;
  const from=el('autosaveIndicator'),to=el('warning206');
  to.hidden=!['warning','error'].includes(from?.dataset.state);
  to.textContent=to.hidden?'':from.textContent.trim();
 }
 function score(){
   const unsure=roundUnsureIndices.length,wrong=roundWrongIndices.length;
   const yes=roundCorrectIndices.length-unsure;
   return {yes,unsure,wrong,done:yes+unsure+wrong,summary:'○ '+yes+'　△ '+unsure+'　× '+wrong};
 }
 function render(){
  const run=live(),inApp=document.body.classList.contains('mk205');
  normal.hidden=!(run&&inApp&&!enabled);
  if(!run||!enabled||!inApp){unmount();return}
  if(!active)mount();
  const state=score(),n=activeIndices.length,j=Math.min(n,state.done+1);
  const id=[currentDeckId,index,j,studyMode].join('/');
  const question=getPresentedPair().question;
  const name=getCurrentDeck()?.title||el('rouletteDeckName').textContent;
  const mode=el('rouletteModeName').textContent.replace(/^[^ぁ-んァ-ヶ一-龠A-Za-z0-9]+/u,'');
  el('deck206').textContent=name;el('deck206').title=name;
  el('step206').textContent='第'+j+'問 / '+n+'問';
  const meter=el('meter206');
  meter.setAttribute('aria-valuenow',state.done);meter.setAttribute('aria-valuemax',n);
  meter.firstElementChild.style.width=(state.done/n*100)+'%';
  el('tally206').textContent=state.summary;
  el('streak206').textContent=currentStreak+'問連続正解';
  const label=presentationModes[index]==='reverse'?'逆方向':'問題';
  el('mode206').textContent=studyMode==='normal'?label:mode+' ・ '+label;
  el('mode206').title=el('mode206').textContent;
  el('tip206').textContent=showingQuestion?'答えを思い出してから、確認しましょう。':'正解しても、まだ不安なら△を選びます。';
  root.classList.toggle('answering',!showingQuestion);
  prompt.hidden=showingQuestion;prompt.textContent=showingQuestion?'':question;
  const bindings=window.getManakuruShortcutBindings?.()||{reveal:'Enter',correct:'A',unsure:'D',wrong:'S'};
  el('revealKey206').textContent=bindings.reveal;
  for(const k of grades.querySelectorAll('[data-shortcut-action]'))k.textContent=bindings[k.dataset.shortcutAction];
  card.tabIndex=0;card.setAttribute('role','region');card.setAttribute('aria-label',showingQuestion?'問題':'問題と答え');
  card.setAttribute('aria-live','polite');
  const length=Array.from(question).length;
  root.dataset.length=length>75?'long':length>26?'medium':'short';
  if(id!==lastSlide||lastReveal !== (!showingQuestion)){
    card.scrollTop=0;
    if(!showingQuestion)requestAnimationFrame(alignAnswer);
  }
  lastSlide=id;lastReveal=!showingQuestion;
 }
 function alignAnswer(){
   if(!active||showingQuestion||!card.clientHeight)return;
   const top=text.getBoundingClientRect().top-card.getBoundingClientRect().top+card.scrollTop;
   // Keep some context above the answer when a long question needs scrolling.
   card.scrollTop=top>card.clientHeight*.60?Math.max(0,top-card.clientHeight*.22):0;
 }
 if(window.ResizeObserver)new ResizeObserver(alignAnswer).observe(card);
 function sync(){
   try{render()}catch(error){
    enabled=false;unmount();console.error('集中モードの表示に失敗しました',error);
   }
 }
 function toggle(on){
  enabled=on;sync();
  if(!on)normal.focus({preventScroll:true});
  else if(active)card.focus({preventScroll:true});
 }
 const tools=el('tools236');
 root.addEventListener('click',e=>{if(tools.open&&!tools.contains(e.target))tools.open=false});
 tools.addEventListener('keydown',e=>{
   if(e.key==='Escape'){e.stopPropagation();tools.open=false;tools.querySelector('summary').focus()}
 });
 normal.onclick=()=>toggle(true);
 el('normal206').onclick=()=>toggle(false);
 el('back206').onclick=()=>{
   if(!active)return;
   if(!saveRoundCheckpoint()&&!confirm('中断した位置を端末に保存できませんでした。再読み込み時にこの問題から再開できない場合があります。ホームに戻りますか？'))return;
   switchView('home205');
 };
 el('write206').onclick=e=>{pen.open=!pen.open;syncPen();if(e.detail)card.focus({preventScroll:true})};
 info.addEventListener('close',()=>{if(active)card.focus({preventScroll:true})});
 pen.addEventListener('toggle',syncPen);
 new MutationObserver(syncPen).observe(document.body,{attributes:true,attributeFilter:['data-user-handwriting']});
 el('stats206').onclick=()=>{
   const state=score();
   el('name206').textContent=el('deck206').textContent;
   el('score206').textContent=state.done+' / '+activeIndices.length+' 問を採点　'+state.summary;
   el('explain206').textContent='累計 '+totalAnswered+'問　最高連続正解 '+bestStreak+'問　正答率 '+(totalAnswered?Math.round(1000*totalCorrect/totalAnswered)/10+'%':'—');
   info.showModal();
 };
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&active&&!e.repeat&&!e.isComposing&&!document.querySelector('dialog[open]')&&!document.body.classList.contains('mky-notice-open')&&el('manakuruAccountModal')?.hidden){
   e.preventDefault();if(roomy)toggleRoom();else toggle(false);
  }
 });
 // Ignore only the second tap on the same location when reveal and grading swap.
 let tap=null;
 root.addEventListener('click',e=>{
   if(!active||!e.detail||!e.target.closest('#controls206,#display'))return;
   if(!showingQuestion&&e.target.closest('#display'))return;
   const previous=tap;
   if(previous&&previous.question!==showingQuestion&&e.timeStamp-previous.time<235&&Math.hypot(e.clientX-previous.x,e.clientY-previous.y)<19){
    e.preventDefault();e.stopImmediatePropagation();return;
   }
   tap={question:showingQuestion,time:e.timeStamp,x:e.clientX,y:e.clientY};
 },true);
 document.addEventListener('manakuru:quiz206',sync);
 document.addEventListener('manakuru:view205',e=>{if(e.detail!=='roulette')enabled=true;queueMicrotask(sync)});
 const status=el('autosaveIndicator');
 if(status)new MutationObserver(saveStatus).observe(status,{attributes:true,childList:true,subtree:true,characterData:true});
 sync();
})();
