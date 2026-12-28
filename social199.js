(()=>{'use strict';
const names=['星の研究会','朝の図書室','知識の探検隊','月の観測班','光の学習室'], stamps=['おつかれさま','応援してる','いいね','ありがとう','一緒に学ぼう','ひと休みも大切'];
const short=id=>'観測者 '+String(id).slice(0,8),label=n=>names[n-1]||'学習グループ';
function render(parent){
 const root=document.createElement('section');root.className='social199';parent.append(root);
 let epoch=0,dead=false,busy=false,owner=null,data=null,friends=[],tab='rivals',groupId=null,stampPage=0,stampTarget=null,coop=[],coopError=false;
 const el=(tag,value)=>{const x=document.createElement(tag);if(value!=null)x.textContent=value;return x;};
 const valid=()=>!dead&&root.isConnected;
 function clear(){coop=[];coopError=false;data=null;friends=[];owner=null;groupId=null;stampPage=0;stampTarget=null;}
 function actionButton(p,t,a,id=null,g=null,k=null,disabled=false){
  const b=el('button',t);b.type='button';b.disabled=busy||disabled;b.dataset.socialAction=a;
  b.onclick=()=>{if(['delete','kick','transfer','leave','accept','stamp','invite','coop:cancel','coop:leave','coop:accept'].includes(a)&&!confirm(t+'を実行しますか？'))return;run(a,id,g,k);};p.append(b);return b;
 }
 function selector(p,caption,options,current,change){
  const wrap=el('label',caption),select=el('select');select.setAttribute('aria-label',caption);
  for(const [value,title] of options){const opt=el('option',title);opt.value=String(value);select.append(opt);}
  if(options.some(([v])=>String(v)===String(current)))select.value=String(current);
  select.disabled=busy||!options.length;select.onchange=()=>change(select.value);wrap.append(select);p.append(wrap);return select;
 }
 function draw(message=''){
  if(!valid())return;
  root.replaceChildren();
  const header=el('div');header.className='social199-toolbar';const status=el('p',message);status.setAttribute('role','status');header.append(status);actionButton(header,'更新','list');root.append(header);
  if(!data)return;
  const nav=el('div');nav.className='social199-tabs';
  for(const [id,text] of [['rivals','ライバル '+data.rivals.length+'/3'],['groups','グループ '+data.groups.length+'/3'+(data.incoming.length?'・招待 '+data.incoming.length:'')],['stamps','応援スタンプ'],['coop','協力ミッション']]){
   const b=el('button',text);b.type='button';b.disabled=busy;b.dataset.socialTab=id;b.setAttribute('aria-pressed',String(tab===id));b.onclick=()=>{tab=id;draw();};nav.append(b);
  }root.append(nav);
  const card=t=>{const x=el('article');x.className='mf-card';x.append(el('h3',t));root.append(x);return x;};
  const row=(p,t)=>{const x=el('div',t);x.className='social199-row';p.append(x);return x;};
  if(tab==='rivals'){
   const c=card('ライバル');c.append(el('p','自分だけの目標相手。学習履歴は共有しません。'));
   for(const id of data.rivals){const r=row(c,short(id));actionButton(r,'解除','rival_remove',id);}
   if(!data.rivals.length)c.append(el('p','まだ登録していません。'));
   const available=friends.filter(f=>!data.rivals.includes(f.id));
   if(data.rivals.length<3&&available.length){const sel=selector(c,'追加するフレンド',available.map(f=>[f.id,short(f.id)]),null,()=>{});const b=el('button','登録');b.type='button';b.disabled=busy;b.onclick=()=>run('rival_add',sel.value);c.append(b);}
  }else if(tab==='groups'){
   const c=card('参加中のグループ');c.append(el('p','最大10人。全員が承認済みフレンドであることが必要です。'));
   if(data.groups.length){
    if(!data.groups.some(g=>g.id===groupId))groupId=data.groups[0].id;
    selector(c,'グループを選ぶ',data.groups.map(g=>[g.id,label(g.label)+' '+g.count+'/10']),groupId,v=>{groupId=v;draw();});
    const g=data.groups.find(g=>g.id===groupId);c.append(el('p',g.owner?'あなたは管理者です':'参加中'));
    for(const m of g.members){const r=row(c,short(m.relation)+(m.owner?'（管理者）':''));if(g.owner){actionButton(r,'退出させる','kick',m.relation,g.id);actionButton(r,'管理権を譲る','transfer',m.relation,g.id);}}
    if(g.owner){
     const available=friends.filter(f=>!g.members.some(m=>m.relation===f.id)&&!g.outgoing.some(m=>m.relation===f.id));
     if(g.count<10&&available.length){const sel=selector(c,'招待するフレンド',available.map(f=>[f.id,short(f.id)]),null,()=>{});const b=el('button','招待');b.type='button';b.disabled=busy;b.onclick=()=>{if(confirm('選んだフレンドを招待しますか？'))run('invite',sel.value,g.id);};c.append(b);}
     for(const i of g.outgoing){const r=row(c,short(i.relation)+' に招待済み');actionButton(r,'取消','cancel',i.id,g.id);}
     actionButton(c,'グループ解散','delete',null,g.id);
    }else actionButton(c,'退出','leave',null,g.id);
   }else c.append(el('p','参加中のグループはありません。'));
   if(data.groups.length<3){const sel=selector(c,'作成するグループ',names.map((n,i)=>[i+1,n]),null,()=>{});const b=el('button','作成');b.type='button';b.disabled=busy;b.onclick=()=>run('create',null,null,Number(sel.value));c.append(b);}
   const req=card('グループ招待');for(const i of data.incoming){const r=row(req,label(i.label)+' / '+short(i.relation));actionButton(r,'承認','accept',i.id,null,null,data.groups.length>=3);actionButton(r,'拒否','reject',i.id);}if(!data.incoming.length)req.append(el('p','招待はありません。'));
  }else if(tab==='coop'){
   const c=card('協力ミッション');c.append(el('p','任意参加・7日間。自信ありの正解または期限復習が対象です。未達成でもペナルティはありません。'));
   if(coopError){c.append(el('p','協力ミッションを取得できません。更新して再試行してください。'));return;}
   const targets=[...friends.map(f=>['f:'+f.id,short(f.id)]),...data.groups.filter(g=>g.owner&&g.count>1).map(g=>['g:'+g.id,label(g.label)])];
   if(targets.length){const target=selector(c,'協力する相手',targets,null,()=>{}),kind=selector(c,'目標',[[1,'問題演習'],[2,'期限復習']],1,()=>{});const b=el('button','ミッションを作成');b.type='button';b.disabled=busy;b.onclick=()=>{const [t,id]=target.value.split(':');if(confirm('協力ミッションに招待しますか？'))run('coop:create',t==='f'?id:null,t==='g'?id:null,Number(kind.value));};c.append(b);}
   for(const m of coop){const a=card((m.group?'グループ':'フレンド')+'・'+(m.kind===1?'問題演習':'期限復習'));a.append(el('p','終了：'+new Date(m.ends).toLocaleString('ja-JP',{timeZone:'Asia/Tokyo'})));
    if(!m.joined){a.append(el('p','参加するまで学習成果は共有されません。'));actionButton(a,'参加','coop:accept',m.id);actionButton(a,'辞退','coop:reject',m.id);continue;}
    a.append(el('p',m.progress+' / '+m.goal+' 問・参加 '+m.count+' 人'));const bar=el('progress');bar.max=m.goal;bar.value=m.progress;bar.setAttribute('aria-label','協力進捗');bar.style.width='100%';a.append(bar);
    a.append(el('p',m.progress>=m.goal?'達成！ 協力の記録':Date.parse(m.ends)<=Date.now()?'終了・おつかれさま':'自分のペースで参加できます。'));
    if(Date.parse(m.ends)>Date.now())actionButton(a,m.owner?'ミッションを取り消す':'参加をやめる',m.owner?'coop:cancel':'coop:leave',m.id);
   }if(!coop.length)c.append(el('p','ミッションはまだありません。'));
  }else{
   const c=card('応援スタンプ');c.append(el('p','フレンドに定型スタンプを送れます。返信は不要です。'));
   if(friends.length){if(!friends.some(f=>f.id===stampTarget))stampTarget=friends[0].id;selector(c,'送る相手',friends.map(f=>[f.id,short(f.id)]),stampTarget,v=>{stampTarget=v;draw();});const grid=el('div');grid.className='social199-stamps';for(let i=0;i<stamps.length;i++)actionButton(grid,stamps[i],'stamp',stampTarget,null,i+1);c.append(grid);}else c.append(el('p','承認済みフレンドがいません。'));
   const history=card('最近のスタンプ（7日間）');const max=Math.max(0,Math.ceil(data.stamps.length/6)-1);stampPage=Math.min(stampPage,max);for(const s of data.stamps.slice(stampPage*6,stampPage*6+6))history.append(el('p',short(s.relation)+' '+(s.outgoing?'へ：':'から：')+stamps[s.kind-1]));
   if(!data.stamps.length)history.append(el('p','まだスタンプはありません。'));
   if(max){const controls=el('div');for(const [t,d] of [['前へ',-1],['次へ',1]]){const b=el('button',t);b.type='button';b.disabled=busy||stampPage+d<0||stampPage+d>max;b.onclick=()=>{stampPage+=d;draw();};controls.append(b);}history.append(controls);}
  }
 }
 async function run(action='list',id=null,g=null,k=null){
  if(busy||!valid())return;busy=true;const token=++epoch;root.querySelectorAll('button,select').forEach(b=>b.disabled=true);
  try{
   const bridge=window.ManakuruAccountBridge;const uid=await bridge.getCurrentUserId();
   if(!valid()||token!==epoch)return;
   if(!uid){clear();throw Error('ログインしてください。');}
   if(owner!==uid){clear();owner=uid;if(action!=='list')throw Error('アカウントが変わりました。更新してください。');}
   const client=bridge.getSupabaseClient();const isCoop=action.startsWith('coop:');const r=await client.rpc('manakuru_social199',{p_action:isCoop?'list':action,p_id:isCoop?null:id,p_group:isCoop?null:g,p_kind:isCoop?null:k});
   if(!valid()||token!==epoch)return;
   if(r.error)throw Error('操作できません。人数制限・フレンド関係・SQL設定を確認してください。');
   const beforeFriend=await bridge.getCurrentUserId();if(!valid()||token!==epoch)return;if(uid!==beforeFriend){clear();throw Error('アカウントが変わりました。更新してください。');}
   const f=await client.rpc('manakuru_friend198',{p_action:'list'});if(f.error)throw Error('フレンド情報を取得できません。');
   const beforeCoop=await bridge.getCurrentUserId();if(!valid()||token!==epoch)return;if(uid!==beforeCoop){clear();throw Error('アカウントが変わりました。更新してください。');}
   if(!valid()||token!==epoch)return;
   const cr=await client.rpc('manakuru_coop200',{p_action:isCoop?action.slice(5):'list',p_id:isCoop?id:null,p_group:isCoop?g:null,p_kind:isCoop?k:null});
   const current=await bridge.getCurrentUserId();if(!valid()||token!==epoch)return;
   if(uid!==current){clear();throw Error('アカウントが変わりました。更新してください。');}
   coopError=!!cr.error||!Array.isArray(cr.data);coop=coopError?[]:cr.data;data=r.data;friends=f.data.relations.filter(x=>x.state==='friend');busy=false;draw(coopError?'協力ミッションを取得・操作できません。SQL設定や参加条件を確認してください。':'最新の情報です。');
  }catch(e){if(valid()&&token===epoch){clear();busy=false;draw(e.message);}}
  finally{if(token===epoch)busy=false;}
 }
 function reset(){epoch++;busy=false;clear();draw('確認中…');run();}
 function focus(){if(valid()&&!busy){data=null;friends=[];draw('確認中…');run();}}
 window.addEventListener('manakuru-auth-state-changed',reset);window.addEventListener('focus',focus);
 const observer=new MutationObserver(()=>{if(!root.isConnected){dead=true;epoch++;observer.disconnect();window.removeEventListener('manakuru-auth-state-changed',reset);window.removeEventListener('focus',focus);}});
 observer.observe(document.body,{childList:true,subtree:true});draw('確認中…');run();
}
window.ManakuruSocial199={render};})();
