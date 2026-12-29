/* v184: calendar-only season foundation. No rewards or account writes. */
(function(root){
 'use strict';
 const offset=9*3600000;
 function seasonAt(now=Date.now()){
  if(!Number.isFinite(now))throw new TypeError('Invalid date');
  const d=new Date(now+offset); if(!Number.isFinite(d.getTime()))throw new RangeError('Invalid date');
  const y=d.getUTCFullYear(),m=d.getUTCMonth();
  const boundary=(month)=>{const t=new Date(0);t.setUTCFullYear(y,month,1);t.setUTCHours(0,0,0,0);return t.getTime()-offset;};
  return {id:`${y}-${String(m+1).padStart(2,'0')}`,year:y,month:m+1,start:boundary(m),end:boundary(m+1)};
 }
 const prefix='manakuru.game.pass.v1.';
 const day=t=>Math.floor((t+offset)/86400000);
 function decode(raw){
  if(raw===null)return {version:1,days:{}};
  const s=JSON.parse(raw);if(s?.version!==1||!s.days||Array.isArray(s.days)||typeof s.days!=='object')throw Error('Invalid pass');
  for(const [k,v] of Object.entries(s.days))if(!/^\d{1,7}$/.test(k)||!Number.isInteger(v.xp)||v.xp<0||v.xp>800||typeof v.mission!=='boolean'||!v.counts||typeof v.counts!=='object'||Array.isArray(v.counts)||Object.entries(v.counts).some(([id,n])=>!(/^[a-z0-9]+(-[a-z0-9]+){2}$/.test(id))||!Number.isInteger(n)||n<1||n>3))throw Error('Invalid pass day');
  return s;
 }
 function apply(s,batch,wins=[]){
  for(const {events,now} of batch){
   if(!Number.isFinite(now))continue;const d=day(now);if(d<0||d>9999999)continue;
   const v=s.days[d]??={xp:0,mission:false,counts:{}};
   for(const e of events){if(v.xp>=800)break;if(!/^[a-z0-9]+(-[a-z0-9]+){2}$/.test(e.id)||![true,false,'unsure'].includes(e.result)||!['single','multi','mock'].includes(e.mode))continue;
    const n=v.counts[e.id]||0;v.xp=Math.min(800,v.xp+(e.result===true?5:e.result==='unsure'?3:1)*[10,6,4,2][n]);v.counts[e.id]=Math.min(3,n+1);
   }
   if(wins.includes(d))v.mission=true;
  }return s;
 }
 function progress(s,season,wins=[]){
  let points=0;for(let d=day(season.start);d<day(season.end);d++){const v=s.days[d];points+=(v?.xp||0)/10+((v?.mission||wins.includes(d))?20:0);}
  const total=Math.min(1200,Math.floor(points+1e-8));return {points:total,tier:Math.floor(total/40),next:total===1200?0:40-total%40};
 }
 const faults=new Set();
 function wins(owner){try{return root.ManakuruMissions?.dayWins(owner)||[];}catch{return [];}}
 function record(owner,batch){if(!owner)return;try{const k=prefix+owner;const s=apply(decode(localStorage.getItem(k)),batch,wins(owner));localStorage.setItem(k,JSON.stringify(s));faults.delete(owner);}catch{faults.add(owner);}}
 function render(host){
  let page=0,last='';
  function show(){
   const s=seasonAt(),owner=root.ManakuruStars?.owner();if(last!==s.id){page=0;last=s.id;}
   const panel=document.createElement('section');panel.className='gs-season';
   const add=(tag,text,parent=panel)=>{const el=document.createElement(tag);el.textContent=text;parent.append(el);return el;};
   add('small','SEASON / '+s.id);add('h3',`${s.year}年 ${s.month}月のマナパス`);
   add('p',`${s.month}月1日〜${s.month}月${new Date(s.end+offset-1).getUTCDate()}日（日本時間）`);
   let p;try{if(!owner)throw Error();p=progress(decode(localStorage.getItem(prefix+owner)),s,wins(owner).filter(d=>d>=day(Date.parse('2026-12-28T00:00:00+09:00'))));}catch{add('p','進捗を読み込めません。再読み込みしてください。');host.replaceChildren(panel);return;}
   add('h4',`段階 ${p.tier} / 30　・　${p.points} / 1200 pt`);
   const bar=add('progress','');bar.max=1200;bar.value=p.points;bar.setAttribute('aria-label','マナパス進捗');
   add('p',p.next?'次の段階まで '+p.next+' pt':'全段階到達');
   const grid=add('div','');grid.className='gs-pass-grid';
   for(let i=page*6+1;i<=page*6+6;i++){const tile=add('div','',grid);tile.className=p.tier>=i?'gs-pass-done':'';add('strong','段階 '+i,tile);add('span',i===15||i===30?'✦ 特別報酬（予定）':'◇ 報酬（予定）',tile);add('small',p.tier>=i?'到達済み':i*40+' pt',tile);}
   const nav=add('div','');nav.className='gs-pass-nav';const prev=add('button','前へ',nav);prev.type='button';prev.disabled=page===0;prev.onclick=()=>{page--;show();};add('span',`${page+1} / 5`,nav);const next=add('button','次へ',nav);next.type='button';next.disabled=page===4;next.onclick=()=>{page++;show();};
   add('p','基本XP相当：1日最大80 pt ／ デイリー達成：20 pt。無料・端末内の試験運用です。正式報酬はまだ付与されません。');
   if(faults.has(owner))add('p','一部の進捗を保存できませんでした。');
   host.replaceChildren(panel);
  }
  const refresh=()=>{if(!document.hidden && host.isConnected)show();};
  show();const timer=setInterval(refresh,30000);root.addEventListener('focus',refresh);root.addEventListener('manakuru-stars-changed',refresh);root.addEventListener('storage',refresh);document.addEventListener('visibilitychange',refresh);
  return ()=>{clearInterval(timer);root.removeEventListener('focus',refresh);root.removeEventListener('manakuru-stars-changed',refresh);root.removeEventListener('storage',refresh);document.removeEventListener('visibilitychange',refresh);};
 }
 const api=Object.freeze({seasonAt,render,record,decode,apply,progress});if(typeof module==='object'&&module.exports)module.exports=api;else root.ManakuruSeasons=api;
})(typeof window==='undefined'?globalThis:window);
