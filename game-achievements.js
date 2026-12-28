/* v176 | 星図の利用者区分と保存成功後の採点を使う。XP・MC・出題予定には書き込まない。 */
(function(root){
  'use strict';
  const {catalog,groups}=root?root.ManakuruCatalog:require('./game-catalog.js');
  const rules=catalog.map(d=>[d.id,d.name,d.metric,d.target]);
  const prefix='manakuru.game.achievements.v1.',ledger='manakuru.game.practice.v1.';
  const day=t=>new Date(t+32400000).toISOString().slice(0,10);
  const dict=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const count=x=>Number.isSafeInteger(x)&&x>=0;
  const validDay=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().startsWith(x);
  const validId=x=>typeof x==='string'&&/^[0-9a-z]+(-[0-9a-z]+){2}$/.test(x);
  function evaluate(previous,stats,now){
    const next={...previous};
    for(const [id,,metric,target] of rules)
      if(!Object.hasOwn(next,id)&&count(stats[metric])&&stats[metric]>=target)next[id]=now;
    return next;
  }
  function decode(raw){
    if(raw===null)return {};
    const s=JSON.parse(raw);
    if(!dict(s)||Object.values(s).some(v=>!count(v)||!v||v>=8e15))throw Error('invalid achievements');
    return s;
  }
  const metrics=['correct','single','multi','mock','perfect','tests','retry','sure','recovered','due','dueTried','dailyDue','dailyAnswers','dailyDecks','sub0','sub1','sub2','sub3','sub4'];
  function readLedger(raw){
    if(raw===null)return {version:1,totals:Object.fromEntries(metrics.map(k=>[k,0])),days:{},books:[],pending:{},today:null};
    const s=JSON.parse(raw),ids=a=>Array.isArray(a)&&a.every(validId)&&new Set(a).size===a.length;
    const t=s?.today;
    if(s?.version!==1||!dict(s.totals)||!metrics.every(k=>count(s.totals[k]))||!ids(s.books)||
      !dict(s.days)||!Object.entries(s.days).every(([d,v])=>validDay(d)&&count(v)&&v<=3)||
      !dict(s.pending)||!Object.entries(s.pending).every(([k,v])=>validId(k)&&Array.isArray(v)&&validDay(v[0])&&[0,1].includes(v[1]))||
      !(t===null||dict(t)&&validDay(t.day)&&count(t.answers)&&count(t.due)&&ids(t.books)&&ids(t.recovered)))
      throw Error('invalid practice');
    return s;
  }
  const subjects=[/(?:^|[^外韓中])国語|古文|漢字|現代文|漢文/,/数学|算数/,/英語|英単|英文|マナ単/,/理科|化学|物理|生物|地学/,/社会|歴史|地理|公民/];
  function subject(deck){
    for(const label of [deck?.folder,deck?.title]){
      if(typeof label!=='string')continue;
      const i=subjects.findIndex(re=>re.test(label));
      if(i>=0)return i;
    }
    return -1;
  }
  function apply(s,{events,now}){
    const d=day(now),c=s.totals;
    const rows=events.filter(e=>validId(e.id)&&[true,false,'unsure'].includes(e.result)&&['single','multi','mock'].includes(e.mode));
    if(!rows.length)return false;
    if(s.today?.day!==d)s.today={day:d,answers:0,due:0,books:[],recovered:[]};
    const t=s.today;
    s.days[d]??=0;
    if(rows.length===events.length&&rows.every(e=>e.mode==='mock')){
      c.tests++;
      if(rows.every(e=>e.result===true))c.perfect=Math.max(c.perfect,rows.length);
    }
    for(const e of rows){
      const id=e.id,due=e.due===true&&e.reviewDisabled!==true;
      c.dailyAnswers=Math.max(c.dailyAnswers,++t.answers);
      if(due)c.dueTried++;
      if(e.result!==true){
        // A same-day retry must not replace evidence of an earlier mistake.
        const prev=s.pending[id];
        if(!prev||prev[1]===1&&e.result===false)s.pending[id]=[d,Number(e.result==='unsure')];
        continue;
      }
      c.correct++;c[e.mode]++;
      if(due){
        s.days[d]|=1;c.due++;
        c.dailyDue=Math.max(c.dailyDue,++t.due);
      }
      const prev=s.pending[id];
      if(prev&&prev[0]<d){
        c[prev[1]?'sure':'retry']++;
        s.days[d]|=2;
        delete s.pending[id];
      }
      if(e.recovered===true&&!t.recovered.includes(id)){
        c.recovered++;t.recovered.push(id);
      }
      if(validId(e.book)){
        if(s.books.length<20&&!s.books.includes(e.book))s.books.push(e.book);
        if(t.books.length<4&&!t.books.includes(e.book))t.books.push(e.book);
        c.dailyDecks=Math.max(c.dailyDecks,t.books.length);
      }
      const sub=subject(e.deck);
      if(sub>=0)c['sub'+sub]++;
    }
    return true;
  }
  function statsOf(s,atlas){
    const dates=new Set([...Object.keys(s.days),...(atlas.activeDays||[])]);
    const weeks=new Map();
    for(const d of dates){
      const week=Math.floor((Date.parse(d)/86400000+3)/7);
      weeks.set(week,1+(weeks.get(week)||0));
    }
    const c=s.totals,flags=Object.values(s.days);
    return {...atlas,...c,days:dates.size,weekly:Math.max(0,...weeks.values()),decks:s.books.length,
      subjects:subjects.filter((_,i)=>c['sub'+i]>0).length,modes:['single','multi','mock'].filter(m=>c[m]>0).length,
      dueDays:flags.filter(n=>n&1).length,retryDays:flags.filter(n=>n&2).length};
  }
  if(typeof module!=='undefined')module.exports={evaluate,decode,rules,apply,readLedger,statsOf,subject};
  if(!root?.document)return;
  const failed=new Set();
  // Only grades in this tab can cause a celebration. Never replay an import or an auth change.
  let pendingOwner=null,grading=null,unseen=[];
  function resetCelebration(){
    grading=null;pendingOwner=null;unseen=[];
    root.document.querySelectorAll?.('[data-ga-summary]').forEach(b=>b.remove());
  }
  root.addEventListener('manakuru-auth-state-changed',resetCelebration);
  function earned(owner){
    const unlocked=decode(localStorage.getItem(prefix+owner));
    return catalog.filter(d=>Object.hasOwn(unlocked,d.id)).sort((a,b)=>unlocked[b.id]-unlocked[a.id]);
  }
  function finish(id){
    const box=root.document.getElementById(id);
    if(!box||box.hidden||!unseen.length||root.ManakuruStars.summary()?.owner!==pendingOwner)return;
    const item=unseen[0],b=root.document.createElement('button');
    b.type='button';
    b.dataset.gaSummary='';
    b.innerHTML=badge(item,true,'Result'+id)+'<span>実績獲得　'+item.name+(unseen.length>1?' ほか'+(unseen.length-1)+'件':'')+'</span><b aria-hidden="true">›</b>';
    box.append(b);
    unseen=[];
  }
  function record(owner,batch){
    grading=owner;
    try{
      const key=ledger+owner,s=readLedger(localStorage.getItem(key));
      let changed=false;
      for(const entry of batch)changed=apply(s,entry)||changed;
      if(changed)localStorage.setItem(key,JSON.stringify(s));
    }catch{failed.add(owner);}
  }
  function update(){
    const atlas=root.ManakuruStars.summary();
    if(!atlas)return null;
    const owner=atlas.owner,key=prefix+owner,old=decode(localStorage.getItem(key));
    let stats=atlas,warning=failed.has(owner);
    try{stats=statsOf(readLedger(localStorage.getItem(ledger+owner)),atlas);}catch{warning=true;}
    let unlocked=evaluate(old,stats,Date.now());
    if(Object.keys(unlocked).length!==Object.keys(old).length){
      try{localStorage.setItem(key,JSON.stringify(unlocked));}catch{unlocked=old;warning=true;}
    }
    if(grading===owner){
      const fresh=catalog.filter(d=>Object.hasOwn(unlocked,d.id)&&!Object.hasOwn(old,d.id));
      if(pendingOwner!==owner)unseen=[];
      pendingOwner=owner;
      unseen=[...fresh,...unseen];
    }
    return {stats,unlocked,warning};
  }
  function refresh(){try{update();}catch{}finally{grading=null;}}
  root.addEventListener('manakuru-stars-changed',refresh);refresh();
  // Eight emblems. The facets, gemstone and rim markings vary by entry.
  const glyphs=[
    'M0-21Q3-3 18 0Q3 3 0 21Q-3 3-18 0Q-3-3 0-21Z',
    'M-19 12L-7-12 5 9 16-15M-7-12L16-15M-19 12L5 9M-10-12a3 3 0 1 0 6 0a3 3 0 1 0-6 0M2 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
    'M-14-18H14M-14 18H14M-11-17Q-12-8 0 0Q12 8 11 17M11-17Q12-8 0 0Q-12 8-11 17M-8-10H8M-7 13L0 8 7 13',
    'M0 20Q-3 6 7-6M0 11Q-19 12-19-6Q-2-6 0 11M1 3Q-6-17 18-19Q20 2 1 3',
    'M0 16Q-6 10-18 12V-14Q-8-16 0-10Q8-16 18-14V12Q6 10 0 16V-10M5-5L13-8M5 1L13-2',
    'M9-18A19 19 0 1 0 19 8A18 18 0 0 1 9-18ZM13-13V-1M7-7H19',
    'M0-21L6-6 18 0 6 6 0 21-6 6-18 0-6-6ZM0-21V21M-18 0H18M-12-12L-9-9M12 12L9 9M12-12L9-9M-12 12L-9 9',
    'M-13-16H13V-6Q13 6 0 9Q-13 6-13-6ZM-13-11H-20Q-20 0-12 0M13-11H20Q20 0 12 0M0 9V17M-9 18H9'
  ];
  const inks=['#ffd773','#8bdfff','#93adff','#88f5c2','#ffb895','#c5a1ff','#ffe297','#ff9fbf'];
  function badge(d,won,slot){
    const n=catalog.indexOf(d),uid='ga'+slot;
    const sides=[6,8,10,12][n%4];
    const motif=d.group===0?[0,1,2,6,4,3,5,7,1,6][n]:d.group;
    const accent=d.group===0?inks[motif]:inks[d.group];
    const color=won?accent:'#a6bdd8';
    const halo=won&&n%3!==0?Array.from({length:n%3===1?8:12},(_,j)=>
      '<path d="M0-42l3 6-3 2-3-2Z" fill="'+accent+'" transform="rotate('+j*(n%3===1?45:30)+')"/>').join(''):'';
    const outline=Array.from({length:sides},(_,i)=>{
      const a=i*2*Math.PI/sides;
      return [Math.round(41*Math.sin(a)),Math.round(-41*Math.cos(a))].join(',');
    }).join(' ');
    const dots=Array.from({length:1+Math.floor(n/4)%5},(_,i)=>'<circle cx="0" cy="30" r="1.8" transform="rotate('+(i-Math.floor(n/4)%5/2)*13+')" />').join('');
    return `<svg class="ga-seal" viewBox="-48 -48 96 96" aria-hidden="true">
      <defs><linearGradient id="${uid}" x2="0.35" y2="1"><stop stop-color="${color}"/><stop offset=".32" stop-color="${won?'#fff8d7':'#d0def1'}"/><stop offset=".68" stop-color="${color}"/><stop offset="1" stop-color="${won?'#bb8444':'#6783a8'}"/></linearGradient></defs>
      <g stroke="url(#${uid})" stroke-linejoin="round"><polygon points="${outline}" stroke-width="2" fill="#0a1834"/>
      ${halo}<circle r="34" fill="${color}" fill-opacity=".12"/><circle r="26" fill="#0a1834" stroke-opacity=".6"/>
      <path d="M-30-5l3 5-3 5-3-5ZM30-5l3 5-3 5-3-5ZM0-37l5 6-5 6-5-6Z" fill="${color}"/>
      <g fill="${color}">${dots}</g><path d="${d.hint&&!won?'M-10-9Q-9-20 1-18C15-18 16-4 5 0Q0 2 0 7M0 15v1':glyphs[motif]}" fill="none" stroke-width="3.2" stroke-linecap="round"/></g></svg>`;
  }
  function render(parent,options={},tryOn){
    const panel=document.createElement('section');
    panel.className='ga-panel';
    parent.append(panel);
    let data,selected='',page=0,group='all',state=options.recent?'recent':'all';
    const won=d=>Object.hasOwn(data.unlocked,d.id);
    const hidden=d=>d.hint&&!won(d);
    const label=d=>hidden(d)?'隠し実績':d.name;
    const value=d=>Math.min(data.stats[d.metric]||0,d.target);
    const size=()=>innerHeight<=500&&innerWidth>=600?4:innerWidth>680?(innerHeight<655?8:12):(innerHeight<690?6:9);
    function detail(d){
      selected=d?.id||'';
      const host=panel.querySelector('.ga-detail');
      if(!d){host.textContent='該当する実績はありません。分類や獲得状況を変えてみよう。';return;}
      const secret=hidden(d),earned=won(d);
      const status=earned?'獲得済み　'+day(data.unlocked[d.id]).replaceAll('-','/'):secret?'ヒント':value(d)+' / '+d.target;
      host.innerHTML=`${badge(d,earned,'Hero')}<div><div class="ga-kind">${groups[d.group]}　<span>${status}</span></div>
        <strong>${label(d)}</strong><div class="ga-desc">${secret?d.hint:d.condition}</div>
        <div class="ga-reward">${secret?'称号は獲得時に公開':'称号　'+d.prefix+' ＋ '+d.suffix}</div></div>`;
      if(earned&&tryOn){
        const button=document.createElement('button');
        button.type='button';button.className='ga-try';button.textContent='試着する';
        button.onclick=()=>tryOn({id:d.id,owner:data.stats.owner});
        host.append(button);
      }
      for(const b of panel.querySelectorAll('[data-ga-id]'))b.setAttribute('aria-pressed',String(b.dataset.gaId===selected));
    }
    function list(){
      const matches=catalog.filter(d=>{
        if(group!=='all'&&group!==String(d.group)&&!(group==='secret'&&d.hint))return false;
        if(state==='near')return !won(d)&&!hidden(d);
        if(state==='todo')return !won(d);
        if(state==='won'||state==='recent')return won(d);
        return true;
      });
      if(state==='recent')matches.sort((a,b)=>data.unlocked[b.id]-data.unlocked[a.id]);
      if(state==='near')matches.sort((a,b)=>value(b)/b.target-value(a)/a.target);
      const length=size(),pages=Math.ceil(matches.length/length);
      page=Math.max(0,Math.min(pages-1,page));
      const slice=matches.slice(page*length,(page+1)*length);
      const grid=panel.querySelector('.ga-grid');
      grid.hidden=!slice.length;
      grid.innerHTML=slice.map((d,i)=>{
        const ok=won(d),pct=ok?100:hidden(d)?0:value(d)*100/d.target;
        return `<button type="button" data-ga-id="${d.id}" class="${ok?'ga-won':''}" aria-label="${label(d)}　${ok?'獲得済み':hidden(d)?'ヒントを表示':value(d)+' / '+d.target}">
          ${badge(d,ok,i)}<span>${label(d)}</span>${ok?'<b aria-hidden="true">✓</b>':''}<i style="width:${pct}%"></i></button>`;
      }).join('');
      grid.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>detail(slice[i]));
      panel.querySelector('.ga-page').textContent=pages?(page+1)+' / '+pages+'　·　'+matches.length+'件':'0 件';
      panel.querySelector('.ga-prev').disabled=page===0;
      panel.querySelector('.ga-next').disabled=page+1>=pages;
      detail(slice.find(d=>d.id===selected)||slice[0]);
    }
    function reset(){selected='';page=0;list();}
    function draw(){
      try{
        const fresh=update();
        if(!fresh){panel.textContent='アカウント確認中…';return;}
        if(data&&fresh.stats.owner!==data.stats.owner){group=state='all';selected='';page=0;}
        data=fresh;
        if(pendingOwner===data.stats.owner)unseen=[];
        const total=catalog.filter(won).length;
        panel.innerHTML=`<div class="ga-head"><strong style="--pct:${100*total/catalog.length}%">実績 <em>${total}</em><small> / ${catalog.length}</small></strong>
          <div class="ga-filters"><select aria-label="実績の分類" class="ga-group"><option value="all">全カテゴリ</option>
          ${groups.map((g,i)=>'<option value="'+i+'">'+g+'</option>').join('')}<option value="secret">隠し実績</option></select>
          <select aria-label="獲得状況" class="ga-state"><option value="all">すべて</option><option value="recent">新着順</option><option value="near">達成間近</option><option value="won">獲得済み</option><option value="todo">未獲得</option></select></div></div>
          <div class="ga-detail" aria-live="polite"></div><div class="ga-grid"></div>
          <div class="ga-nav"><button type="button" class="ga-prev" aria-label="前のページ">‹</button><span class="ga-page" aria-live="polite"></span><button type="button" class="ga-next" aria-label="次のページ">›</button></div>
          <div class="ga-note">${data.warning?'一部の記録を保存・確認できません。元の記録は保持しています。':'このブラウザに保存 · 星図と更新後の採点から集計'}</div>`;
        const g=panel.querySelector('.ga-group'),f=panel.querySelector('.ga-state');
        g.value=group;f.value=state;
        g.onchange=()=>{group=g.value;reset();};
        f.onchange=()=>{state=f.value;reset();};
        panel.querySelector('.ga-prev').onclick=()=>{page--;list();};
        panel.querySelector('.ga-next').onclick=()=>{page++;list();};
        list();
      }catch{panel.textContent='実績を読み込めません。元の記録は保持しています。';}
    }
    let per=size();
    const resize=()=>{if(size()!==per&&panel.querySelector('.ga-grid')){page=Math.floor(page*per/size());per=size();list();}};
    const sync=e=>{if(!e.key||e.key.startsWith('manakuru.game.'))draw();};
    draw();
    root.addEventListener('manakuru-stars-changed',draw);
    root.addEventListener('storage',sync);
    root.addEventListener('resize',resize);
    return ()=>{
      root.removeEventListener('manakuru-stars-changed',draw);
      root.removeEventListener('storage',sync);
      root.removeEventListener('resize',resize);
    };
  }
  root.ManakuruAchievements=Object.freeze({render,record,earned,badge,finish,pending:owner=>readLedger(localStorage.getItem(ledger+owner)).pending});
})(typeof window==='undefined'?null:window);
