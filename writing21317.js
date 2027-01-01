/* Expand the existing pad, never copy its canvas or store study data. */
(()=>{
 const sources={input:'inputCardQuestion',output:'screen',multiStudy:'multiStudyQuestion'};
 for(const [kind,id] of Object.entries(sources)){
  const pad=handwritingPads[kind];if(!pad)continue;
  const card=pad.canvas.closest('.handwriting-card'),content=card.querySelector('.handwriting-content');
  const toolbar=content.querySelector('.handwriting-toolbar'),frame=content.querySelector('.handwriting-canvas-frame');
  const dialog=document.createElement('dialog');if(typeof dialog.showModal!=='function')continue;
  dialog.className='writing21317-dialog';dialog.setAttribute('aria-label','全画面手書き');
  const top=document.createElement('div');top.className='writing21317-top';
  const title=document.createElement('strong');title.textContent='手書きスペース';
  const close=document.createElement('button');close.type='button';close.textContent='縮小して戻る';top.append(title,close);
  const prompt=document.createElement('div');prompt.className='writing21317-prompt';
  const label=document.createElement('strong');label.textContent='現在のカード';
  const text=document.createElement('div');prompt.append(label,text);
  dialog.append(top,prompt);card.append(dialog);
  const expand=document.createElement('button');expand.type='button';expand.className='handwriting-tool-button writing21317-expand';expand.textContent='⛶ 全画面';expand.setAttribute('aria-haspopup','dialog');toolbar.append(expand);
  expand.title='全画面手書き';
  for(const button of toolbar.querySelectorAll('[data-writing-action]')){
   const label={undo:'1画戻す',redo:'やり直す',clear:'全消去',eraser:'消しゴム'}[button.dataset.writingAction];
   if(label){button.title=label;button.setAttribute('aria-label',label);}
  }
  let anchors=[];
  function restore(){
   if(!anchors.length)return;
   pad.finish();for(const [node,marker] of anchors)marker.replaceWith(node);anchors=[];
   expand.hidden=false;requestAnimationFrame(()=>{pad.redraw();if(expand.getClientRects().length)expand.focus({preventScroll:true});});
  }
  function exit(){if(dialog.open)dialog.close();restore();}
  pad.closeExpanded=exit;
  close.addEventListener('click',exit);dialog.addEventListener('close',()=>{if(!dialog.open)restore();});
  dialog.addEventListener('cancel',e=>{e.preventDefault();exit();});
  // Chromium can suppress the compatibility click immediately after drawing.
  // Only consume a stationary single touch on the focused layout's toggle.
  let finger=null;
  expand.addEventListener('touchstart',e=>{
   finger=e.touches.length===1&&expand.closest('#focus206')&&!pad.current?e.touches[0]:null;
  },{passive:true});
  expand.addEventListener('touchcancel',()=>{finger=null;},{passive:true});
  expand.addEventListener('touchmove',e=>{
   const t=e.touches[0];
   if(finger&&(e.touches.length!==1||Math.hypot(t.clientX-finger.clientX,t.clientY-finger.clientY)>9))finger=null;
  },{passive:true});
  expand.addEventListener('touchend',e=>{
   const start=finger,t=e.changedTouches[0];finger=null;
   if(!start||!e.cancelable||e.touches.length||t.identifier!==start.identifier||
      Math.hypot(t.clientX-start.clientX,t.clientY-start.clientY)>9||
      !expand.contains(document.elementFromPoint(t.clientX,t.clientY)))return;
   e.preventDefault();expand.click();
  },{passive:false});
  expand.addEventListener('click',()=>{
   if(dialog.open||pad.current||!pad.details.open)return;
   if(!expand.dispatchEvent(new CustomEvent('manakuru:expand-writing',{bubbles:true,cancelable:true})))return;
   const source=document.getElementById(id);const question=kind==='output'?document.getElementById('question206'):null;
   text.textContent=[question&&!question.hidden?question.textContent:'',source?.textContent||''].filter(Boolean).join('\n');
   expand.hidden=true;
   for(const node of [toolbar,frame]){const marker=document.createComment('writing21317');node.before(marker);anchors.push([node,marker]);dialog.append(node);}
   try{dialog.showModal();close.focus();requestAnimationFrame(pad.redraw);}catch(e){restore();}
  });
  pad.details.addEventListener('toggle',()=>{if(!pad.details.open)exit();});
  new MutationObserver(()=>{if(dialog.open&&document.body.dataset.userHandwriting==='off')exit();}).observe(document.body,{attributes:true,attributeFilter:['data-user-handwriting']});
 }
})();
