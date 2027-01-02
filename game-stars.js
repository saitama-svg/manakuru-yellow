/* v170 | 記憶の星図. A local collection, independent of XP, wallets and cloud backups. */
(function(root) {
  'use strict';
  const DAY=86400000, prefix='manakuru.game.stars.';
  const day=t=>new Date(t+9*3600000).toISOString().slice(0,10);
  const validPair=p=>Array.isArray(p)&&p.length===2&&p.every(x=>typeof x==='string'&&x.trim());
  // Compact local identifiers. Preserve the v169 NFC / reverse-pair equivalence.
  function token(text) {
    let a=2166136261,b=5381,c=0;
    for(let i=0;i<text.length;i++){
      const x=text.charCodeAt(i);
      a=Math.imul(a^x,16777619);
      b=Math.imul(b,33)^x;
      c=Math.imul(c,65599)+x|0;
    }
    return [a,b,c].map(n=>(n>>>0).toString(36)).join('-');
  }
  const key=pair=>token(JSON.stringify(pair.map(x=>x.normalize('NFC').trim()).sort()));
  const shapes=[
    ['はじまりの三角形',[[184,45],[65,190],[303,174]],'01 12 20','最初の三つの光が、夜空に道を描いた。'],
    ['風を読む帆',[[76,157],[144,40],[144,156],[250,149],[188,74],[286,177],[126,202]],'01 12 20 23 34 42 35 56 60','風を受けた帆が、水平線の向こうを目指す。'],
    ['夜明けの翼',[[44,68],[119,98],[180,145],[241,98],[316,68],[180,202]],'01 12 23 34 25 15 35','ひらいた翼の先に、朝の色がにじむ。'],
    ['星読みの書',[[52,65],[180,99],[308,65],[308,166],[180,202],[52,166]],'01 12 23 34 45 50 14','ページを開くたび、新しい空が広がる。'],
    ['月の結晶',[[69,87],[139,48],[221,48],[291,87],[180,206]],'01 12 23 34 40 03 14 24','月の光を集めて、小さな宝石が生まれた。'],
    ['遠い灯台',[[180,32],[250,91],[207,111],[233,202],[127,202],[153,111],[110,91]],'01 12 23 34 45 56 60 25','岸辺の灯りが、遠くの船にも届く。'],
    ['北の王冠',[[53,64],[119,131],[180,49],[241,131],[307,64],[269,191],[91,191]],'01 12 23 34 45 56 60 13','一つずつ重ねた光が、金の冠になった。'],
    ['空の羅針盤',[[180,33],[292,120],[180,207],[68,120]],'01 12 23 30 02','自分で見つけた方角へ、また一歩。'],
    ['流星の尾',[[47,191],[126,112],[212,87],[257,40],[305,88],[257,138]],'01 12 23 34 45 52 05','あの一瞬のきらめきが、空に残った。'],
    ['星のゆりかご',[[45,71],[101,153],[180,193],[259,153],[315,71]],'01 12 23 34 04','静かな夜に、星たちが寄り添う。'],
    ['二つの灯',[[101,160],[259,80]],'01','離れた光を、一本の線がつないだ。'],
    ['一番星',[[180,120]],'','小さな光が、夜の始まりを告げる。'],
    ['山の頂',[[51,178],[159,45],[303,189]],'01 12 20','山の頂に、小さな光が届いた。']
  ];
  const make=(shape,deck='')=>({shape,deck,points:[]});
  const gold=m=>m.points.filter(p=>p.mastered).length;
  const size=m=>shapes[m.shape][1].length;
  const done=m=>gold(m)===size(m);
  const fresh=()=>({version:2,maps:[make(0)],last:0});
  function check(ok){if(!ok)throw Error('Invalid local atlas');}
  function decode(raw,legacy) {
    const s=raw===null?fresh():JSON.parse(raw);
    const old=raw===null&&legacy!==null;
    if(old){
      const v=JSON.parse(legacy);
      check(Array.isArray(v.points)&&v.points.length<=3);
      for(const p of v.points){
        const pair=JSON.parse(p.key);
        check(validPair(pair));
        s.maps[0].points.push({key:key(pair),first:p.first,mastered:p.mastered});
      }
    }
    check(s.version===2&&Array.isArray(s.maps)&&Number.isInteger(s.last)&&s.maps[s.last]&&s.maps[0].shape===0);
    const ids=new Set();
    for(const m of s.maps){
      check(Number.isInteger(m.shape)&&shapes[m.shape]&&typeof m.deck==='string'&&Array.isArray(m.points)&&m.points.length<=size(m));
      for(const p of m.points){
        check(typeof p.key==='string'&&/^[a-z0-9]+(-[a-z0-9]+){2}$/.test(p.key)&&!ids.has(p.key));
        check(typeof p.mastered==='boolean'&&Number.isSafeInteger(p.first)&&p.first>0&&p.first<8e15);
        if(p.at!==undefined)check(p.mastered&&Number.isSafeInteger(p.at)&&p.at>=p.first&&p.at<8e15);
        ids.add(p.key);
      }
    }
    return s;
  }
  function promote(p,event,now){
    if(p.mastered||now<=p.first||day(now)===day(p.first))return false;
    if(event.reviewDisabled===true?now-p.first<DAY:event.due!==true)return false;
    p.mastered=true;
    p.at=now;
    return true;
  }
  // Each card keeps a fixed number of slots. A full white card never blocks the next.
  function advance(m,event,now){
    if(event.result!==true||!validPair(event.pair))return false;
    const id=key(event.pair),p=m.points.find(p=>p.key===id);
    if(p)return promote(p,event,now);
    if(m.points.length>=shapes[m.shape??0][1].length)return false;
    m.points.push({key:id,first:now,mastered:false});
    return true;
  }
  function design(deck,n,seen){
    const label=String(deck?.folder||'')+' '+String(deck?.title||'');
    const theme=[/英語|英文|英単/,/国語|古文|漢字/,/理科|化学|物理/,/社会|歴史|地理/,/音楽|美術/,/数学|算数/,/天体|宇宙/].findIndex(re=>re.test(label));
    let shape=1+((theme<0?0:theme+1)+n)%9;
    // Use the remaining unique questions for short decks instead of padding with duplicates.
    if(deck?.words){
      const remaining=new Set();
      for(const row of deck.words.split(/\r?\n/)){
        const i=row.indexOf('\t');
        if(i<1)continue;
        const pair=[row.slice(0,i),row.slice(i+1)];
        if(validPair(pair)){
          const id=key(pair);
          if(!seen.has(id))remaining.add(id);
        }
        if(remaining.size>=shapes[shape][1].length)return shape;
      }
      if(remaining.size)shape=[0,11,10,12,7,4,3][remaining.size];
    }
    return shape;
  }
  function apply(s,events,now){
    const seen=new Map(),counts=new Map(),open=new Map();
    s.maps.forEach((m,i)=>{
      m.points.forEach(p=>seen.set(p.key,i));
      if(i){
        counts.set(m.deck,(counts.get(m.deck)||0)+1);
        if(m.points.length<size(m))open.set(m.deck,i);
      }
    });
    let changed=false,completed=null;
    for(const e of events){
      if(e.result!==true||!validPair(e.pair))continue;
      const id=key(e.pair),deck=token(String(e.deck?.id||'default'));
      let i=seen.get(id);
      if(i===undefined){
        i=s.maps[0].points.length<3?0:open.get(deck);
        if(i===undefined){
          const n=counts.get(deck)||0;
          i=s.maps.push(make(design(e.deck,n,seen),deck))-1;
          counts.set(deck,n+1);
          open.set(deck,i);
        }
      }
      const m=s.maps[i];
      if(!advance(m,e,now))continue;
      seen.set(id,i);
      if(i&&m.points.length===size(m))open.delete(deck);
      changed=true;
      if(done(m))completed=i;
      s.last=completed??i;
    }
    return changed;
  }
  if(typeof module!=='undefined')module.exports={advance,key,day,apply,decode,done,size,shapes};
  if(!root?.document)return;

  let owner=null,revision=0,failed=false,queue=[],fault=false;
  const name=(v=2)=>prefix+'v'+v+'.'+owner;
  const notify=()=>root.dispatchEvent(new Event('manakuru-stars-changed'));
  function read(){
    const raw=localStorage.getItem(name());
    return decode(raw,raw===null?localStorage.getItem(name(1)):null);
  }
  // Use the same owner and pending queue as the atlas. Reward failures never cancel a grade.
  function write(batch){
    // The stars, missions, season, achievements and companion share this entry point.
    if(owner?.startsWith('user:') &&
       root.ManakuruAccountBridge?.canRecordStudyReward?.(owner.slice(5))===false)return true;
    try{
      const grades=batch.map(({events,now})=>({now,events:events
        .filter(e=>validPair(e.pair))
        .map(e=>({...e,id:key(e.pair),book:e.deck?.id?token(String(e.deck.id)):null}))}));
      // Inspect yesterday's pending answers before the achievement ledger closes them.
      try{root.ManakuruMissions?.record(owner,grades);}catch{}
      try{root.ManakuruSeasons?.record(owner,grades);}catch{}
      root.ManakuruAchievements?.record(owner,grades);
      try{root.ManakuruCompanion?.record(owner,grades);}catch{}
    }catch{}
    if(!batch.some(b=>b.events.some(e=>e.result===true)))return true;
    try{
      const s=read();
      let changed=false;
      for(const entry of batch)changed=apply(s,entry.events,entry.now)||changed;
      if(changed)localStorage.setItem(name(),JSON.stringify(s));
      return true;
    }catch{return false;}
  }
  function select(uid){
    revision++;
    const next=uid?'user:'+uid:'guest';
    if(owner!==next)fault=false;
    owner=next;
    failed=false;
    if(queue.length&&!write(queue))fault=true;
    queue=[];
    notify();
  }
  async function resolve(){
    const r=++revision;
    try{
      const uid=await root.ManakuruAccountBridge.getCurrentUserId();
      if(r===revision)select(uid);
    }catch{
      if(r===revision){failed=true;queue=[];notify();}
    }
  }
  root.addEventListener('manakuru-auth-state-changed',e=>{
    if(owner===null&&queue.length){queue=[];select(e.detail.userId);fault=true;notify();return;}
    select(e.detail.userId);
  });
  resolve();
  function record(events){
    if(!events.some(e=>e.result===true||e.result===false||e.result==="unsure"))return;
    const entry={events,now:Date.now()};
    if(!owner){if(!failed)queue.push(entry);return;}
    if(!write([entry]))fault=true;
    notify();
  }

  const pad=n=>String(n).padStart(2,'0');
  const button=(action,html,label,extra='')=>`<button type="button" data-gs="${action}" aria-label="${label}" ${extra}>${html}</button>`;
  const starPath='M0-17Q1-1 13 0Q1 1 0 17Q-1 1-13 0Q-1-1 0-17';
  const states=['未点灯','点灯','復習で正解'];
  function chart(m,mini,animate){
    const [,pos,edges]=shapes[m.shape];
    const finished=done(m);
    const lines=edges?edges.split(' ').map(([a,b],i)=>{
      const lit=m.points[a]?.mastered&&m.points[b]?.mastered;
      return `<path class="${lit?'gs-lit':'gs-faint'}" style="--i:${i}" pathLength="1" d="M${pos[a].join(' ')}L${pos[b].join(' ')}"/>`;
    }).join(''):'';
    let nodes='';
    const dots=pos.map(([x,y],i)=>{
      const p=m.points[i],state=p?.mastered?2:p?1:0;
      if(!mini)nodes+=button('star'+i,'',`星${i+1}　${states[state]}`,`class="gs-hit" style="left:${x/3.6}%;top:${y/2.4}%"`);
      return `<g transform="translate(${x} ${y})" class="gs-s${state}">`+
        (state?`<circle r="34" fill="url(#gs-${state})"/><g class="gs-flicker" style="--i:${i}"><circle r="10" stroke="currentColor" fill="none" stroke-width=".55" opacity=".7"/><path d="${starPath}" fill="currentColor"/><path d="${starPath}" transform="rotate(45) scale(.49)" fill="currentColor"/><circle r="2.8" fill="white"/></g>`:
        '<circle r="8" stroke="#c2deff" stroke-dasharray="2 3" fill="#112849"/><circle r="2" fill="#bed9fa"/>')+'</g>';
    }).join('');
    const compass=mini?'':`<g transform="translate(180 120)" fill="none" stroke="#bfdefd" opacity=".34" stroke-width=".5">
      <circle r="103" stroke-dasharray="1 5"/><circle r="113"/><circle r="116" stroke-width="3" stroke-dasharray=".4 4.66"/>
      <path d="M0-120v22M0 120V98M-128 0h30M128 0h-30"/>
      <g class="gs-orbit"><circle cy="-113" r="2.3" fill="#fffaca"/><circle cy="113" r="1.5" fill="white"/></g></g>`;
    const rays=!mini&&finished?Array.from({length:20},(_,i)=>`<path class="gs-ray" transform="rotate(${18*i} 180 120)" d="M180 35v-14" stroke="#ffe99c" stroke-width="1.3"/>`).join(''):'';
    return `<div class="gs-map ${animate?'gs-enter':''} ${finished?'gs-done':''}">
      <svg viewBox="0 0 360 240" aria-hidden="true">${compass}${rays}<g class="gs-links">${lines}</g>${dots}</svg>${nodes}</div>`;
  }
  function deckLabel(m){
    if(!m.deck)return '最初の3問';
    const d=typeof deckLibrary==='undefined'?null:deckLibrary.find(d=>token(String(d.id))===m.deck);
    return d?[d.folder,d.title].filter(Boolean).join(' ／ '):'問題集の記録';
  }
  const defs='<svg class="gs-defs" aria-hidden="true"><defs>'+['#9cddff','#ffbb28'].map((color,i)=>
    `<radialGradient id="gs-${i+1}"><stop stop-color="#fff"/><stop offset=".19" stop-color="${color}" stop-opacity=".68"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`).join('')+'</defs></svg>';
  function render(parent){
    let s,index=null,mode='map',star=-1,page=0,completeOnly=false,previousOwner=owner;
    const panel=document.createElement('section');
    panel.className='gs-panel';
    panel.setAttribute('aria-label','記憶の星図');
    parent.append(panel);
    const nav=(dir,off)=>button(dir,dir==='prev'?'‹':'›',dir==='prev'?'前へ':'次へ','class="gs-arrow" '+(off?'disabled':''));
    const pages=()=>s.maps.map((m,i)=>i).filter(i=>!completeOnly||done(s.maps[i]));
    function album(){
      const list=pages(),count=s.maps.filter(done).length;
      page=Math.max(0,Math.min(page,Math.ceil(list.length/4)-1));
      return `<div class="gs-book">
        <div class="gs-row"><h3>星図図鑑</h3>${button('return','星空へ戻る','星空へ戻る')}</div>
        <div class="gs-filters">${button('all','すべて　'+s.maps.length,'すべて','aria-pressed="'+!completeOnly+'"')}${button('completed','完成　'+count,'完成のみ','aria-pressed="'+completeOnly+'"')}</div>
        <div class="gs-grid">${list.slice(page*4,page*4+4).map(i=>{
          const m=s.maps[i],name=shapes[m.shape][0];
          return button('pick'+i,`<span>No. ${pad(i+1)}</span>${chart(m,true,false)}<b>${name}</b><small>${done(m)?'✦ 完成':gold(m)+' / '+size(m)+' 復習'}</small>`,name,'class="gs-tile"');
        }).join('')||'<p>完成した星図がここに並びます。</p>'}</div>
        <div class="gs-pager">${nav('prev',!page)}<span>${page+1} / ${Math.max(1,Math.ceil(list.length/4))}</span>${nav('next',(page+1)*4>=list.length)}</div></div>`;
    }
    function details(){
      const m=s.maps[index],p=m.points[star];
      const help=mode==='help';
      return `<div class="gs-explain"><h3>${help?'星のつなぎ方':'星 '+pad(star+1)+'　'+states[p?.mastered?2:p?1:0]}</h3>
        ${help?`<p>☆　初めて○をつけると、白い星が灯ります。</p>
          <p>✦　別の日に復習期限を迎えて○なら金色に。反復学習を止めている場合は初回の○から24時間以上必要です。</p>
          <p>△・×でも星は消えません。新しい問題で次の星図が増えます。逆向きや複製は同じ星です。</p>
          <small>一問一答・まとめて勉強・模擬テストが対象。日本時間で判定し、このブラウザに保存します。</small>`:
          p?`<p>初めての○　${day(p.first)}</p><p>${p.mastered?(p.at?'後日の○　'+day(p.at):'後日の○　記録済み'):'別の日に復習期限を迎えてから、もう一度○を目指そう。'}</p>`:'<p>まだ光っていない星です。新しい問題に正解すると順に灯ります。</p>'}
        ${button('return','星図に戻る','星図に戻る')}</div>`;
    }
    function draw(animate=false){
      if(!s)return;
      const m=s.maps[index],n=gold(m),k=size(m),full=n===k;
      panel.dataset.mode=mode;
      panel.dataset.finished=String(full);
      const [title,,,story]=shapes[m.shape];
      const tip=full?story:m.points.length===0?'まずは新しい問題で○をつけよう。':m.points.length<k?'新しい問題で、あと'+(k-m.points.length)+'つの星が灯ります。':'復習の時期にもう一度○で、白い星が金色に。';
      panel.innerHTML=defs+(mode==='album'?album():mode!=='map'?details():`
        <div class="gs-row gs-heading"><div><small>ATLAS　${pad(index+1)} / ${pad(s.maps.length)}</small><h3>${title}</h3><span class="gs-source"></span></div>
          ${button('album','<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M2 5Q7 3 12 6Q17 3 22 5V20Q17 18 12 21Q7 18 2 20ZM12 6V21"/></svg> 星図図鑑','星図図鑑')}</div>
        <div class="gs-stage">
          ${s.maps.length>1?nav('prev',index===0):''}
          ${chart(m,false,animate)}
          ${s.maps.length>1?nav('next',index===s.maps.length-1):''}
        </div>
        <div class="gs-record ${full?'gs-finish':''}" aria-live="polite">
          <div class="gs-row"><strong>${full?'✦　星図完成！':'点灯 '+m.points.length+' / '+k+'　・　復習 '+n+' / '+k}</strong>
          ${full?button('again','↻ もう一度','完成演出を再生'):button('help','星のつなぎ方','星のつなぎ方')}</div><p>${tip}</p>
        </div>`);
      const source=panel.querySelector('.gs-source');
      if(source)source.textContent=deckLabel(m);
      if(fault){
        const warning=document.createElement('small');
        warning.textContent='保存できなかった星があります。端末の空き容量やログイン状態を確認してください。';
        panel.append(warning);
      }
    }
    function load(){
      s=null;
      if(previousOwner!==owner){previousOwner=owner;mode='map';index=null;page=0;completeOnly=false;}
      if(!owner){panel.innerHTML=failed?'アカウントを確認できません。'+button('retry','再試行','再試行'):'確認中…';return;}
      try{s=read();}catch{panel.innerHTML='記録を読み込めません。上書きせずに保護しています。'+button('retry','再試行','再試行');return;}
      if(!s.maps[index])index=s.last;
      draw(true);
    }
    function move(dir){
      if(mode==='album')page+=dir;
      if(mode==='map')index=Math.max(0,Math.min(index+dir,s.maps.length-1));
    }
    panel.onclick=e=>{
      const b=e.target.closest('[data-gs]');
      if(!b||b.disabled)return;
      const id=b.dataset.gs;
      if(id==='retry'){if(owner)load();else resolve();return;}
      if(!s)return;
      if(id==='next'||id==='prev')move(id==='next'?1:-1);
      else if(id==='album'){mode='album';page=Math.floor(index/4);completeOnly=false;}
      else if(id==='completed'||id==='all'){completeOnly=id==='completed';page=0;}
      else if(id.startsWith('pick')){index=+id.slice(4);mode='map';}
      else if(id.startsWith('star')){star=+id.slice(4);mode='star';}
      else if(id==='help')mode='help';
      else mode='map';
      draw(true);
      if(!e.detail)(panel.querySelector('[data-gs="'+id+'"]:enabled')||panel.querySelector('button:enabled'))?.focus({preventScroll:true});
    };
    panel.onkeydown=e=>{
      if(s&&['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault();const right=e.key==='ArrowRight';move(right?1:-1);draw(true);
        (panel.querySelector('[data-gs="'+(right?'next':'prev')+'"]:enabled')||panel.querySelector('button:enabled'))?.focus({preventScroll:true});
      }
    };
    let start;
    panel.ontouchstart=e=>{start=e.touches.length===1?e.touches[0]:null;};
    panel.ontouchend=e=>{
      if(!s||!start)return;
      const end=e.changedTouches[0],dx=end.clientX-start.clientX;
      if(Math.abs(dx)>54&&Math.abs(dx)>2*Math.abs(end.clientY-start.clientY)){move(dx<0?1:-1);draw(true);}
      start=null;
    };
    const sync=e=>{if(e.key===name()||e.key===null)load();};
    root.addEventListener('manakuru-stars-changed',load);
    root.addEventListener('storage',sync);
    load();
    if(failed)resolve();
    return ()=>{
      root.removeEventListener('manakuru-stars-changed',load);
      root.removeEventListener('storage',sync);
    };
  }
  function completed(uid){
    if(owner!==(uid?'user:'+uid:'guest')) return [];
    return read().maps.flatMap((m,i)=>done(m)?[{id:String(i),label:shapes[m.shape][0],shape:m.shape}]:[]);
  }
  function summary(){
    if(!owner){if(failed)throw Error("Account unavailable");return null;}
    const s=read(),finished=s.maps.filter(done),firstDays=new Set(),goldDays=new Set();
    let lit=0,mastered=0;
    for(const m of s.maps)for(const p of m.points){
      lit++;
      firstDays.add(day(p.first));
      if(p.mastered)mastered++;
      if(p.at)goldDays.add(day(p.at));
    }
    return {owner,lit,mastered,completed:finished.length,shapes:new Set(finished.map(m=>m.shape)).size,
      both:Number([...goldDays].some(d=>firstDays.has(d))),activeDays:[...new Set([...firstDays,...goldDays])]};
  }
  function emblem(shape){const [,pos,edges]=shapes[shape];return `<svg viewBox="0 0 360 240" aria-hidden="true" class="gp-star-emblem">${edges.split(' ').filter(Boolean).map(([a,b])=>`<path d="M${pos[a].join(' ')}L${pos[b].join(' ')}" stroke="#ffe39a" stroke-width="3" fill="none"/>`).join('')}${pos.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#fff3b1"/>`).join('')}</svg>`;}
  root.ManakuruStars=Object.freeze({record,render,completed,summary,emblem,owner:()=>owner,pairId:key});
})(typeof window==='undefined'?null:window);
