/* v233: local pass history, authenticated seasonal rewards and shared sky. */
(function(root){
 'use strict';
 const offset=9*3600000;
 function seasonAt(now=Date.now()){
  if(!Number.isFinite(now))throw new TypeError('Invalid date');
  const d=new Date(now+offset); if(!Number.isFinite(d.getTime()))throw new RangeError('Invalid date');
  const y=d.getUTCFullYear(),m=d.getUTCMonth();
  const boundary=(month)=>{const t=new Date(0);t.setUTCFullYear(y,month,1);t.setUTCHours(0,0,0,0);return t.getTime()-offset;};
  const modern=y>=2027, first=modern?m-m%2:m;
  return {id:modern?`season-${y}-${String(first+1).padStart(2,'0')}-bimonthly`:`${y}-${String(m+1).padStart(2,'0')}`,year:y,month:first+1,endMonth:first+(modern?2:1),start:boundary(first),end:boundary(first+(modern?2:1)),modern};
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
 const themes=['星降る冬の旅','春風と星の芽吹き','星森の探検','銀河を渡る夏','黄昏の星祭り','光を紡ぐ天文台'];
 const specials={5:'季節限定スタンプ',10:'天文台の装飾',15:'限定称号',20:'星の装飾',25:'天文台の背景',30:'記念アイテム'};
 function reward(tier){if(!Number.isInteger(tier)||tier<1||tier>30)throw RangeError('Invalid tier');return specials[tier]?{kind:'item',label:specials[tier]}:{kind:'mc',label:'20 MC',amount:20};}
 // Read-only collection catalog. Local progress is never proof of ownership.
 const itemNames=[['雪星の挨拶','氷晶のランプ','冬空の旅人','雪の星飾り','冬の天文台','冬星の記念章'],['花星の挨拶','花灯り','春空の旅人','花びらの星','春の天文台','春星の記念章'],['森星の挨拶','若葉のランプ','星森の旅人','若葉の星','星森の天文台','森星の記念章'],['夏星の挨拶','銀河のランプ','銀河の旅人','流星の飾り','夏の天文台','夏星の記念章'],['秋星の挨拶','黄昏のランプ','星祭りの旅人','紅葉の星','秋の天文台','秋星の記念章'],['光星の挨拶','光のランプ','光を紡ぐ旅人','光の星飾り','光の天文台','光星の記念章']];
 function collection(season,now=Date.now()){
  if(!season.modern)return [];
  const index=(season.month-1)/2;
  const date=new Date(season.start+offset);date.setUTCFullYear(date.getUTCFullYear()+1);
  const eligible=date.getTime()-offset;
  return [5,10,15,20,25,30].map((tier,i)=>({id:`${season.id}-tier-${tier}`,tier,name:itemNames[index][i],kind:specials[tier],revivalFrom:eligible,status:now<season.start?'future':now<season.end?'season':now<eligible?'archived':'revival-candidate'}));
 }
 function collectionSeasons(now=Date.now()){
  const current=seasonAt(now);if(!current.modern)return [seasonAt(Date.parse('2027-01-01T00:00:00+09:00'))];
  const out=[current];let cursor=current.start-1;
  for(let i=0;i<6;i++){const previous=seasonAt(cursor);if(!previous.modern)break;out.push(previous);cursor=previous.start-1;}return out;
 }
 const faults=new Set();
 function wins(owner){try{return root.ManakuruMissions?.dayWins(owner)||[];}catch{return [];}}
 function record(owner,batch){if(!owner)return;try{const k=prefix+owner;const s=apply(decode(localStorage.getItem(k)),batch,wins(owner));localStorage.setItem(k,JSON.stringify(s));faults.delete(owner);}catch{faults.add(owner);}}
 const launch=Date.parse('2027-01-01T00:00:00+09:00');
 const names=['雪渡りの白鳥','花咲く冠','こぐまの散歩道','銀河の帆船','宵のランタン','天文台の鍵'];
 const shapes=[
  [[85,178],[172,111],[228,130],[290,90],[348,52],[388,74],[453,38]],
  [[72,80],[136,153],[201,61],[265,138],[330,52],[389,125],[444,60]],
  [[75,140],[143,95],[201,110],[242,169],[312,99],[394,110],[423,58]],
  [[75,144],[154,188],[337,181],[412,119],[261,130],[255,34],[122,131]],
  [[206,66],[274,32],[332,68],[376,142],[260,192],[150,145],[206,90]],
  [[89,82],[142,44],[195,95],[142,141],[315,98],[363,151],[420,97]]
 ];
 const paths=[[0,1,2,3,4,5,4,6,4,3,2,1,0],[0,1,2,3,4,5,6],[0,1,2,3,4,5,6],[0,1,2,3,4,5,6,0],[0,1,2,3,4,5,6,0],[0,1,2,3,0,2,4,5,4,6]];
 const atJST=d=>Date.parse(d+'T00:00:00+09:00');
 const index=s=>(s.month-1)/2;
 function available(r){
  if(!r||!Number.isSafeInteger(r.points)||r.points<0||r.points>1200||!Array.isArray(r.claimed)||!r.claimed.every(t=>Number.isInteger(t)&&t>=0&&t<=30))return [];
  const a=Array.from({length:Math.floor(r.points/40)},(_,i)=>i+1);
  if(r.badge)a.push(0);
  return a.filter(i=>!r.claimed.includes(i));
 }
 function picture(i,lit){
  const points=shapes[i],line=paths[i],colors=['#528eca','#bd80be','#41b29c','#5182e0','#df884f','#826cca'];
  const dust=Array.from({length:105},(_,n)=>`<circle cx="${(137*n+32)%521}" cy="${(n*n*29+9)%219}" r="${n%8===0?1.7:.8}" opacity="${.22+n%7*.11}"/>`).join('');
  const hills=Array.from({length:55},(_,n)=>{
    const x=n*10-5,y=239+21*Math.sin(x/108)-n%5*4;
    return `<path d="M${x} ${y}l-8 21h4l-8 15h24l-8-15h4Z"/>`;
  }).join('');
  return `<svg class="sp-art" viewBox="0 0 520 290" aria-hidden="true">
   <defs>
   <linearGradient id="sp-air" x2="0" y2="1"><stop stop-color="#071637"/><stop offset=".43" stop-color="#1a3870"/><stop offset=".76" stop-color="${colors[i]}"/><stop offset="1" stop-color="#ffd998"/></linearGradient>
   <radialGradient id="sp-glow"><stop stop-color="#fff8c8"/><stop offset=".16" stop-color="#ffdc66" stop-opacity=".8"/><stop offset="1" stop-color="#ffe179" stop-opacity="0"/></radialGradient>
   <linearGradient id="sp-veil" x2="0" y2="1"><stop stop-color="#a7fffa" stop-opacity="0"/><stop offset="1" stop-color="#9ffff6" stop-opacity=".32"/></linearGradient>
   </defs>
   <path fill="url(#sp-air)" d="M0 0H520V290H0Z"/>
   <path fill="url(#sp-veil)" d="M-20 0H540V64C390 226 290 27 190 126S60 139-20 190Z"/>
   <path fill="url(#sp-veil)" opacity=".65" d="M-20 0H540V37C345 168 315 36 220 103S80 152-20 155Z"/>
   <g fill="#fff">${dust}</g>
   <path fill="#ffefb4" d="M54 31a17 17 0 1 0 20 23A19 19 0 0 1 54 31"/>
   ${line.slice(1).map((b,j)=>`<path d="M${points[line[j]]} L${points[b]}" fill="none" stroke="${Math.max(line[j],b)<lit?'#ffe798':'#bed4f2'}" stroke-width="2" stroke-dasharray="${Math.max(line[j],b)<lit?'none':'5 6'}"/>`).join('')}
   ${points.map(([x,y],n)=>`<g transform="translate(${x} ${y})">${n<lit?'<circle class="sp-shine" r="32" fill="url(#sp-glow)"/><path fill="#fff9cb" d="M0-16L4-4 14 0 4 4 0 16-4 4-14 0-4-4Z"/>':'<circle r="7" fill="#162e54" stroke="#e1edff" stroke-width="2"/><circle r="2" fill="#c4e2ff"/>'}</g>`).join('')}
   <path fill="#344c7e" d="M0 178 48 206 105 182 204 236 258 198 308 216 354 182 412 215 520 158V290H0Z"/>
   <path fill="#d3e4ff" opacity=".82" d="M64 199 105 182 141 202 104 192 94 199 98 192ZM314 211 354 182 391 203 352 193 355 202 345 197Z"/>
   <path fill="#182c55" d="M0 210Q115 272 265 239T520 192V290H0Z"/>
   <g transform="translate(425 198)" fill="#0b1b39">
   <path d="M-26 30v-33a26 26 0 0 1 52 0v35ZM-32-3h64v6h-64Z"/><path d="M-5 0V-28H4V0Z" fill="#5478a0"/>
   <path d="M-4-16l-34-21-5 9 36 17Z"/><path fill="#ffe693" d="M-16 9h5v10h-5ZM-3 9h5v10h-5ZM10 9h5v10h-5Z"/></g>
   <g fill="#091932">${hills}<path d="M0 250Q165 307 367 247T520 228V290H0Z"/></g>
  </svg>`;
 }
 function render(host){
  const identity=()=>root.ManakuruStars?.owner()||'';
  let owner=identity(),tab=0,page=null,album='',data=null,busy=false,version=0,notice='',failed=false,closed=false,queued=false;
  const signed=()=>owner.startsWith('user:');
  const valid=r=>r&&Number.isSafeInteger(r.points)&&r.points>=0&&r.points<=1200&&Number.isSafeInteger(r.goal)&&r.goal>0&&
   [r.total,r.daily,r.mine].every(n=>Number.isSafeInteger(n)&&n>=0)&&Array.isArray(r.claimed)&&r.claimed.every(t=>Number.isInteger(t)&&t>=0&&t<=30)&&['joined','badge'].every(k=>typeof r[k]==='boolean');
  async function sync(action='status',period=null){
   if(closed||!signed())return;
   if(busy){if(action==='status')queued=true;return;}
   const uid=owner.slice(5),token=++version;
   busy=true;notice='';failed=false;show();
   try{
    const client=root.MANAKURU_GET_SUPABASE_CLIENT?.();
    const req=client.rpc('manakuru_season233',{p_owner:uid,p_action:action,p_season:period});
    const {data:r,error}=await (req.abortSignal&&root.AbortSignal?.timeout?req.abortSignal(root.AbortSignal.timeout(15000)):req);
    if(closed||version!==token||owner!==identity())return;
    if(error||r?.owner!==uid||!Number.isFinite(atJST(r.today))||!Array.isArray(r.owned)||
      (atJST(r.today)>=launch&&(!valid(r.current)||seasonAt(atJST(r.today)).start!==atJST(r.current.start)))||
      (r.previous&&(!valid(r.previous)||seasonAt(atJST(r.current.start)-1).start!==atJST(r.previous.start))))throw Error('season');
    data=r;
    if(action==='claim'){
     notice=r.mc||r.items?'受取完了　'+[r.mc&&('＋'+r.mc+' MC'),r.items&&('限定品・記念章 '+r.items+'点')].filter(Boolean).join(' ／ '):'新しく受け取れる報酬はありません。';
     root.ManakuruWallet?.refresh();
    }else if(action==='join')notice='参加しました。次の正解から星が集まります。';
    else if(action==='leave')notice='参加を休止しました。いつでも再開できます。';
   }catch{
    if(closed||token!==version)return;
    failed=true;data=null;
    notice=(action==='status'?'正式記録を確認できません。':'処理結果を確認できません。')+'「更新」で再確認してください。';
   }finally{
    if(!closed&&token===version){
     busy=false;show();
     if(queued){queued=false;sync();}
    }
   }
  }
  function show(){
   if(closed||owner!==identity())return;
   const expanded=host.querySelector('details[open] summary')?.textContent;
   const focused=host.contains(document.activeElement)?document.activeElement.dataset.focus:null;
   const now=data?atJST(data.today):Date.now(),s=seasonAt(now),theme=s.modern?s:seasonAt(launch);
   const cur=data?.current,prev=data?.previous,idx=index(theme),live=!!cur;
   const panel=document.createElement('section');panel.className='sp233';
   const el=(parent,tag,text='',cls='')=>{
    const n=document.createElement(tag);n.className=cls;n.textContent=text;parent.append(n);return n;
   };
   const btn=(parent,label,click,cls='',disabled=false)=>{
    const n=el(parent,'button',label,cls);n.type='button';n.onclick=click;n.disabled=disabled;n.dataset.focus=label;return n;
   };
   const row=(p,c='')=>el(p,'div','','sp-row '+c);
   const note=(p,t)=>el(p,'p',t,'sp-note');
   const meter=(p,n,max,label)=>{const m=el(p,'progress');m.max=max;m.value=n;m.setAttribute('aria-label',label);};
   const claim=(p,r,caption)=>{
    const count=available(r).length;
    if(count)btn(p,caption+'を受け取る（'+count+'件）',()=>sync('claim',r.start),'sp-main',busy);
   };
   const fold=(parent,title)=>{
    const details=el(parent,'details');el(details,'summary',title);details.open=expanded===title;return details;
   };
   panel.dataset.tab=tab;
   const nav=el(panel,'nav','','sp-tabs');nav.setAttribute('aria-label','シーズンメニュー');
   ['みんなの星空','マナパス','限定図鑑'].forEach((label,i)=>{
    const b=btn(nav,label,()=>{tab=i;show();host.closest('#mkGameHub')?.scrollTo(0,0);});b.setAttribute('aria-pressed',String(tab===i));
    if(i===1&&(available(cur).length||available(prev).length))el(b,'span',' ●','sp-dot');
   });
   const tools=row(panel,'sp-tools');
   el(tools,'small',(live?'同期済み':!s.modern?'開催予告':signed()?'正式記録の確認待ち':'ゲスト')+'　'+theme.year+'年 '+theme.month+'〜'+theme.endMonth+'月');
   if(signed())btn(tools,busy?'確認中…':'↻ 更新',()=>sync(),'sp-update',busy);
   const status=el(panel,'div',notice,failed?'sp-error':'sp-ok');status.setAttribute('role','status');
   if(!owner)note(panel,'アカウントを確認しています。');
   if(tab===0){
    const wrap=el(panel,'div','','sp-sky'),art=el(wrap,'div','','sp-scene');
    const total=cur?.total||0,goal=cur?.goal||0,lit=goal?Math.floor(total*7/goal):0;
    art.innerHTML=picture(idx,lit);
    el(art,'div',names[idx]+'　✦ '+lit+' / 7','sp-caption');
    const right=el(wrap,'div','','sp-aside');
    el(right,'small',themes[idx],'sp-eyebrow');
    el(right,'h3',live?(total>=goal?'星座が完成しました！':'みんなで星を灯そう'):!s.modern?'1月1日、観測開始':'みんなの正解が星になる');
    if(live){
     const line=row(right);el(line,'strong',total.toLocaleString()+' / '+goal.toLocaleString()+' 個');el(line,'span',Math.floor(100*total/goal)+'%');
     meter(right,total,goal,'みんなの達成度');
     if(total<goal)note(right,'次の星まで あと '+(Math.ceil((lit+1)*goal/7)-total)+' 個');else if(!cur.badge)note(right,'今からでも星を1個集めると協力記念章を受け取れます。');
     if(cur.joined||cur.mine)el(right,'div','自分の星　今日 '+cur.daily+' / 20　今季 '+cur.mine+' 個','sp-own');
     if(cur.badge){
      if(cur.claimed.includes(0))el(right,'strong','✦ 協力記念章を獲得しました','sp-eyebrow');
      else btn(right,'記念章と今季の報酬を受け取る',()=>sync('claim',cur.start),'sp-main',busy);
     }
    }
    const rules=cur?.joined?fold(right,'星の集め方と休止について'):right;
    note(rules,'参加中に同期した正解で星を1個獲得。同じ問題は1日1回、計20個まで。');
    note(rules,'名前・順位は非公開。休止後も星は残ります。');
    if(live)btn(right,cur.joined?'参加を休む':cur.mine?'参加を再開する':'星空に参加する',()=>sync(cur.joined?'leave':'join',cur.start),cur.joined?'sp-sub':'sp-main',busy);
    else if(!signed())note(right,'参加・報酬の受取にはログインが必要です。');
    else if(!s.modern)note(right,'開催後にここから参加できます。');
   }else if(tab===1){
    let local;
    try{if(owner)local=progress(decode(localStorage.getItem(prefix+owner)),s,wins(owner).filter(d=>d>=day(Date.parse('2026-12-28T00:00:00+09:00'))));}catch{}
    const points=cur?.points??local?.points,tier=Math.floor((points||0)/40);
    const head=row(panel,'sp-head');
    el(head,'strong',live?themes[idx]:s.modern?'この端末の試験記録':s.month+'月の旧マナパス');
    el(head,'span',points==null?'読み込み不可':'段階 '+tier+' / 30　'+points+' pt');
    meter(panel,points||0,1200,'マナパス進捗');
    if(points!=null)note(panel,tier<30?'次の段階まで '+(40-points%40)+' pt':'全30段階に到達しました。');
    const active=page??Math.min(4,Math.floor(tier/6)),grid=el(panel,'div','','sp-grid');
    for(let n=active*6+1;n<=active*6+6;n++){
     const got=cur?.claimed.includes(n),done=n<=tier;
     const card=el(grid,'div','','sp-tile'+(done?' sp-done':''));
     el(card,'small','段階 '+n);
     el(card,'b',s.modern?(n%5?'20 MC':'✦ '+collection(s)[n/5-1].name):'旧シーズン');
     el(card,'small',got?'✓ 受取済み':done?live?'受取可能':'到達':(40*n)+' pt');
    }
    const pager=row(panel,'sp-nav');
    btn(pager,'前へ',()=>{page=active-1;show();},'',active===0);
    el(pager,'span',(active+1)+' / 5');
    btn(pager,'次へ',()=>{page=active+1;show();},'',active===4);
    if(live){
     claim(panel,cur,'今季の報酬');
     if(available(prev).length)claim(panel,prev,'前季分（'+s.endMonth+'月末まで）');
     const rules=fold(panel,'ポイントの集め方・受取期限');
     note(rules,'星空に参加しなくても進みます。同期した回答と対象講座の初回修了で基本XP相当を1日80 ptまで加算。1日に5回答以上、そのうち異なる3問以上に正解で＋20 pt。');
     note(rules,'サーバーの受付日（日本時間）で集計します。今季分の受取期限は次のシーズン末です。');
     if(local)note(rules,'端末の試験記録 '+local.points+' pt は別集計です。');
    }else note(panel,!s.modern?'12月までの月間記録は報酬対象外です。1月からログインして正式記録を確認できます。':'端末内の記録は報酬対象外です。正式記録にはログインと同期が必要です。');
    if(faults.has(owner)||!local)note(panel,'端末の記録を保存または取得できませんでした。');
   }else{
    const list=collectionSeasons(now),sel=el(panel,'select');sel.setAttribute('aria-label','図鑑のシーズン');sel.dataset.focus='album';
    for(const item of data?.owned||[]){
     const m=/^season-(\d{4}-\d\d)-bimonthly-tier-/.exec(item);
     if(m){const older=seasonAt(atJST(m[1]+'-01'));if(!list.some(l=>l.id===older.id))list.push(older);}
    }
    const chosen=list.find(l=>l.id===album)||list[0];
    for(const l of list)el(sel,'option',l.year+'年 '+themes[index(l)]).value=l.id;
    sel.value=chosen.id;sel.onchange=()=>{album=sel.value;show();};
    const grid=el(panel,'div','','sp-grid');
    for(const item of collection(chosen,now)){
     const have=data?.owned.includes(item.id),card=el(grid,'div','','sp-tile'+(have?' sp-done':''));
     el(card,'small','段階 '+item.tier+'　'+item.kind);el(card,'b',item.name);
     el(card,'small',have?'✓ 所持':item.status==='future'?'開催予定':item.status==='revival-candidate'?'復刻候補':!live?'所持未確認':item.status==='season'?'未受取':'開催終了');
    }
    const badgeId=chosen.id+'-tier-0';
    el(panel,'div','✦ '+names[index(chosen)]+'の協力記念章　'+(data?.owned.includes(badgeId)?'獲得済み':'星座完成 ＋ 自分の星1個以上'),'sp-own');
    note(panel,'所持品をここで確認できます。装備・復刻販売は未対応です。');
   }
   host.replaceChildren(panel);
   if(focused)Array.from(panel.querySelectorAll('[data-focus]')).find(b=>b.dataset.focus===focused)?.focus({preventScroll:true});
  }
  function check(){
   if(owner!==identity()){
    ++version;owner=identity();tab=0;data=page=null;notice=album='';queued=busy=failed=false;
    if(signed())sync();else show();
   }else if(!signed())show();
  }
  const refresh=()=>{if(!document.hidden){if(owner!==identity())check();else if(signed())sync();else show();}};
  const events=['manakuru-stars-changed','manakuru-auth-state-changed','storage'];
  events.forEach(e=>root.addEventListener(e,check));
  const updates=['online','manakuru-wallet-recorded'];
  updates.forEach(e=>root.addEventListener(e,refresh));
  document.addEventListener('visibilitychange',refresh);
  let today=day(Date.now());
  const timer=setInterval(()=>{if(today!==day(Date.now())){today=day(Date.now());page=null;refresh();}},30000);
  refresh();
  return ()=>{closed=true;version++;clearInterval(timer);events.forEach(e=>root.removeEventListener(e,check));updates.forEach(e=>root.removeEventListener(e,refresh));document.removeEventListener('visibilitychange',refresh);};
 }
 const api=Object.freeze({seasonAt,render,record,decode,apply,progress,reward,collection,collectionSeasons,available});if(typeof module==='object'&&module.exports)module.exports=api;else root.ManakuruSeasons=api;
})(typeof window==='undefined'?globalThis:window);
