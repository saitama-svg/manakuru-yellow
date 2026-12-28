(()=>{'use strict';
const labels={"shop-yellow-t1": "余白の住人", "shop-yellow-t2": "朝を綴る製本家", "shop-yellow-t3": "ひだまりの紙飛行士", "shop-fauna-t1": "木漏れ日の手紙屋", "shop-fauna-t2": "真夜中の郵便屋", "shop-fauna-t3": "森を渡る風読み", "shop-element-t1": "雨粒の細工師", "shop-element-t2": "風待ちの帆船長", "shop-element-t3": "雷雲を運ぶ鍛冶師", "shop-space-t1": "宵空の記録係", "shop-space-t2": "星砂の航海士", "shop-space-t3": "夜を測る天文官", "shop-royal-t1": "石畳の鍵番", "shop-royal-t2": "夕鐘の楽長", "shop-royal-t3": "黄昏を告げる宮廷詩人", "shop-wa-t1": "川風の折り手", "shop-wa-t2": "宵祭りの笛吹き", "shop-wa-t3": "水面を照らす灯守", "shop-cyber-t1": "始発の乗客", "shop-cyber-t2": "高架の信号手", "shop-cyber-t3": "零時を越える機関士", "shop-fable-t1": "木の根の店主", "shop-fable-t2": "星苔の採集家", "shop-fable-t3": "道なき森の地図師", "shop-study-t1": "窓際の本の虫", "shop-study-t2": "青インクの筆記係", "shop-study-t3": "水上の図書委員", "shop-crystal-t1": "潮騒の拾い手", "shop-crystal-t2": "氷海の潜水士", "shop-crystal-t3": "光を分ける研磨師", "shop-wa-river": "灯り流し", "shop-study-library": "海に浮かぶ大書庫", "shop-crystal-cave": "潮鳴りの晶洞", "shop-royal-ruby": "紅玉の留め具", "shop-space-track": "軌道の下線", "shop-fable-vine": "双葉の飾り罫", "shop-yellow-pencil": "ひとくち鉛筆", "shop-yellow-tab": "しおり鳥", "shop-yellow-honey": "蜂蜜インク", "shop-yellow-plane": "夜明けの紙機", "shop-yellow-lion": "日輪の紙獅子", "shop-yellow-stitch": "糸綴じの輪", "shop-yellow-ticket": "半券のアーチ", "shop-yellow-press": "千頁の太陽", "shop-yellow-desk": "朝七時の机", "shop-yellow-city": "紙の街の夜明け", "shop-yellow-clip": "角のクリップ", "shop-yellow-foil": "箔押しの余白", "shop-fauna-paw": "足あと切手", "shop-fauna-bun": "封筒うさぎ", "shop-fauna-otter": "川便のラッコ", "fox": "月夜の白狐", "shop-fauna-owl": "星便のミミズク", "shop-fauna-nest": "小枝の巣", "shop-fauna-tail": "しっぽの便り", "shop-fauna-post": "月下の郵印", "shop-fauna-box": "木のうろポスト", "shop-fauna-flight": "雲の上の配達路", "shop-fauna-whisk": "ひげの消印", "shop-fauna-ear": "うさぎの伝言", "shop-element-drop": "逆さしずく", "shop-element-spark": "炉の子", "shop-element-whirl": "風の巻貝", "shop-element-storm": "雲のランプ", "shop-element-forge": "火山の心臓", "shop-element-mist": "霧の導管", "shop-element-gale": "風向計の輪", "sun": "太陽の紋章", "shop-element-pool": "雨を集める庭", "shop-element-kiln": "雲を焼く炉", "shop-element-vapor": "湯気の括弧", "shop-space-scope": "ポケット望遠鏡", "shop-space-dust": "星砂の小瓶", "orbit": "環の惑星", "quill": "流星の羽根", "shop-space-eclipse": "金環の渡り鳥", "shop-space-axis": "子午線の輪", "shop-space-arc": "連星の軌道", "shop-space-lens": "大天球儀", "shop-space-hill": "星待ちの丘", "violet": "紫紺の天文台", "shop-royal-key": "回廊の鍵", "shop-royal-seal": "薔薇の封蝋", "shop-royal-bell": "銀鐘の塔", "shop-royal-clock": "真夜中の振り子", "crown": "星王の冠", "shop-royal-braid": "儀礼の組紐", "shop-royal-arch": "尖塔の窓", "shop-royal-gate": "時の凱旋門", "shop-royal-court": "白石の中庭", "ember": "夕映えの塔", "shop-royal-sash": "式典のたすき", "swan": "折り鶴", "shop-wa-fan": "青波の扇", "shop-wa-bell": "朝顔の風鈴", "shop-wa-koi": "錦のぼり", "shop-wa-drum": "雲間の祭太鼓", "shop-wa-cord": "結びの輪", "shop-wa-tide": "潮の丸窓", "shop-wa-lantern": "宵の灯籠", "shop-wa-bridge": "風の小橋", "shop-wa-paper": "ちぎり和紙", "shop-wa-knot": "水引の花", "shop-cyber-chip": "改札チップ", "shop-cyber-bot": "車掌ロボ", "shop-cyber-rail": "磁力の切替器", "shop-cyber-train": "彗星特急", "shop-cyber-loop": "無限軌道の機関車", "shop-cyber-port": "接続ポート", "shop-cyber-network": "路線図の光輪", "shop-cyber-switch": "分岐する環状線", "shop-cyber-roof": "高架下のホーム", "shop-cyber-terminus": "空中終着駅", "shop-cyber-cursor": "発車カーソル", "shop-cyber-wire": "複線ネオン", "shop-fable-leaf": "迷子の若葉", "shop-fable-mushroom": "灯り茸", "shop-fable-map": "寄り道の巻物", "shop-fable-moth": "地図喰い蛾", "shop-fable-deer": "道しるべの鹿", "shop-fable-ivy": "若蔓の輪", "lotus": "花の輪舞", "shop-fable-root": "根の門", "shop-fable-path": "道草の小径", "grove": "翡翠の森", "shop-study-nib": "青インクのペン先", "shop-study-rule": "雲を測る三角定規", "shop-study-flask": "夕空のフラスコ", "shop-study-compass": "弧を描く両脚器", "shop-study-shelf": "自走式の書架", "shop-study-margin": "青罫の見返し", "shop-study-protractor": "分度器の半月", "shop-study-orrery": "可動書架の窓", "shop-study-seat": "水辺の閲覧席", "shop-study-index": "索引ラベル", "shop-crystal-salt": "潮のかけら", "gem": "深海の結晶", "shop-crystal-shell": "真珠の測深器", "shop-crystal-jelly": "水晶のクラゲ", "shop-crystal-whale": "海晶のクジラ", "shop-crystal-bead": "さざ波の数珠", "ice": "氷晶の環", "shop-crystal-prism": "虹を割る鉱脈", "shop-crystal-shore": "ガラスの磯", "shop-crystal-facet": "切子の両端", "star": "導きの星", "moon": "月のゆりかご", "book": "知識の書", "gold": "黄金の翼", "silver": "銀の月桂樹", "blue": "蒼の結晶", "night": "星降る天文台", "dawn": "黎明の空", "forest": "月明かりの森"};
const keys={icon:'アイコン',frame:'フレーム',background:'背景',title:'称号（前半）',titleEnd:'称号（後半）',nameDecor:'名前装飾'};
// v198: one dedicated observatory screen. No real names or learning records.
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const inviteFromHash=()=>{const m=location.hash.match(/^#mk-invite=([0-9a-f-]+)$/i);return m&&uuid.test(m[1])?m[1]:'';};
const inviteURL=token=>location.origin+location.pathname+'#mk-invite='+token;
const short=id=>'観測者 '+String(id).slice(0,8).toUpperCase();
const scopeNames={private:'非公開',friends:'フレンド限定',code:'共有コード限定'};
function gearText(gear){
 if(!gear)return 'プロフィール非公開';
 return Object.entries(keys).filter(([k])=>Object.hasOwn(labels,gear[k])).map(([k,label])=>label+'：'+labels[gear[k]]).join(' ／ ')||'装備なし';
}
function extract(s){s=s.trim();if(uuid.test(s))return s;try{const u=new URL(s);if(u.origin!==location.origin||u.pathname.replace(/index\.html$/,'')!==location.pathname.replace(/index\.html$/,''))return '';const m=u.hash.match(/^#mk-invite=([0-9a-f-]+)$/i);return m&&uuid.test(m[1])?m[1]:'';}catch{return '';}}
function button(text,act,id){const b=document.createElement('button');b.type='button';b.textContent=text;b.dataset.act=act;if(id)b.dataset.rel=id;return b;}
function text(tag,value){const e=document.createElement(tag);e.textContent=value;return e;}
function render(parent,opts={}){
 const section=document.createElement('section');section.className='mf198';
 section.innerHTML=`<div class="mf-tabs" role="group" aria-label="フレンド機能">
 <button type="button" data-mf-tab="invite">招待</button><button type="button" data-mf-tab="friend">フレンド</button><button type="button" data-mf-tab="requests">申請</button><button type="button" data-mf-tab="profile">公開設定</button><button type="button" data-mf-tab="social">仲間</button><button type="button" data-mf-tab="blocks">ブロック</button></div>
 <div class="mf-toolbar"><div class="mf-status" role="status" aria-live="polite">確認中…</div><div class="mf-footer"><button type="button" data-act="refresh">更新</button></div></div>
 <div class="mf-body"></div>`;
 parent.append(section);const q=s=>section.querySelector(s),body=q('.mf-body'),status=q('.mf-status');
 let tab=opts.invite||inviteFromHash()?'invite':'friend',state=null,profile=null,uid=null,epoch=0,busy=false,dead=false,page=0,expanded=null;
 let draft=inviteFromHash(),lookupDraft='',inviteMode=draft?'join':'issue';
 const valid=()=>!dead&&section.isConnected;
 function msg(s){status.textContent=s;}
 function controls(){section.querySelectorAll('button,input').forEach(e=>e.disabled=busy);}
 function appendActions(box,actions,id){const div=document.createElement('div');div.className='mf-actions';for(const [label,act] of actions)div.append(button(label,act,id));box.append(div);}
 function input(label,value,cls,readonly=false){const l=text('label',label),i=document.createElement('input');i.className=cls;i.value=value;i.readOnly=readonly;i.autocomplete='off';i.spellcheck=false;i.maxLength=512;l.append(i);return l;}
 function draw(){
  if(!valid())return;
  section.dataset.mfActive=state&&uid?tab:'';
  for(const b of section.querySelectorAll('[data-mf-tab]')){b.setAttribute('aria-pressed',String(tab===b.dataset.mfTab));const count=b.dataset.mfTab==='requests'?(state?.relations||[]).filter(x=>x.state==='incoming').length:0;b.textContent=({invite:'招待',friend:'一覧',requests:'申請',profile:'公開設定',blocks:'ブロック',social:'仲間'})[b.dataset.mfTab]+(count?' '+count:'');}
  body.replaceChildren();
  if(!state||!uid){body.append(text('p',uid?'最新の情報を読み込んでください。':'ログイン後に利用できます。ログイン後、再読み込みしてください。'));controls();return;}
  if(tab==='social'){window.ManakuruSocial199.render(body);return;}
  if(tab==='invite'){
   const mode=document.createElement('div');mode.className='mf-actions mf-mode';
   for(const [label,act] of [['自分の招待','modeIssue'],['申請する','modeJoin']]){const b=button(label,act);b.setAttribute('aria-pressed',String(inviteMode===(act==='modeJoin'?'join':'issue')));mode.append(b);}body.append(mode);
   const card=document.createElement('div');card.className='mf-card mf-invite';card.append(text('h3','知っている人を招待'));
   if(uuid.test(state.invite||'')){
    const qrBox=document.createElement('div');qrBox.className='mf-qr';
    try{const qr=window.qrcode(0,'M');qr.addData(inviteURL(state.invite));qr.make();const n=qr.getModuleCount(),canvas=document.createElement('canvas');canvas.width=canvas.height=(n+8)*4;canvas.setAttribute('aria-label','フレンド招待QRコード');const ctx=canvas.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#071326';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))ctx.fillRect((x+4)*4,(y+4)*4,4,4);qrBox.append(canvas);}catch{qrBox.append(text('p','QRを生成できません。招待リンクをコピーしてください。'));}
    const detail=document.createElement('div');detail.append(text('p','スマホのカメラで読み取ると、申請画面が開きます。'),text('small','有効期限：'+new Date(state.expires).toLocaleString('ja-JP')),input('招待リンク',inviteURL(state.invite),'mf-link',true));appendActions(detail,[['コピー','copyInvite'],['再発行','invite'],['無効化','revoke']]);qrBox.append(detail);card.append(qrBox);
   }else{card.append(text('p','招待リンクとQRコードは発行後7日間有効。必要な相手にだけ共有してください。'));appendActions(card,[['招待を発行','invite']]);}
   const join=document.createElement('div');join.className='mf-card';join.append(text('h3','招待を受け取った'),input('招待リンクまたはコード',draft,'mf-draft'));appendActions(join,[['フレンド申請を送る','request']]);join.append(text('small','相手が承認するまではフレンドになりません。'));body.append(inviteMode==='join'?join:card);
  }else if(tab==='profile'){
   const card=document.createElement('div');card.className='mf-card';card.append(text('h3','現在：'+(scopeNames[profile?.scope]||'確認中')),text('p','公開するのは装備のみ。学習履歴・名前・ID・残高は公開しません。'));
   appendActions(card,[['非公開','hide'],['フレンド限定で公開・更新','publish_friends'],['コード限定で公開・更新','publish_code']]);
   if(profile){card.append(input('プロフィール共有コード（招待とは別）',profile.code||'','mf-profile-code',true));appendActions(card,[['コードをコピー','copyProfile'],['再発行・非公開','rotate']]);}
   const show=document.createElement('div');show.className='mf-card';show.append(text('h3','共有コードで閲覧'),input('プロフィール共有コード',lookupDraft,'mf-lookup'));appendActions(show,[['表示','lookup']]);const result=text('p','');result.className='mf-lookup-result';show.append(result);body.append(card,show);
  }else{
   let rows=tab==='blocks'?state.blocks||[]:(state.relations||[]).filter(r=>tab==='friend'?r.state==='friend':r.state!=='friend');
   const per=3;page=Math.min(page,Math.max(0,Math.ceil(rows.length/per)-1));
   if(rows.length&&tab==='requests')body.append(text('small','同じ観測者番号を相手の申請画面で確認してから承認してください。'));
   if(!rows.length)body.append(text('p',({friend:'フレンドはまだいません。招待から追加できます。',requests:'保留中の申請はありません。',blocks:'ブロック中の相手はいません。'})[tab]));
   for(const r of rows.slice(page*per,page*per+per)){
    const row=document.createElement('article');row.className='mf-card mf-row';const title=document.createElement('div');title.append(text('strong',short(r.id)),text('small',({friend:'承認済み',incoming:'受信した申請',outgoing:'送信した申請'})[r.state]||'ブロック中'));row.append(title);
    if(r.state==='friend'){appendActions(row,[['装備を見る','gear'],['解除','remove'],['ブロック','block']],r.id);if(expanded===r.id)row.append(text('p',gearText(r.gear)));}
    else if(r.state==='incoming')appendActions(row,[['承認','accept'],['拒否','reject'],['ブロック','block']],r.id);
    else if(r.state==='outgoing')appendActions(row,[['取消','cancel'],['ブロック','block']],r.id);
    else appendActions(row,[['ブロック解除','unblock']],r.id);
    body.append(row);
   }
   if(rows.length>per){const pager=document.createElement('div');pager.className='mf-pager';pager.append(button('前へ','prev'),text('span',(page+1)+' / '+Math.ceil(rows.length/per)),button('次へ','next'));body.append(pager);}
  }
  controls();
 }
 const bridge=()=>window.ManakuruAccountBridge;
 async function call(name,args,token,owner){
  const {data,error}=await bridge().getSupabaseClient().rpc(name,args);
  const current=await bridge().getCurrentUserId();
  if(!valid()||token!==epoch||current!==owner)throw new Error('stale');
  if(error)throw Error('操作できません。コード・承認状態・通信またはSQL設定を確認してください。');
  return data;
 }
 function clear(){uid=null;state=null;profile=null;draft=inviteFromHash();inviteMode=draft?'join':'issue';lookupDraft='';expanded=null;page=0;draw();}
 async function run(action='refresh',id){
  if(busy||!valid())return;const token=++epoch;busy=true;controls();msg('確認中…');
  try{
   const owner=await bridge()?.getCurrentUserId();if(!valid()||token!==epoch)return;
   if(!owner){clear();msg('ログインが必要です。招待リンクから申請は自動送信されません。');return;}
   if(uid!==owner){state=null;profile=null;uid=owner;expanded=null;draw();}
   const rpc=(name,args)=>call(name,args,token,owner);
   if(['lookup','hide','rotate','publish_friends','publish_code'].includes(action)){
    let args={p_action:action};
    if(action==='lookup'){if(!uuid.test(lookupDraft.trim()))throw Error('プロフィール共有コードを確認してください。');args.p_code=lookupDraft.trim();}
    if(action.startsWith('publish_')){
     const raw=JSON.parse(localStorage.getItem('manakuru.game.profile.v1.user:'+owner)||'{}');const gear=window.ManakuruGameProfile.normalize(raw);
     for(const k of Object.keys(keys)){const v=raw.shopGear?.[k];if(typeof v==='string'&&Object.hasOwn(labels,v))gear[k]=v;}args.p_gear=gear;
    }
    const result=await rpc('manakuru_profile197',args);
    if(action==='lookup'){q('.mf-lookup-result').textContent=result?gearText(result.gear):'閲覧できるプロフィールはありません。';msg('確認しました');return;}
    profile=result;
   }else{
    const args={p_action:action==='refresh'?'list':action};
    if(id)args.p_relation=id;
    if(action==='request'){const code=extract(draft);if(!code)throw Error('有効な招待リンクまたはコードを入力してください。');args.p_token=code;}
    if(action==='refresh'){state=null;draw();}
    state=await rpc('manakuru_friend198',args);
    if(action==='request'){draft='';if(inviteFromHash())history.replaceState(history.state,'',location.pathname+location.search);tab='requests';page=0;}
   }
   if(!state)state=await rpc('manakuru_friend198',{p_action:'list'});
   if(tab==='profile'&&!profile||action==='refresh')profile=tab==='profile'?await rpc('manakuru_profile197',{p_action:'status'}):null;
   draw();msg(action==='request'?'申請を確認しました。相手の承認をお待ちください。':action==='refresh'?'最新の状態です。':'更新しました。');
  }catch(e){if(token===epoch&&valid()){expanded=null;if(state)draw();msg(e.message==='stale'?'アカウントが変更されました。再読み込みしてください。':e.message||'通信エラー');if(e.message==='stale')clear();}}
  finally{if(token===epoch&&valid()){busy=false;controls();}}
 }
 section.addEventListener('input',e=>{if(e.target.matches('.mf-draft'))draft=e.target.value;if(e.target.matches('.mf-lookup'))lookupDraft=e.target.value;});
 section.onclick=e=>{
  const b=e.target.closest('button');if(!b||busy)return;
  if(b.dataset.mfTab){tab=b.dataset.mfTab;page=0;expanded=null;draw();if(tab!=='social')run();return;}
  if(b.closest('.social199'))return;
  const a=b.dataset.act,id=b.dataset.rel;if(!a)return;
  if(a==='modeIssue'||a==='modeJoin'){inviteMode=a==='modeJoin'?'join':'issue';draw();return;}
  if(a==='prev'||a==='next'){page=Math.max(0,page+(a==='next'?1:-1));draw();return;}
  if(a==='gear'){expanded=expanded===id?null:id;draw();if(expanded)run();return;}
  if(a.startsWith('copy')){const field=q(a==='copyInvite'?'.mf-link':'.mf-profile-code');if(!field)return;field.select();if(navigator.clipboard?.writeText)navigator.clipboard.writeText(field.value).then(()=>{if(valid())msg('コピーしました。');},()=>{if(valid())msg('選択した文字をコピーしてください。');});else msg('選択した文字をコピーしてください。');return;}
  const prompts={invite:state?.invite?'以前の招待は無効になります。再発行しますか？':null,revoke:'この招待を無効にしますか？',request:'知っている相手にフレンド申請を送りますか？',accept:'知っている相手からの申請ですか？承認しますか？',block:'関係を削除し、互いの申請・プロフィール閲覧を停止しますか？',remove:'フレンドを解除しますか？',unblock:'ブロックを解除しますか？フレンド関係は復元されません。',rotate:'プロフィールコードを変更し、非公開にしますか？',publish_friends:'現在の保存済み装備を承認済みフレンドに公開しますか？',publish_code:'現在の保存済み装備をコードを知るログイン利用者に公開しますか？'};
  if(prompts[a]&&!confirm(prompts[a]))return;run(a,id);
 };
 function auth(){epoch++;busy=false;clear();run();}
 function focus(){if(tab!=='social'&&!busy&&valid())run();}
 window.addEventListener('manakuru-auth-state-changed',auth);window.addEventListener('focus',focus);
 draw();run();return ()=>{dead=true;epoch++;window.removeEventListener('manakuru-auth-state-changed',auth);window.removeEventListener('focus',focus);};
}
window.ManakuruPublicProfile={render,inviteFromHash};
})();
