/* v177 | ミッション。日付を日本時間の日番号で扱い、採点の保存先は利用者ごとに分ける。 */
(function(root){
  'use strict';
  const DAY=86400000,offset=9*3600000,key='manakuru.game.missions.v1.';
  const dateOf=t=>Math.floor((t+offset)/DAY);
  const monday=d=>d-(d+3)%7;
  const fmt=d=>{const t=new Date(d*DAY);return (t.getUTCMonth()+1)+'/'+t.getUTCDate();};
  const labels={
    answers:n=>n+'回 自己採点する',unique:n=>'異なる'+n+'問に答える',correct:n=>'○を'+n+'回つける',
    due:n=>'復習予定の'+n+'問に挑戦',retry:n=>'前日までの×・△を'+n+'問解き直す',
    single:n=>'一問一答で'+n+'問解く',multi:n=>'まとめて勉強で'+n+'問解く',mock:n=>'模擬テストで'+n+'問採点する',
    solid:n=>'異なる'+n+'問で○をつける',days:n=>'合計'+n+'日学習する',run:n=>n+'問連続で○をつける',
    books:n=>n+'冊の問題集で学習する'
  };
  const listKeys=['unique','due','retry','solid','books'];
  const counters=['answers','correct','single','multi','mock','days','run','chain'];
  const validId=id=>typeof id==='string'&&/^[a-z0-9]+(-[a-z0-9]+){2}$/.test(id);
  const num=n=>Number.isSafeInteger(n)&&n>=0;
  const series=(x,valid)=>Array.isArray(x)&&x.every(valid)&&new Set(x).size===x.length;
  const check=ok=>{if(!ok)throw Error('Invalid mission record');};
  function decode(raw){
    if(raw===null)return null;
    const s=JSON.parse(raw);
    check(s?.version===1&&num(s.changes)&&s.changes<=2);
    for(const k of ['active','dayWins','weekWins'])check(series(s[k],num)&&s[k].every((d,i)=>d<1e7&&(!i||d>s[k][i-1])));
    for(const p of [s.day,s.week]){
      check(p&&num(p.start)&&p.start<1e7&&Array.isArray(p.goals)&&p.goals.length===5);
      check(p.goals.every(g=>Array.isArray(g)&&g.length===2&&Object.hasOwn(labels,g[0])&&num(g[1])&&g[1]>0));
      check(new Set(p.goals.map(g=>g[0])).size===5);
      check(counters.every(k=>num(p[k]))&&listKeys.every(k=>series(p[k],validId))&&series(p.retryPool,validId));
      check(num(p.capacity)&&p.capacity>0&&num(p.bookCount));
    }
    check(monday(s.day.start)===s.week.start&&s.day.start>=(s.active.at(-1)??0));
    const days=new Set(s.active);
    check(s.dayWins.every(d=>days.has(d))&&s.weekWins.every(d=>monday(d)===d&&d<=s.week.start));
    return s;
  }
  const score=(p,k)=>listKeys.includes(k)?p[k].length:p[k];
  const complete=(p,[k,n])=>score(p,k)>=n;
  const total=p=>p.goals.filter(g=>complete(p,g)).length;
  function period(d,ctx,weekly){
    const left=7-(d-monday(d)),scale=weekly?Math.min(4,left+1):1;
    const capacity=Math.max(1,ctx.size),bookCount=ctx.books;
    const small=capacity<=3, returning=ctx.returning===true;
    const target=small?capacity:returning?1:3;
    const goals=weekly?
      [['days',Math.min(3,left)],['answers',Math.min(5*scale,Math.max(3,capacity*scale))],['unique',Math.min(capacity,3*scale)]]:
      [['answers',small?capacity:returning?1:5],['unique',target]];
    if(!weekly)goals.push(['correct',target]);
    if(ctx.due)goals.push(['due',Math.min(weekly?5:2,ctx.due)]);
    if(goals.length<5&&ctx.retry.length)goals.push(['retry',Math.min(weekly?3:1,ctx.retry.length)]);
    if(goals.length<5&&bookCount>=2)goals.push(['books',2]);
    if(goals.length<5&&!goals.some(g=>g[0]==='correct'))goals.push(['correct',weekly?Math.min(3*scale,Math.max(1,capacity*scale)):target]);
    if(goals.length<5)goals.push(['single',weekly?Math.min(5,capacity*scale):Math.min(2,target)]);
    if(goals.length<5)goals.push(['solid',Math.min(capacity,2)]);
    const p={start:weekly?monday(d):d,goals,capacity,bookCount,retryPool:goals.some(g=>g[0]==='retry')?ctx.retry:[]};
    for(const k of counters)p[k]=0;
    for(const k of listKeys)p[k]=[];
    return p;
  }
  function prepare(existing,d,source){
    const s=existing||{version:1,dayWins:[],weekWins:[],active:[]};
    if(s.day?.start===d)return s;
    if(s.day&&s.day.start>d)throw Error('clock');
    const context={...source(),returning:s.active.length>0&&d-s.active.at(-1)>=7};
    s.day=period(d,context,false);
    if(s.week?.start!==monday(d))s.week=period(d,context,true);
    s.changes=0;
    return s;
  }
  function add(ids,x,max){
    if(validId(x)&&ids.length<max&&!ids.includes(x))ids.push(x);
  }
  function apply(s,events){
    const d=s.day.start;
    for(const e of events){
      if(!validId(e.id)||!['single','mock','multi'].includes(e.mode)||![true,false,'unsure'].includes(e.result))continue;
      if(s.active.at(-1)!==d){s.active.push(d);s.week.days++;s.day.days=1;}
      for(const p of [s.day,s.week]){
        p.answers++;p[e.mode]++;
        add(p.unique,e.id,12);add(p.books,e.book,2);
        if(e.due===true&&e.reviewDisabled!==true)add(p.due,e.id,5);
        if(p.retryPool.includes(e.id))add(p.retry,e.id,3);
        if(e.result===true){
          p.correct++;
          add(p.solid,e.id,12);
          p.run=Math.max(p.run,++p.chain);
        }else p.chain=0;
      }
    }
    const awards=[];
    for(const [k,need] of [['day',3],['week',5]]){
      const wins=s[k+'Wins'],p=s[k];
      if(total(p)>=need&&!wins.includes(p.start)){wins.push(p.start);awards.push(k);}
    }
    return awards;
  }
  function offers(s,k,index){
    const p=s[k];
    if(!['day','week'].includes(k)||s.changes>=2||!p.goals[index]||complete(p,p.goals[index]))return [];
    const n=k==='day'?2:5;
    const options=[['single',p.single+n],['solid',Math.min(Math.max(n,p.solid.length+1),p.capacity,12)],
      ['run',Math.min(3,Math.max(n,p.run+1))],['mock',p.mock+Math.min(n,p.capacity)],['answers',p.answers+n]];
    options.push(['multi',p.multi+Math.min(n,p.capacity)]);
    if(p.bookCount>=2)options.push(['books',2]);
    return options.filter(g=>!p.goals.some(o=>o[0]===g[0])&&!complete(p,g));
  }
  function change(s,k,index,kind){
    const goal=offers(s,k,index).find(g=>g[0]===kind);
    if(!goal)return false;
    s[k].goals[index]=goal;
    s.changes++;
    return true;
  }
  function habit(active){
    let best=0,run=0;
    active.forEach((d,i)=>{run=d===active[i-1]+1?run+1:1;best=Math.max(best,run);});
    return {best,days:active.length};
  }
  // The active deck inventory is sampled once per new day. No question text is stored.
  function inventory(decks,lookup,hash,pending,events,now,limit){
    const ids=new Set(),due=new Set(),retry=new Set();
    let books=0;
    const dayText=new Date(dateOf(now)*DAY).toISOString().slice(0,10);
    function include(id,ready){
      ids.add(id);
      if(ready)due.add(id);
      if(pending[id]?.[0]<dayText)retry.add(id);
    }
    for(const deck of decks){
      if(!deck?.id||deck.archived||!deck.words)continue;
      const items=deck.spacedReviewEnabled===false?{}:lookup(deck.id);
      let n=0;
      for(const row of deck.words.split(/\r?\n/)){
        const tab=row.indexOf('\t');if(tab<1)continue;
        const pair=[row.slice(0,tab).trim(),row.slice(tab+1).trim()];
        if(!pair[0]||!pair[1])continue;
        const at=items[pair.join('\0')]?.nextReviewAt;
        include(hash(pair),at>0&&at<=now);
        if(++n>=limit)break;
      }
      if(n)books++;
    }
    for(const e of events)if(validId(e.id))include(e.id,e.due===true&&e.reviewDisabled!==true);
    return {size:ids.size,books,due:due.size,retry:[...retry]};
  }
  if(typeof module!=='undefined')module.exports={dateOf,monday,decode,prepare,apply,offers,change,habit,inventory,total,score,labels};
  if(!root?.document)return;
  function context(owner,events,now){
    const decks=typeof deckLibrary==='undefined'?[]:deckLibrary;
    const lookup=id=>{
      try{return JSON.parse(localStorage.getItem(getSpacedStorageKey(id)))?.items||{};}catch{return {};}
    };
    let pending={};
    try{pending=root.ManakuruAchievements.pending(owner);}catch{}
    return inventory(decks,lookup,root.ManakuruStars.pairId,pending,events,now,typeof MAX==='number'?MAX:Infinity);
  }
  const faults=new Set();
  let recent=null;
  const read=owner=>decode(localStorage.getItem(key+owner));
  function save(owner,s){localStorage.setItem(key+owner,JSON.stringify(s));}
  function record(owner,batch){
    try{
      let s=read(owner);
      const awards=[];
      for(const {events,now} of batch){
        if(!events.length)continue;
        s=prepare(s,dateOf(now),()=>context(owner,events,now));
        awards.push(...apply(s,events));
      }
      if(!s)return;
      save(owner,s);
      if(awards.length){
        if(recent?.owner!==owner)recent={owner,awards:[]};
        recent.awards.push(...awards);
      }
    }catch{faults.add(owner);}
  }
  function finish(id){
    const box=document.getElementById(id);
    if(!recent||recent.owner!==root.ManakuruStars.owner()||!box||box.hidden)return;
    const button=document.createElement('button');
    button.type='button';button.dataset.missionAward='';
    button.textContent='✦　星空切手を'+recent.awards.length+'枚獲得　›';
    box.append(button);recent=null;
  }
  root.addEventListener('manakuru-auth-state-changed',()=>{
    recent=null;
    document.querySelectorAll('[data-mission-award]').forEach(el=>el.remove());
  });

  // Original miniature night landscapes. Ink, sky and reflection share a palette per stamp.
  const editions=[
    ['岬の灯台','#122361','#4e9cc1','#ffb972'],
    ['雲上飛行','#352175','#e47796','#ffdc8f'],
    ['月の帆船','#092b59','#218a9a','#ffe59a'],
    ['白銀の頂','#212759','#628cd9','#b8ecff'],
    ['土星の丘','#2d1352','#9a5dca','#ffc496'],
    ['夜行列車','#152755','#347483','#f0d899'],
    ['流星の森','#102760','#1f7c85','#88ffca'],
    ['夜明けの塔','#532451','#e86b67','#ffce83'],
    ['天球儀','#1b164c','#6657bc','#ffce77'],
    ['白鳥の湖','#042449','#308cb9','#cdeafe'],
    ['天空の城','#362457','#865494','#ffcf94'],
    ['太陽の門','#431537','#c54655','#ffcc55']
  ];
  const scenes=[
    '<path d="M91 55L15 26V45L91 59" fill="#fff5b6" opacity=".45"/><path d="M57 115L70 103L79 99H116L139 114V140H57Z"/><path d="M78 101L85 63H101L108 101Z" fill="#ffe7be"/><path d="M81 84L104 77L106 87L80 94Z" fill="#ed6957"/><path d="M81 65H105M85 52H101V63H85Z" stroke="#0a1b39" stroke-width="3" fill="#ffe262"/><path d="M79 52L93 42L107 52Z"/>',
    '<path d="M72 99L63 75M86 99L95 75" stroke="#291f42" stroke-width="2"/><path d="M71 97H87L84 107H74Z"/><path d="M68 86C59 74 46 64 46 48A33 31 0 0 1 112 48C112 64 98 75 90 86Z" fill="#f8584f"/><path d="M80 17Q42 30 72 86H77Q64 33 80 17Q94 38 82 86H87Q116 29 80 17" fill="#ffdb92"/>',
    '<path d="M40 97H114L101 109H56Z"/><path d="M77 95V38L42 93Z" fill="#fff1c1"/><path d="M81 47V92H111Z" fill="#f49967"/><path d="M77 36L97 40L77 45Z" fill="#f3554b"/>',
    '<path d="M8 114L42 69L51 76L87 29L145 109V128H8Z" fill="#354b78"/><path d="M52 76L87 29L120 74L95 61L101 79L84 57L70 74L74 60Z" fill="#fff7d9"/><path d="M87 29L120 74L95 61L101 79L85 57Z" fill="#b3d2f8"/>',
    '<g transform="rotate(-27 78 62)"><circle cx="78" cy="62" r="32" fill="#ffc180"/><path d="M47 54Q76 63 109 53M49 74Q81 84 106 75" stroke="#e68672" stroke-width="5" fill="none"/><path d="M46 54C-20 61 18 82 112 73C151 69 154 55 110 54Q164 65 78 66Q4 64 46 54" fill="#fff0bd"/></g>',
    '<path d="M6 88H155V99H6Z"/><path d="M23 130V97M54 130V97M85 130V97M116 130V97" stroke="#0b1838" stroke-width="7"/><path d="M19 85V67H111Q124 67 138 85Z" fill="#ffb752"/><path d="M24 76H115" stroke="#142446" stroke-width="8" stroke-dasharray="11 4"/>',
    '<path d="M124 20L35 84L127 22M134 40L72 83L134 42" fill="#ffffda"/><path d="M35 70L38 81L49 84L38 87L35 98L32 87L21 84L32 81Z" fill="white"/>',
    '<path d="M72 29H83L88 99H67Z"/><path d="M61 52H94V60H61ZM68 36L77 15L86 36Z"/><path d="M62 56H93" stroke="#ffce6e" stroke-width="4" stroke-dasharray="3 2"/><path d="M30 109H51V87L62 76L72 87V117Z"/>',
    '<g fill="none" stroke="#ffe39b"><circle cx="80" cy="67" r="39" stroke-width="3"/><ellipse transform="rotate(-30 80 67)" cx="80" cy="67" rx="58" ry="12" stroke-width="4"/><ellipse transform="rotate(-30 80 67)" cx="80" cy="67" rx="16" ry="39" stroke-width="2"/><path d="M54 19L106 116M49 118H111" stroke-width="4"/></g><circle cx="80" cy="67" r="8" fill="#ffdc69"/>',
    '<path d="M38 71C72 103 69 68 91 94C105 76 78 42 107 47Q115 49 116 57L106 54C88 51 122 102 90 109Q58 119 38 71" fill="#fffbdf"/><path d="M84 100Q54 98 54 73L75 85Z" fill="#abc6f5"/>',
    '<path d="M27 103H138L125 116L79 135L38 113ZM43 103V64L54 44L65 64V78H71V40L81 19L91 40V71H97V56L107 38L117 56V103Z"/><path d="M54 69V82M81 45V60M107 61V75" stroke="#ffee91" stroke-width="5"/>',
    '<circle cx="80" cy="68" r="31" fill="#ffed83"/><circle cx="80" cy="68" r="40" fill="none" stroke="#fff6ae" stroke-width="5" stroke-dasharray="2 5"/><path d="M26 115V41H41V115ZM119 115V41H134V115ZM17 31H144V41H17Z"/><path d="M38 113H122L142 135H18Z"/>'
  ];
  function stamp(i,uid){
    const [name,a,b,c]=editions[i],sky='msky'+uid;
    const stars=Array.from({length:28},(_,j)=>'<circle cx="'+(15+(j*71+i*17)%128)+'" cy="'+(14+(j*j*11+i*7)%62)+'" r="'+(j%4?0.8:1.6)+'"/>').join('');
    const pine=[1,3,6].includes(i);
    const trees=pine?Array.from({length:12},(_,j)=>'<path transform="translate('+(18+11*j)+' 128) scale('+(0.6+j%4*.2)+')" d="M0-35L-7-17H-4L-11-3H11L4-17H7Z"/>').join(''):'';
    return `<svg class="gm-stamp" viewBox="0 0 160 180" role="img" aria-label="${name}">
      <defs><linearGradient id="${sky}" x2="0" y2="1"><stop stop-color="${a}"/><stop offset=".66" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient><clipPath id="${sky}cut"><path d="M11 11H149V135H11Z"/></clipPath></defs>
      <rect x="4" y="4" width="152" height="172" fill="#fff0ca" stroke="#fff0ca" stroke-width="7" stroke-dasharray="6 4"/>
      <g clip-path="url(#${sky}cut)" fill="#0c1c3e">
      <rect x="10" y="10" width="140" height="126" fill="url(#${sky})"/><g fill="#fffae3">${stars}</g>
      ${[0,2,3,5,7,9,10].includes(i)?'<circle cx="'+(i%2?112:41)+'" cy="41" r="17" fill="#fff1be"/>':''}
      <path d="M6 91L33 82L73 99L126 76L159 91V140H6Z" opacity=".39"/>
      <path d="M8 103H152V140H8Z" opacity=".36"/>
      <path d="M22 111H55M49 116H83M92 110H138M29 122H67M71 128H113" stroke="#fff0c0" opacity=".5" stroke-width="1.5"/>
      ${scenes[i]}${trees}<path d="M5 112Q44 137 88 129T158 112V140H5Z"/>
      </g>
      <text x="80" y="153" text-anchor="middle" font-size="13" font-family="serif" font-weight="bold" fill="#182846">${name}</text>
      <text x="80" y="166" text-anchor="middle" font-size="7" letter-spacing="2" fill="#97622a">YELLOW · ${String(i+1).padStart(2,'0')}</text>
    </svg>`;
  }
  const edition=(k,n)=>k==='day'?n%8:8+n%4;
  const acquired=(s,i)=>Math.ceil(Math.max(0,i<8?s.dayWins.length-i:s.weekWins.length-(i-8))/(i<8?8:4));
  const icons={
    answers:'M6 5H3V22H21V5H18M8 3H16V7H8ZM7 14L11 18L17 11',
    unique:'M2 5Q7 3 12 7Q17 3 22 5V20Q17 18 12 22Q7 18 2 20ZM12 7V21',
    correct:'M21 12A9 9 0 1 1 12 3M8 11L12 15L22 4',
    due:'M4 8A9 9 0 1 1 3 16M3 3V9H9M12 7V12L16 14',
    retry:'M3 8H15A6 6 0 0 1 15 20H8M8 3L3 8L8 13',
    single:'M13 2L4 14H11L10 22L20 9H13Z',multi:'M2 7L12 2L22 7L12 12ZM2 12L12 17L22 12M2 17L12 22L22 17',
    mock:'M4 20L6 14L17 3L21 7L10 18ZM14 6L18 10M13 21H22',
    solid:'M12 2L22 8L18 21H6L2 8ZM2 8H22M12 2L7 8L12 21L17 8Z',
    days:'M3 6H21V21H3ZM7 3V9M17 3V9M3 11H21M9 16L11 18L16 13',
    run:'M2 18L10 10L14 14L22 5M15 5H22V12',books:'M3 4H8V21H3ZM9 4H13V21H9ZM14 6L18 5L22 20L18 21Z'
  };
  const icon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[k]}"/></svg>`;
  const button=(id,label,extra='')=>`<button type="button" data-gm="${id}" ${extra}>${label}</button>`;
  function render(parent,options={}){
    const host=document.createElement('section');
    parent.append(host);host.className='gm-panel';
    let owner,tab=options.album?'album':'day',selected=null,swap=null,viewDay,timer;
    const commit=(s,raw)=>{
      if(root.ManakuruStars.owner()!==owner||localStorage.getItem(key+owner)!==raw)throw Error('changed');
      save(owner,s);
    };
    function show(message=''){
      clearTimeout(timer);
      timer=setTimeout(()=>show(),DAY-(Date.now()+offset)%DAY+100);
      try{
        const current=root.ManakuruStars.owner();
        if(current!==owner){
          if(owner)tab='day';
          owner=current;swap=selected=null;
        }
        if(!owner){host.onclick=null;host.textContent='利用者を確認中です。確認できない場合はページを開き直してください。';return;}
        const now=Date.now(),d=dateOf(now);
        if(d!==viewDay){swap=null;viewDay=d;}
        const raw=localStorage.getItem(key+owner),stored=decode(raw),needs=stored?.day.start!==d;
        const s=prepare(stored,d,()=>context(owner,[],now));
        if(needs)commit(s,raw);
        const token=needs?JSON.stringify(s):raw;
        const stampCount=s.dayWins.length+s.weekWins.length;
        if(recent?.owner===owner){
          if(tab==='album')selected=edition(recent.awards.at(-1),s[recent.awards.at(-1)+'Wins'].length-1);
          recent=null;
        }
        const tabs=['day','week','album'].map((k,i)=>button(k,['デイリー','ウィークリー','切手帳'][i],`aria-pressed="${tab===k}"`)).join('');
        const notes=habit(s.active);
        const footer=message||('今週 '+s.week.days+'日　·　最長連続 '+notes.best+'日　·　累計 '+notes.days+'日');
        const page=tab==='album'?album(s,stampCount):board(s,d);
        host.innerHTML=`<div class="gm-tabs" role="group" aria-label="ミッション">${tabs}</div><div class="gm-body">${page}</div>
          <div class="gm-info" role="status">${faults.has(owner)?'一部の採点を保存できませんでした。空き容量を確認してください。':footer}</div>`;
        host.onclick=e=>{
          const b=e.target.closest('[data-gm]');
          if(!b||b.disabled)return;
          const action=b.dataset.gm;
          if(['day','week','album'].includes(action)){tab=action;swap=null;}
          else if(action.startsWith('stamp'))selected=Number(action.slice(5));
          else if(action.startsWith('edit'))swap=Number(action.slice(4));
          else if(action==='cancel')swap=null;
          else if(action.startsWith('choose')){
            try{
              if(d!==dateOf(Date.now())||!change(s,tab,swap,action.slice(6)))throw Error('changed');
              commit(s,token);
              swap=null;show('目標を変更しました。今日はあと'+(2-s.changes)+'回変更できます。');
            }catch{swap=null;show('変更できませんでした。最新の記録を確認してください。');}
            return;
          }
          show();
          if(e.detail===0)(host.querySelector('[data-gm="'+action+'"]')||host.querySelector('[data-gm="cancel"]')||host.querySelector('[aria-pressed=true]'))?.focus({preventScroll:true});
        };
      }catch(e){
        host.onclick=null;
        host.textContent=e.message==='clock'?'端末の日付を確認してください。保存済みの記録は保持しています。':'ミッションを読み書きできません。保存設定や空き容量を確認してください。元の記録は保持しています。';
        host.insertAdjacentHTML('beforeend',button('again','再試行'));
        host.querySelector('button').onclick=()=>show();
      }
    }
    function album(s,n){
      const all=editions.map((_,i)=>acquired(s,i)),kinds=all.filter(Boolean).length;
      if(selected===null||!all[selected])selected=Math.max(0,all.findIndex(Boolean));
      return `<div class="gm-hero gm-album">${all[selected]?stamp(selected,'big'):'<div class="gm-unknown">✦</div>'}
        <div><small>星空切手　${kinds} / 12 種</small><strong>${all[selected]?editions[selected][0]:'最初の一枚へ'}</strong>
        <span>${all[selected]?(selected<8?'デイリー':'ウィークリー')+'　'+all[selected]+'枚':'今日の目標を3件達成しよう'}</span>
        <p>合計 ${n} 枚</p></div></div>
        <div class="gm-collection">${all.map((count,i)=>button('stamp'+i,count?stamp(i,'s'+i):'<span>✦</span><small>'+(i<8?'日':'週')+' '+(i<8?i+1:i-7)+'</small>',count?`aria-label="${editions[i][0]} ${count}枚" aria-pressed="${i===selected}"`:'disabled')).join('')}</div>`;
    }
    function board(s,d){
      const daily=tab==='day',p=s[tab],wins=s[tab+'Wins'],need=daily?3:5,done=total(p),won=wins.includes(p.start);
      const art=edition(tab,wins.length-Number(won));
      const range=daily?fmt(d)+'　今日の目標':fmt(p.start)+' 〜 '+fmt(p.start+6);
      const hero=`<div class="gm-hero ${won?'gm-won':''}">${stamp(art,'reward')}
        <div><small>${range}</small><strong>${won?'切手を獲得！':'あと'+(need-done)+'件で獲得'}</strong>
        <div class="gm-meter" aria-label="5件中${done}件達成">${[1,2,3,4,5].map(i=>'<i class="'+(i<=done?'on':'')+(i===need?' goal':'')+'"></i>').join('')}</div>
        <span>${done} / 5 達成　·　${daily?'好きな3件':'全5件'}で一枚</span>
        <p>${daily?'毎日 0時':'月曜 0時'} 更新（日本時間）</p></div></div>`;
      if(swap!==null&&complete(p,p.goals[swap]))swap=null;
      if(swap!==null){
        const alt=offers(s,tab,swap),[k,n]=p.goals[swap];
        return hero+`<div class="gm-list gm-choices"><div class="gm-sub">「${labels[k](n)}」を変更</div>
          <small>選ぶと確定します。変更は今日あと${2-s.changes}回</small>
          ${alt.slice(0,3).map(([id,num])=>button('choose'+id,icon(id)+labels[id](num)+'<small>現在 '+score(p,id)+' / '+num+'</small><span>›</span>')).join('')}
          ${button('cancel','キャンセル')}</div>`;
      }
      return hero+`<div class="gm-list"><div class="gm-sub">ミッション <small>変更　残り${2-s.changes}回 / 日</small></div>
        ${p.goals.map(([k,n],i)=>{
          const value=Math.min(n,score(p,k)),ok=value===n;
          return `<div class="gm-row ${ok?'gm-ok':''}">${icon(k)}<div><div class="gm-label"><b>${labels[k](n)}</b><span>${value} / ${n}</span></div>
            <div class="gm-track"><i style="width:${100*value/n}%"></i></div></div>
            ${ok?'<span class="gm-check">✓ 達成</span>':button('edit'+i,'変更',`aria-label="${labels[k](n)}を変更" ${offers(s,tab,i).length?'':'disabled'}`)}</div>`;
        }).join('')}</div>`;
    }
    const refresh=()=>show(),sync=e=>{if(!e.key||e.key===key+owner){swap=null;show();}};
    root.addEventListener('manakuru-stars-changed',refresh);
    root.addEventListener('storage',sync);
    document.addEventListener('visibilitychange',refresh);
    show();
    return ()=>{clearTimeout(timer);root.removeEventListener('manakuru-stars-changed',refresh);root.removeEventListener('storage',sync);document.removeEventListener('visibilitychange',refresh);};
  }
  root.ManakuruMissions=Object.freeze({record,finish,render,dayWins:owner=>read(owner)?.dayWins||[]});
})(typeof window==='undefined'?null:window);
