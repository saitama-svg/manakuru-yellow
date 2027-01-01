/* マナクル YELLOW v205 | home and navigation. Existing tabs own all persistent learning state. */
(()=>{
'use strict';
const by=id=>document.getElementById(id);
const app=document.querySelector('.app');
if(!app || !app.attachShadow || typeof switchView!=='function' || typeof deckLibrary==='undefined')return;
const host=document.createElement('div');host.id='mky205';
const root=host.attachShadow({mode:'open'});
const $=s=>root.querySelector(s);
const glyph={
 home:'M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
 study:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5q-6-2-10 1v14',
 book:'M6 3h14v18H6q-3 0-3-3V6q0-3 3-3ZM3 18q0-3 3-3h14M9 3v7l3-2 3 2V3',
 books:'M3 4h4v16H3ZM10 4h3v16h-3zM15 5l4-1 3 15-4 1z',
 chart:'M4 19v-6m8 6V5m8 14V9',
 stars:'M14 3l2.3 6.6L22 12l-5.7 2.4L14 21l-2.4-6.6L6 12l5.6-2.4ZM4 2v5M1.5 4.5h5M5 16v6m-3-3h6',
 scope:'m3 9 14-6 3 7-15 4ZM2 13l-1-2m18-9 3 8m-11 4-5 7m5-7 4 7m-4-8v6',
 menu:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM15 15l6 6',
 bell:'M4 18h16l-2-4V9a6 6 0 0 0-12 0v5ZM10 21q2 2 4 0M12 2v1',
 right:'m9 6 6 6-6 6',back:'M20 12H4m7-7-7 7 7 7',left:'m15 6-6 6 6 6',down:'m6 9 6 6 6-6',cross:'M6 6l12 12M6 18 18 6',
 arrow:'M4 12h16m-7-7 7 7-7 7',play:'M6 4v16l14-8z',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
 review:'M3 4v6h6m-6 0a9 9 0 1 1 1 7m8-10v5l3 2',
 bolt:'M14 2 4 14h7l-1 8 10-12h-7Z',
 card:'M4 16 2 7l14-4 1 3M6 9h16v12H6zm4 4h8m-8 4h4',
 test:'M6 5H4v16h16V5h-2M8 3h8v4H8zm0 11 3 3 5-6',
 pen:'m4 16 13-13 4 4L8 20l-5 1zM14 6l4 4M5 15l4 4',
 undo:'M9 5 3 11l6 6M3 11h12q6 0 6 7',
 calendar:'M3 5h18v16H3zm0 5h18M8 3v4m8-4v4',
 moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z',
 sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
 target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm-4 0 9-9',
 globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2q9 10 0 20-9-10 0-20',
 languages:'M2 6h12M8 3v3m4 0Q10 14 3 17m2-8q1 4 6 6m2 6 4.5-12L22 21m-7.5-4h6',
 castle:'M3 21h18M5 21v-5l-2-1 9-4 9 4-2 1v5M8 12V9L6 8l6-4 6 4-2 1v3m-4-8V2m-2 19v-4h4v4',
 cloud:'M6 18a5 5 0 0 1 0-10 7 7 0 0 1 13 2 4 4 0 0 1-1 8z',
 add:'M4 12h16m-8-8v16',check:'m4 12 5 5L20 6',list:'M4 6h1m3 0h12M4 12h1m3 0h12M4 18h1m3 0h12',
 flag:'M5 22V4q4-2 8 0t7 0v10q-3 2-7 0t-8 0',
 people:'M12 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM1 21a7 7 0 0 1 14 0m1-17q6 4 0 8m1 3q5 1 5 6',
 settings:'M3 6h11m4 0h3M3 12h4m4 0h10M3 18h9m4 0h5M14 4h4v4h-4zM7 10h4v4H7zM12 16h4v4h-4z',
 expand:'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6',
 share:'M5 12v9h14v-9M12 15V2m-5 5 5-5 5 5',user:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM3 22a9 8 0 0 1 18 0',
 copy:'M8 8h13v13H8zM4 16H3V3h13v1', note:'M5 3h14v18H5zM8 8h8m-8 4h8m-8 4h5',
 trophy:'M6 3h12v5a6 6 0 0 1-12 0zM6 5H2q0 6 5 6m11-6h4q0 6-5 6m-5 3v6m-5 1h10',
 help:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM9 9a3 3 0 1 1 4 3l-1 2m0 3h.1',
 tag:'M3 3h9l10 10-9 9L3 12ZM7 7h.1',
 link:'M8 8 5 11a5 5 0 0 0 7 7l2-2m2-8-8 8m2-9 2-2a5 5 0 0 1 7 7l-2 2',
};
const I=(k,n=20)=>'<svg width="'+n+'" height="'+n+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="'+(k==='chart'?3:1.85)+'" stroke-linecap="round" stroke-linejoin="round" fill="'+(k==='play'?'currentColor':'none')+'" aria-hidden="true"><path d="'+glyph[k]+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const B=(a,t,c='',attr='')=>'<button type="button" class="'+c+'" data-a="'+a+'" '+attr+'>'+t+'</button>', ic=(a,k,l)=>B(a,I(k),'ic','aria-label="'+l+'" title="'+l+'"'),sm=(a,t)=>B(a,t+I('right',16),'more'),btn=(a,t,k='arrow')=>B(a,t+I(k,19),'btn'),tile=(k,c='blue')=>'<span class="tile '+c+'">'+I(k,24)+'</span>';
const nav=[['home','ホーム'],['study','学習'],['books','問題集'],['chart','記録'],['scope','観測所'],['menu','その他']];
const dd=d=>(d.getMonth()+1)+'月'+d.getDate()+'日（'+'日月火水木金土'[d.getDay()]+'）';
function sheet(t,body,wide=false){pop.innerHTML='<div class="line"><h2 id="dt">'+t+'</h2>'+ic('close','cross','閉じる')+'</div>'+body;
 pop.className=wide?'wide':'';if(!pop.open)pop.showModal();pop.scrollTop=0;pop.querySelector('input[type=search]')?.focus()}
function close(){if(pop.open)pop.close()}
function norm(s){return s.normalize('NFKC').toLowerCase().trim()}
const heading=(t,extra='',back='')=>'<div class="line heading"><h1>'+(back?ic(back,'back','戻る'):'')+t+'</h1>'+extra+'</div>';
const logo='<img class="word236" src="./brand-wordmark.png" alt="マナクル YELLOW"><img class="word236 dim236" src="./brand-wordmark-dark.png" alt="マナクル YELLOW">';
const scale=(n,d)=>'<div class="track" role="progressbar" aria-valuemin="0" aria-valuemax="'+Math.max(d,n)+'" aria-valuenow="'+n+'"><i style="width:'+Math.min(n/d*100,100)+'%"></i></div>';
const tileRow=(a,k,t,d='',c='blue')=>B(a,tile(k,c)+'<span class="info"><b>'+t+'</b>'+(d?'<small>'+d+'</small>':'')+'</span>'+I('right',17),'tileRow');
const finder=(id,msg,v='')=>'<label class="finder">'+I('search',18)+'<input id="'+id+'" type="search" autocomplete="off" aria-label="'+msg+'" placeholder="'+msg+'" value="'+esc(v)+'"></label>';

const groups=[
 ['学習',['rouletteTab','一問一答','bolt','暗記 アウトプット ルーレット'],['spacedTab','今日の復習','review','忘却曲線 期限'],['statsTab','成績・弱点','chart','記録 苦手 正答率 分析'],['inputCardTab','カード学習','card','インプット'],['inputListTab','一覧学習','list','インプット'],['mockTestTab','模擬テスト','test','試験'],['blankStudyTab','白紙勉強法','note','手書き ノート'],['multiStudyTab','まとめて勉強','books','複数'],['courseTab','公式講座','study','数学'],['timeAttackTab','タイムアタック','clock']],
 ['問題集・教材',['libraryTab','自分の問題集','book','教材 デッキ'],['official','公式問題集','study','歴史 地理'],['vocab','マナ単','languages','英単語'],['shared','みんなの問題集','people','投稿 申請'],['registerTab','問題登録','add','作成 入力'],['manageTab','問題管理','pen','編集'],['tagTab','分野・タグ','tag'],['urlTab','共有・追加','share','URL インポート'],['printTab','印刷','note']],
 ['観測所・対戦',['scope','知識の観測所','scope','ゲーム ショップ 実績 星図 交換 着せ替え シーズン プロフィール 相棒'],['star','星結び（CPU）','stars','対戦 ソラ'],['battleTab','オンライン対戦','bolt','ルーム'],['friends','フレンド・仲間','people','協力 ミッション ライバル グループ スタンプ 招待']],
 ['設定・サポート',['settingsTab','学習設定','settings','ショートカット キー 配置'],['appearanceTab','デザイン設定','moon','テーマ 音量'],['accountOpenBtn','アカウント','user','ログイン 同期 ランキング'],['dataManagementTab','データ管理','books','バックアップ 復元 保存'],['notices','お知らせ','bell','更新'],['usageTab','使い方','help','ヘルプ ガイド'],['classic','従来のメニュー','menu','旧 配置']]
];
const all=groups.flatMap(a=>a.slice(1));
const search=q=>all.filter(([,t,,alt])=>norm(q).split(/\s+/).every(x=>norm(t+' '+(alt||'')).includes(x)))
 .map(([a,t,k])=>B(a,I(k,18)+t+I('right',15),'resultRow')).join('')||'<p>該当する機能がありません。</p>';
const pages={home205:'home',study205:'study',menu205:'menu'};
const routes={home:'home205',study:'study205',books:'library',chart:'stats',menu:'menu205',official:'officialMaterials',shared:'sharedLibrary',vocab:'officialMaterials',geo:'officialMaterials',hist:'officialMaterials'};
const bookGroups={geo:'officialGeographyGroup',hist:'officialHistoryGroup',vocab:'manatanVocabularyGroup'};
const live=()=>started&&!roundComplete&&index>=0;
const available=()=>deckLibrary.filter(d=>!d.archived);
const busy=()=>!!storageRecoveryRequired||!libraryInitialized;
function model(){
 const deck=getCurrentDeck(), ready=!!(deck&&pairs.length), enabled=ready&&isSpacedReviewEnabled(deck),now=Date.now();
 const due=enabled?pairs.reduce((n,p)=>{const t=spacedState[getPairKey(p)]?.nextReviewAt;return n+Number(t>0&&t<=now)},0):0;
 const cp=ready?(live()?{roundCorrectIndices,roundWrongIndices,activeIndices,studyMode}:readValidRoundCheckpoint(true)):null;
 const count=cp?cp.roundCorrectIndices.length+cp.roundWrongIndices.length:0;
 const day=dailyGoalDateKey();let state;
 if(ready)try{state=JSON.parse(localStorage.getItem(getDailyGoalStorageKey()))}catch{}
 const labels={attempts:'解答数',questions:'自信あり',weak:'弱点の○',review:'復習'};
 if(!state||Number(state.version)!==1||state.dayKey!==day||!Object.prototype.hasOwnProperty.call(labels,state.type)){
   const review=ready?getDailyGoalRawProgress('review',day):0;
   state=due+review?{type:'review',targetCount:due+review}:{type:'attempts',targetCount:20};
 }
 const goal=ready?Math.max(0,Number(state.targetCount)||0):0;
 const progress=ready?getDailyGoalRawProgress(state.type,day):0;
 return {deck,ready,enabled,due,cp,count,goal,progress,goalName:labels[state.type],achieved:goal>0&&progress>=goal};
}
function hero(m){
 const {ready,cp,count,deck,due,achieved}=m;
 // The main button always preserves an unfinished round, including saved reviews.
 const [a,icon,tag,title,label]=
   busy()?['dataManagementTab','help','読み込みを確認','保存データの確認','データ管理へ']:
   !ready&&deck?['registerTab','pen','まだ問題がありません',deck.title,'問題を登録']:
   !ready&&deckLibrary.length?['books','book','問題集','教材を選ぼう','問題集を開く']:
   !ready?['trial','study','中学地理のお試し','まずは１問から','解いてみる']:
   cp?['resume','clock',cp.studyMode==='spacedReview'?'復習の続き':'前回の続き',deck.title,'続きから再開']:
   due?['due','review','今日の復習　'+due+'問',deck.title,'復習を始める']:
   achieved?['chart','trophy','今日の目標を達成',deck.title,'記録を見る']:
   ['begin','bolt','一問一答　'+getSelectedQuestionCount()+'問',deck.title,'学習を始める'];
 const progress=a==='resume'?'<div class="position">'+scale(count,cp.activeIndices.length)+'<b>'+count+' / '+cp.activeIndices.length+'問</b></div>':'';
 const art='<svg class="orbit256" viewBox="0 0 340 240" aria-hidden="true" fill="none">'+
  '<circle cx="181" cy="152" r="139" fill="#fff" fill-opacity=".26"/><circle cx="181" cy="152" r="159" stroke="#fff" stroke-opacity=".5"/>'+
  '<ellipse cx="179" cy="141" rx="189" ry="66" transform="rotate(-24 179 141)" stroke="white" stroke-width="2" opacity=".84"/>'+
  '<g fill="white"><circle cx="73" cy="55" r="5"/><circle cx="302" cy="33" r="4"/><path d="M277 40Q278 54 291 54Q278 55 277 69Q276 55 263 54Q276 54 277 40M39 149Q40 158 48 159Q40 160 39 169Q38 160 30 159Q38 158 39 149"/></g></svg>';
 return '<section class="focus256" data-next="'+a+'">'+art+'<img src="./home-study205.webp" alt="">'+
  '<div class="copy256"><span class="tag256">'+I(icon,16)+tag+'</span><h2 title="'+esc(title)+'">'+esc(title)+'</h2>'+progress+
  B(a,I(['begin','resume','due','trial'].includes(a)?'play':icon,16)+label,'start256')+'</div></section>';
}
function goalCard({ready,goal,progress,goalName,achieved}){
 if(busy())return B('dataManagementTab',I('help')+'保存状態を確認する'+I('right'),'box help256');
 if(!ready)return '<section class="box intro256"><h2>使い方ガイド</h2>'+
  B('tutorial238',tile('help','mint')+'はじめての使い方'+I('right',16))+
  B('movies256',tile('play','lilac')+'動画ガイド'+I('right',16))+'</section>';
 const percent=goal?Math.max(0,Math.min(100,Math.floor(100*progress/goal))):0;
 const label=achieved?'達成！':goal?'あと'+(goal-progress)+'問':'未設定';
 return '<section class="box today256"><div class="line"><h2>今日の目標</h2>'+ic('goal','help','目標の設定と集計')+'</div>'+
  '<div class="numbers256"><div class="gauge256" style="--pct:'+percent+'%" aria-hidden="true">'+(achieved?I('trophy',38):I('target',38))+'</div>'+
  '<div class="count256"><span>'+goalName+'　'+label+'</span><b>'+progress+' <small>/ '+goal+'問</small></b>'+(achieved?sm('goal','目標の詳細'):sm('chart','記録を見る'))+'</div></div></section>';
}
function shortcuts(m){
 const choices=m.ready?
  [['rouletteTab','bolt','一問一答','blue'],['spacedTab','review','今日の復習','coral'],['inputCardTab','card','カード学習','mint'],['mockTestTab','test','模擬テスト','lilac']]:
  [['official','book','公式問題集','blue'],['registerTab','pen','問題登録','coral'],['courseTab','study','公式講座','mint'],['blankStudyTab','note','白紙勉強法','lilac']];
 return '<section class="links256 box" aria-label="学習メニュー">'+choices.map(([a,k,t,c])=>{
   const note=a==='spacedTab'?(!m.enabled?'休止中':m.due&&m.cp?(m.due>99?'99+':m.due+'問'):''):'';
   const brief={spacedTab:'復習',inputCardTab:'カード',mockTestTab:'模試',official:'公式教材',blankStudyTab:'白紙'}[a];
   const caption=brief?'<span class="full256">'+t+'</span><span class="brief256">'+brief+'</span>':t;
   return B(a,'<span class="badge256">'+tile(k,c)+(note?'<small>'+note+'</small>':'')+'</span><b>'+caption+'</b>','jump256','aria-label="'+t+(note?' '+note:'')+'"');
 }).join('')+B('study',tile('menu','neutral256')+'<b>すべて</b>','jump256','aria-label="学習メニューをすべて見る"')+'</section>';
}
function recent(){
 const list=available().sort((a,b)=>Number(b.id===currentDeckId)-Number(a.id===currentDeckId)||b.updatedAt-a.updatedAt).slice(0,3);
 const rows=list.length?list.map(d=>['deck:'+deckLibrary.indexOf(d),d.title,libraryDeckWordCount(d)+'問','book',d.id===currentDeckId]):
 [['geo','中学地理｜完全復習編','社会','globe'],['vocab','マナ単｜高校英単語','英語','languages'],['hist','中学歴史','社会','castle']];
 return '<section class="shelf256 box"><div class="line"><h2>'+(list.length?'最近の問題集':'おすすめの問題集')+'</h2>'+sm(list.length?'books':'official','一覧へ')+'</div>'+
 rows.map(([a,title,desc,icon,active],i)=>B(a,'<span class="cover '+['blue','mint','coral'][i]+'">'+I(icon,21)+'</span><span class="info"><b>'+esc(title)+'</b></span>'+
 (active?'<span class="active256">選択中</span>':'')+'<small>'+desc+'</small>'+I('right',16),'bookRow','title="'+esc(title)+'"')).join('')+
 (list.length===1?'<div class="add256">'+B('registerTab',I('pen',17)+'問題登録')+B('official',I('add',18)+'公式問題集')+'</div>':'')+'</section>';
}
function sky256(){
 let pet;
 try{pet=window.ManakuruCompanion?.overview244?.()}catch{}
 const owned=!host.classList.contains('plain')&&['lumidra','lunaris','fleio','nebula','steral','noc'].includes(pet?.active)&&[1,2,3].includes(pet.stage);
 const note=owned?esc(pet.name||'相棒')+'と一緒に':'星図・相棒・ミッション';
 const art=owned?'<img alt="" src="./assets/companions/0'+pet.stage+'/'+pet.active+'-sm.webp">':'';
 return '<section class="night256">'+B('scope','<span class="skyText256"><b>'+I('scope',23)+'知識の観測所</b><small>'+note+'</small></span>'+art+I('right',18),'sky256')+
  B('star',tile('stars','peach')+'<b>星結び</b><small>ソラと６問対戦</small>'+I('right',17),'game256 box')+'</section>';
}
function dashboard(){
 const m=model();
 return heading('今日の学習','<span class="date">'+I('calendar',17)+dd(new Date())+'</span>')+
  '<div class="grid256">'+hero(m)+goalCard(m)+shortcuts(m)+recent()+sky256()+'</div>';
}
function study(){
 const m=model();
 return heading('学習',ic('settingsTab','settings','学習設定'))+'<div class="line material">'+tile('book','blue')+'<span class="info"><small>使う問題集</small><b>'+esc(m.deck?.title||'問題集を選びましょう')+'</b></span>'+sm(m.deck?'books':'official',m.deck?'変更':'公式から選ぶ')+'</div><div class="two"><section class="box stack"><h2>解いて確かめる</h2>'+
 tileRow(m.cp?'resume':'rouletteTab','bolt','一問一答',m.cp?'続きから':'')+tileRow('spacedTab','review','今日の復習',m.ready&&!m.enabled?'休止中':m.due+'問が対象','coral')+tileRow('mockTestTab','test','模擬テスト','まとめて採点','lilac')+tileRow('multiStudyTab','books','まとめて勉強','複数の問題集','mint')+'</section><section class="box stack"><h2>覚える・整理する</h2>'+tileRow('inputCardTab','card','カード学習','','mint')+tileRow('inputListTab','list','一覧学習','答えを隠して確認')+tileRow('blankStudyTab','note','白紙勉強法','','peach')+tileRow('courseTab','study','公式講座','授業と練習','lilac')+'</section></div><div class="two">'+tileRow('star','stars','星結び','ソラと6問で対戦','peach')+tileRow('menu','menu','他の機能','対戦など','mint')+'</div>'
}
function favorites(){
 // The existing layout controller is the authority for saved placements.
 try{
  if(!localStorage.getItem(STORAGE_PREFIX+':navigationLayout'))return '';
  const buttons=Array.from(document.querySelectorAll('.nav-primary-group > button[data-view],.nav-common-group > button[data-view]'));
  const items=buttons.map(b=>all.find(([id])=>id===b.id)).filter(Boolean);
  return items.length?'<section class="box"><h2>よく使う機能</h2><div class="miniGrid">'+items.map(([a,t,k])=>B(a,I(k,18)+t)).join('')+'</div></section>':'';
 }catch{return ''}
}
function menu(){
 const box=([title,...arr])=>'<section class="box"><h2>'+title+'</h2><div class="miniGrid">'+arr.map(([a,t,k])=>B(a,I(k,18)+t)).join('')+'</div></section>';
 return heading('その他',sm('tutorial238','はじめての使い方'))+favorites()+'<div class="two">'+groups.map(box).join('')+'</div>'
}

root.innerHTML='<header id="top"></header><main id="app" tabindex="-1"></main><nav id="dock" aria-label="メインメニュー"></nav><dialog id="sheet" aria-labelledby="dt"></dialog>';
const pop=$('#sheet'), stage=$('#app');
let view='', classic=false, installed=false;
const shellStyle=document.createElement('style');
shellStyle.textContent=`
@media screen{
 body.mk205 .app>:is(.mode-switcher-shell,.nav.nav-simplified,.mobile-appbar,#pageGuide){display:none!important}
 body.mk205 .app>#mky205{flex:none;width:100%;min-width:0;order:-5}
 body.mk205.board205 .app{background:var(--m236-paper,#f6f8fb)!important;border-radius:0!important;padding:0!important}
 body.mk205.board205 .app>:is(main,.mascot,.wave,#firstUseChooser,#courseView){display:none!important}
 body.mk205.board205 .app>#mky205{min-height:0;flex:1 1 auto;overflow:auto;overscroll-behavior:contain}
 body.mk205 .app>#autosaveIndicator{display:none!important}
 body.mk205.course-portal-active .app>#courseView{height:calc(100dvh - 73px)!important;flex:1 1 auto;min-height:0!important}
 @media(max-width:760px){
   body.mk205:not(.board205) .app{padding-bottom:calc(66px + env(safe-area-inset-bottom))!important}
   body.mk205.course-portal-active .app>#courseView{height:calc(100dvh - 126px - env(safe-area-inset-bottom))!important}
 }
}
@media print{#mky205{display:none!important}}
`;
function status(){
 const bell=$('[data-a="notices"].ic'),badge=by('mkyNoticeDesktopButton')?.querySelector('[data-mky-notice-badge]:not([hidden])');
 if(bell){
  bell.querySelector('.dot').hidden=!badge;
  bell.setAttribute('aria-label','お知らせ'+(badge?' 未読'+badge.textContent+'件':''));
 }
 const msg=$('#save'),source=by('autosaveIndicator');
 if(msg&&source){
  msg.hidden=!['warning','error'].includes(source.dataset.state)&&!source.textContent.includes('下書きを復元');
  msg.textContent=msg.hidden?'':source.textContent.trim();
 }
}
function frame(){
 const current=pages[view]||(['library','sharedLibrary','officialMaterials','register','manage','tag'].includes(view)?'books':view==='stats'?'chart':['roulette','spaced','inputCard','inputList','timeAttack','blankStudy','multiStudy','mockTest','courses'].includes(view)?'study':'menu');
 const tabs=mobile=>nav.filter(([a])=>!mobile||a!=='scope').map(([a,t])=>B(a,I(a,mobile?21:19)+t,'tab',current===a?'aria-current="page"':'')).join('');
 $('#top').innerHTML='<div class="rail">'+B('home',logo,'logo','aria-label="マナクル YELLOW ホーム"')+'<nav aria-label="メインメニュー">'+tabs(false)+'</nav><div class="tools">'+ic('accountOpenBtn','user','アカウント')+ic('find','search','機能を検索')+B('notices',I('bell',21)+'<i class="dot" hidden></i>','ic','aria-label="お知らせ"')+'</div></div><div id="save" role="alert" hidden></div>';
 $('#dock').innerHTML=tabs(true);status();
}
function paint(next){
 view=next;
 const page=pages[view];
 if(page)classic=false;
 host.classList.toggle('plain',document.body.dataset.userMascot==='off');
 const content=page?({home:dashboard,study,menu})[page]():'';
 close();
 document.body.classList.toggle('mk205',!classic);
 document.body.classList.toggle('board205',!!page);
 stage.hidden=!page;stage.className=page||'';stage.innerHTML=content;
 host.scrollTop=0;
 host.classList.toggle('legacy',classic);
 if(classic){$('#top').innerHTML=B('home',I('home',17)+'新ホーム','more');$('#dock').innerHTML='';return}
 frame();
 if(page&&installed&&!document.querySelector('dialog[open]'))stage.focus({preventScroll:true});
}
function navigate(a){
 const viewName=routes[a];
 if(viewName){
   if(!switchView(viewName))return;
   if(bookGroups[a]){
    const group=by(bookGroups[a]);
    if(group){group.open=true;setTimeout(()=>{if(view===viewName)group.scrollIntoView({block:'start'})},100)}
   }
 }else if(by(a))by(a).click();
}
function tryOne(reveal){
 const example=window.MANAKURU_OFFICIAL_GEOGRAPHY_DATA?.entries?.[55];
 if(!example)return navigate('official');
 sheet('お試し学習','<p>中学地理　・　記録には残りません</p><h3>'+esc(example.question)+'</h3>'+
 (reveal?'<div class="answer">'+esc(example.answer)+'</div><p>続きは公式問題集で学べます。</p>'+btn('geo','地理の問題集を見る')+sm('close','ホームへ'):btn('answer','答えを見る')));
}
function start(a){
 const m=model();
 if(!m.ready||busy())return navigate('books');
 if(m.cp&&!live())return resumeSavedRoundCheckpoint();
 if(a==='due'&&!m.cp){
   if(!m.due)return navigate('spacedTab');
   return startTodaySpacedReview();
 }
 if(!switchView('roulette'))return;
 if(live()){fitQuestionDisplay();return}
 if(a==='begin')beginRound();
}
function deckSheet(i){
 const d=deckLibrary[i];if(!d||d.archived)return navigate('books');
 const owned=d.id===currentDeckId;
 const count=libraryDeckWordCount(d);
 sheet(esc(d.title),'<p>'+count+'問'+(owned?' ・ 選択中':'')+'</p>'+(count?
 tileRow('use:'+i+':roulette','bolt',owned&&model().cp?'続きから再開':'一問一答を始める')+tileRow('use:'+i+':inputCard','card','カード学習','','mint')+tileRow('use:'+i+':stats','chart','成績・弱点','','lilac'):btn('use:'+i+':register','問題を登録'))+sm('books','問題集一覧へ'));
 pop._deck=d;
}
function action(code){
 const [a,n,to]=code.split(':');
 if(a==='find')return sheet('機能を検索',finder('lookup','例　白紙、マナ単、協力')+'<div id="matches">'+search('')+'</div>');
 if(a==='movies256')return window.ManakuruTutorial238?window.ManakuruTutorial238.open('movies'):navigate('usageTab');
 if(a==='tutorial238'){window.ManakuruTutorial238?.open();return;}
 if(a==='trial'&&window.ManakuruTutorial238)return window.ManakuruTutorial238.open('trial');
 if(a==='trial'||a==='answer')return tryOne(a==='answer');
 if(a==='goal'){
   const m=model();
   return sheet('今日の目標',m.ready?'<h3>'+esc(m.deck.title)+'</h3><p>'+m.goalName+'　'+m.progress+' / '+m.goal+'問</p><p>学習を一周すると反映されます。目標は「一問一答」の開始前に変更できます。</p>'+btn(m.cp?'resume':'rouletteTab',m.cp?'続きから再開':'一問一答へ'):'<p>問題集を追加すると一問一答の画面で目標を設定できます。</p>'+btn('official','公式問題集を選ぶ'))
 }
 if(a==='deck')return deckSheet(Number(n));
 close();
 if(a==='close')return;
 if(a==='use'){
   const d=deckLibrary[Number(n)];
   if(!d||pop._deck!==d||d.archived||busy())return navigate('books');
   if(d.id!==currentDeckId)openDeck(d,false);
   if(to==='roulette'&&model().ready)return start('begin');
   return switchView(to);
 }
 if(['begin','resume','due'].includes(a))return start(a);
 if(a==='classic'){classic=true;if(!switchView(activeAppMode==='input'?'inputCard':'roulette'))classic=false;return}
 if(a==='notices')return (by('mkyNoticeDesktopButton')||by('mkyNoticeMobileDirect'))?.click();
 if(a==='scope'||a==='friends'){
   by('mkGameOpen').click();
   if(a==='friends')by('mkGameHub').querySelector('[data-dest="friends"]')?.click();
   return
 }
 if(a==='star')return by('starLinkEntry').querySelector('a').click();
 navigate(a);
}
root.addEventListener('click',event=>{
 const button=event.target.closest('button[data-a]');
 if(button&&!button.disabled&&button.isConnected)action(button.dataset.a);
});
root.addEventListener('input',e=>{if(e.target.id==='lookup')$('#matches').innerHTML=search(e.target.value)});
root.addEventListener('keydown',event=>{
 event.stopPropagation();
 if(event.target.id==='lookup'&&event.key==='Enter'&&!event.isComposing){
  event.preventDefault();if($('#matches').childElementCount===1)$('#matches button')?.click()
 }
});
function install(){
 if(typeof switchView!=='function'||!by('rouletteTab'))return;
 document.head.append(shellStyle);
 const onView=e=>{
  try{paint(e.detail)}
  catch(error){
   console.error('ホームの表示に失敗しました',error);
   document.removeEventListener('manakuru:view205',onView);host.remove();
   document.body.classList.remove('mk205','board205');
   if(pages[e.detail])switchView('library');
  }
 };
 document.addEventListener('manakuru:view205',onView);
 const sensor=new MutationObserver(status);
 for(const source of [by('mkyNoticeDesktopButton'),by('autosaveIndicator')])if(source)sensor.observe(source,{childList:true,subtree:true,attributes:true,characterData:true});
 document.addEventListener('keydown',event=>{
   if(!document.body.classList.contains('board205')||pop.open||!by('manakuruAccountModal')?.hidden||event.isComposing||event.ctrlKey||event.altKey||event.metaKey||document.querySelector('dialog[open]')||document.body.classList.contains('mky-notice-open')||event.target.closest('input,textarea,select,[contenteditable]'))return;
   if(event.key==='/'){event.preventDefault();action('find')}
 });
 const refresh=()=>{
  if(!document.body.classList.contains('board205')||pop.open||document.hidden||!['home205','study205'].includes(view))return;
  const html=view==='home205'?dashboard():study();
  if(stage.innerHTML!==html&&!stage.contains(root.activeElement))stage.innerHTML=html;
 };
 document.addEventListener('visibilitychange',refresh);
 window.addEventListener('pageshow',refresh);
 // Use the current account's companion after sync or leaving the observatory.
 const refreshSky=()=>{
   if(view!=='home205')return;
   const old=$('.night256');
   if(!old)return;
   const focus=old.contains(root.activeElement)?root.activeElement.dataset.a:null;
   old.outerHTML=sky256();
   if(focus) $('.night256 [data-a="'+focus+'"]')?.focus({preventScroll:true});
 };
 by('mkGameHub')?.addEventListener('close',refreshSky);
 for(const name of ['manakuru-auth-state-changed','manakuru-cloud-applied'])window.addEventListener(name,()=>queueMicrotask(refreshSky));
 const params=new URLSearchParams(location.search);
 const current=document.querySelector('.nav [data-view].active')?.dataset.view;
 if(params.has('data')||params.has('title')||embeddedData?.words||!['roulette','inputCard'].includes(current)){
   onView({detail:current||'roulette'});
 }else switchView('home205');
 installed=true;
}
const css=document.createElement('link');
css.rel='stylesheet';css.href='./home205.css';
css.onload=()=>document.readyState==='loading'?document.addEventListener('DOMContentLoaded',install,{once:true}):install();
css.onerror=()=>host.remove();
root.prepend(css);app.prepend(host);
})();
