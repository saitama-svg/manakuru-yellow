/* v236.2 — shared colours and display-only helpers. Learning records belong to index.html. */
(()=>{
'use strict';
const by=id=>document.getElementById(id);
const svg=path=>'<svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="'+path+'"/></svg>';
const book=svg('M6 3h13v18H6a2.5 2.5 0 0 1 0-5h13M3.5 18.5v-13A2.5 2.5 0 0 1 6 3M10 3v8l2.5-2 2.5 2V3');
const folder=svg('M3 18V6a2 2 0 0 1 2-2h5l3 3h6a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10h18');
const next=svg('m9 5 7 7-7 7');
const palette={
 yellow:['#f6f8fb','#ffd83d','#fff5c9','#087768'],
 mint:['#edf8f4','#117665','#dcf4ea','#10675d'],
 classic:['#e8f8f8','#087f86','#d3f4f3','#076569'],
 blue:['#eef5ff','#3267cc','#deebff','#2355ae'],
 lavender:['#f5f2ff','#7854be','#ebe2ff','#6944ad'],
 warm:['#fcf6eb','#efac51','#ffebc9','#915015'],
 night:['#101827','#ffd83d','#544920','#78ddcb']
};
for(const button of document.querySelectorAll('#outputHandwritingDetails .handwriting-tool-button')){
  button.title=button.textContent;
  if(button.dataset.writingAction!=='eraser')button.setAttribute('aria-label',button.textContent);
}
const themes=by('themes236'),select=by('userThemeSelect'),frame=by('coursePortalFrame');
function course(){
  // The portal is a same-origin document. Keep the stand-alone course independent.
  try{
    const d=frame?.contentDocument;if(!d?.documentElement||d.URL==='about:blank')return;
    d.documentElement.classList.add('embedded236');
    const vars=document.body.style;
    for(const [k,v] of Object.entries({Paper:'paper',Action:'accent',Text:'on',Ink:'ink',Sub:'sub',Card:'card',Line:'line',Tint:'tint'}))
      d.documentElement.style.setProperty('--course'+k+'236',vars.getPropertyValue('--m236-'+v));
    // Some legacy lessons rely on dark text on transparent panels.
    d.documentElement.classList.toggle('night236',userPreferences.theme==='night');
  }catch{/* A sandboxed / local-file course keeps its own styles. */}
}
function theme(){
  const {theme:key,accentColor:colour}=userPreferences;
  const night=key==='night',custom=key==='custom';
  const [paper,accent,soft,link]=custom?
   [mixHex(colour,'#ffffff',.93),colour,mixHex(colour,'#ffffff',.82),darkenHex(colour,.48)]:palette[key]||palette.yellow;
  const ink=night?'#f2f5ff':'#18273f',sub=night?'#bbcbe0':'#57677e';
  const on=key==='yellow'||night?'#18273f':(colorLuminance(accent)>.18?'#101827':'#ffffff');
  const vars={paper,accent,soft,ink,sub,link,on,card:night?'#1b283d':'#ffffff',line:night?'#384964':'#dfe6ef',
    wash:night?'#263852':mixHex(paper,'#18273f',.025),tint:mixHex(accent,'#ffffff',.63),
    focus:night?'#ffe88c':'#3165cd',bar:custom&&colorLuminance(accent)>.7?link:accent};
  const body=document.body;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content',paper);
  for(const [name,value] of Object.entries(vars))body.style.setProperty('--m236-'+name,value);
  // Legacy views with a white surface retain dark text and the original grading colours.
  // Legacy buttons use white text in some themes. Keep a dark swatch for them.
  const legacy=key==='yellow'||night?'#213854':colorLuminance(accent)>.18?darkenHex(accent,.56):accent;
  const ui={accent:legacy,'accent-text':'#ffffff','accent-hover':darkenHex(legacy,.08),soft:night?'#edf2fa':soft,ink:'#18273f',muted:'#57677e',border:'#dce4ef','page-start':paper,'page-mid':paper,'page-end':paper};
  for(const [name,value] of Object.entries(ui))body.style.setProperty('--ui-'+name,value);
  by('mky205')?.classList.toggle('night',night);
  for(const b of themes.children)b.setAttribute('aria-pressed',String(b.dataset.theme===key));
  themes.style.setProperty('--custom236',colour);
  course();
}
for(const o of select.options){
  const b=document.createElement('button');
  b.type='button';b.dataset.theme=o.value;
  b.style.setProperty('--sample',o.value==='night'?'#18273f':palette[o.value]?.[1]||'var(--custom236)');
  b.textContent=o.value==='custom'?'カスタム':o.textContent.replace('（標準）','');
  b.onclick=()=>{select.value=o.value;select.dispatchEvent(new Event('change',{bubbles:true}))};
  themes.appendChild(b);
}
select.closest('.user-preference-field').classList.add('enhanced236');
by('saveTheme236').onclick=()=>by('saveDisplayPreferencesBtn').click();
const status=by('displayPreferencesStatus');
new MutationObserver(()=>by('preview236').textContent=status.textContent).observe(status,{childList:true,subtree:true,characterData:true});
frame?.addEventListener('load',course);
const navIcons=[book,svg('M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M3 12h18M12 3q-8 9 0 18 8-9 0-18'),svg('M2 9l10-5 10 5-10 5zM6 11v6q6 4 12 0v-6M22 9v7')];
document.querySelectorAll('#librarySubnav button').forEach((b,i)=>b.insertAdjacentHTML('afterbegin',navIcons[i]));
by('librarySearch').insertAdjacentHTML('beforebegin',svg('M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6'));
document.querySelector('.book236').innerHTML=book;
document.querySelector('.filter236 summary').insertAdjacentHTML('afterbegin',svg('M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zM13 15h4v4h-4z'));
const more=by('continue236');
function live(){return started&&!roundComplete&&!!pairs[index]&&activeIndices.length>0}
function summary(current,counts){
  let total=0,due=0,n=0;
  for(const deck of deckLibrary){
    if(deck.archived)continue;
    n++;total+=libraryDeckWordCount(deck);
    if(deck.spacedReviewEnabled!==false)due+=counts(deck).due;
  }
  by('totals236').textContent=n+'冊 ・ '+total.toLocaleString('ja-JP')+'問　復習待ち '+due+'問';
  by('totals236').title='保管中の問題集を除いた合計';
  more.hidden=!current||current.archived||!current.words||!pairs.length;
  if(more.hidden)return;
  const cp=live()?{activeIndices,roundCorrectIndices,roundWrongIndices}:readValidRoundCheckpoint(true);
  by('label236').textContent=cp?'前回の学習　'+(cp.roundCorrectIndices.length+cp.roundWrongIndices.length)+' / '+cp.activeIndices.length+'問 解答済み':'選択中の問題集';
  by('name236').textContent=current.title;
  by('go236').innerHTML=(cp?'続きから':'学習画面へ')+next;
}
more.onclick=()=>{
  if(!live()&&readValidRoundCheckpoint(true))resumeSavedRoundCheckpoint();
  else switchView('roulette');
};
const colours=['#477be7','#139781','#875bd6','#da7343','#c04b88','#258da7','#64758d'];
let folderIndices;
function group(block,icon,name){
  if(!folderIndices)folderIndices=new Map(libraryFolders.map((n,i)=>[n,i]));
  const c=folderIndices.get(name);
  const hash=Array.from(name).reduce((sum,x)=>sum+x.codePointAt(0),0);
  block.style.setProperty('--folder',colours[name?(c??hash)%6:6]);
  icon.innerHTML=folder;icon.setAttribute('aria-hidden','true');
}
// Searches need totals for all active folders. Re-use unchanged records only until
// the next review falls due or the local day changes. Storage stays authoritative.
const schedules=new WeakMap();
function reviews(deck,now){
  if(!deck.id||!deck.words||deck.spacedReviewEnabled===false)return {due:0,overdue:0,today:0};
  let raw;
  try{raw=localStorage.getItem(getSpacedStorageKey(deck.id))}catch{return null}
  if(!raw)return {due:0,overdue:0,today:0,future:0};
  const prev=schedules.get(deck),day=new Date(now).setHours(0,0,0,0);
  if(prev && prev.day===day && prev.raw===raw && prev.words===deck.words && now>=prev.at &&
      (!prev.value.future||now<prev.value.future))return prev.value;
  const value=getDeckSpacedCounts(deck,now,raw);
  schedules.set(deck,{raw,day,words:deck.words,at:now,value});
  return value;
}
const seen=new WeakMap();
function answered(deck){
  let raw;
  try{raw=localStorage.getItem(getDeckStatsStorageKey(deck.id))}catch{return null}
  if(!raw||!deck.words)return 0;
  const value=seen.get(deck);
  if(value&&value.raw===raw&&value.words===deck.words)return value.done;
  let items;
  try{items=JSON.parse(raw)?.items}catch{return null}
  if(!items||typeof items!=='object')return null;
  let done=0,n=0;
  for(const row of deck.words.split(/\r?\n/)){
    const t=row.indexOf('\t');if(t<0)continue;
    const q=row.slice(0,t).trim(),a=row.slice(t+1).trim();
    if(!q||!a)continue;
    if(++n>MAX)break;
    const stat=items[getPairKey([q,a])];
    if(Number(stat?.correct)>0||Number(stat?.wrong)>0)done++;
  }
  seen.set(deck,{words:deck.words,raw,done});
  return done;
}
function card(open,deck,total,counts){
  const head=open.querySelector('.library-card-head');
  head.insertAdjacentHTML('afterbegin','<span class="spine236">'+book+'</span>');
  const meta=open.querySelector('.library-meta');
  meta.classList.add('meta236');
  const badge=open.querySelector('.library-review-badge');
  if(badge){
    badge.title=badge.textContent;
    badge.textContent='復習 '+counts.due+'問';
    badge.parentElement.remove();meta.appendChild(badge);
  }
  const value=answered(deck);
  const rate=value===null?'—':(total?Math.floor(value*100/total):0)+'%';
  const progress=document.createElement('div');progress.className='progress236';
  progress.title=value===null?'記録を読み取れません':'解答済み '+value+' / '+total+'問';
  progress.innerHTML='<span><i></i></span><b></b>';
  progress.querySelector('i').style.width=value===null?'0%':rate;
  progress.querySelector('b').textContent=rate;
  open.append(progress);
  open.setAttribute('aria-label',deck.title+'を開く、'+progress.title+(badge?'、'+badge.title:''));
}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let burst,timer;
function clear(){clearTimeout(timer);burst?.remove();burst=null}
document.addEventListener("manakuru:resetFeedback2362",clear);
document.addEventListener('manakuru:correct2362',e=>{
  clear();
  if(reduced.matches||!document.body.classList.contains('quiz206'))return;
  burst=document.createElement('span');burst.id='star236';burst.setAttribute('aria-hidden','true');
  burst.innerHTML='<b>✦</b><b>✦</b><b>✦</b>';
  const milestone=e.detail>0&&e.detail%5===0&&userPreferences.showMascot;
  const pal=milestone&&window.ManakuruCompanion?.summary?.();
  if(pal&&['lumidra','fleio','lunaris','nebula','steral','noc'].includes(pal.active)&&[1,2,3].includes(Number(pal.stage))){
    const img=new Image();img.alt='';img.onerror=()=>img.remove();
    img.src='./assets/companions/0'+pal.stage+'/'+pal.active+'-sm.webp';
    burst.append(img);
  }
  by('meter206').append(burst);
  timer=setTimeout(clear,pal?950:520);
});
function ready(){
  const prompt=by('screen').querySelector('.ready236');
  const reveal=by('studyRevealButton');
  if(!reveal.closest('#focus206'))reveal.textContent=prompt&&!started&&pairs.length?'学習を始める':'答えを見る / 学習開始';
  if(!prompt||started||!pairs.length)return;
  const title=getCurrentDeck()?.title||by('titleInput')?.value||'一問一答';
  const name=document.createElement('strong'),detail=document.createElement('small');
  name.textContent=title;
  detail.textContent='全'+getSelectedQuestionCount()+'問　・　'+(directionSelect.selectedOptions[0]?.textContent||'');
  prompt.replaceChildren(name,detail);
}
document.addEventListener('manakuru:view205',e=>{clear();if(e.detail==='roulette')ready()});
new MutationObserver(ready).observe(by('screen'),{childList:true});
questionCountSelect.addEventListener('change',ready);
directionSelect.addEventListener('change',ready);
ready();
window.Design2362={card,course,group,reviews,summary(current,counts){folderIndices=null;summary(current,counts)},theme};
theme();
if(by('libraryView').style.display!=='none')renderLibrary();
})();
