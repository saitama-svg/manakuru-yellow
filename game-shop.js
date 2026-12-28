/* v191 | 試着は一時状態。保存できるのは所持品の無料装備のみ。 */
(function(root){
  'use strict';
  const products=[
    ["shop-wa-river","background","灯り流し","SSR",700,"和風"],
    ["shop-study-library","background","海に浮かぶ大書庫","LR",2100,"学問"],
    ["shop-crystal-cave","background","潮鳴りの晶洞","SSR",780,"結晶"],
    ["shop-royal-ruby","nameDecor","紅玉の留め具","SSR",600,"王宮"],
    ["shop-space-track","nameDecor","軌道の下線","R",180,"宇宙"],
    ["shop-fable-vine","nameDecor","双葉の飾り罫","R",180,"幻想"],
    ["shop-yellow-pencil","icon","ひとくち鉛筆","N",40,"黄色"],
    ["shop-yellow-tab","icon","しおり鳥","R",100,"黄色"],
    ["shop-yellow-honey","icon","蜂蜜インク","SR",280,"黄色"],
    ["shop-yellow-plane","icon","夜明けの紙機","SSR",550,"黄色"],
    ["shop-yellow-lion","icon","日輪の紙獅子","UR",1250,"黄色"],
    ["shop-yellow-stitch","frame","糸綴じの輪","R",100,"黄色"],
    ["shop-yellow-ticket","frame","半券のアーチ","SR",300,"黄色"],
    ["shop-yellow-press","frame","千頁の太陽","LR",2100,"黄色"],
    ["shop-yellow-desk","background","朝七時の机","R",180,"黄色"],
    ["shop-yellow-city","background","紙の街の夜明け","SSR",650,"黄色"],
    ["shop-yellow-clip","nameDecor","角のクリップ","N",80,"黄色"],
    ["shop-yellow-foil","nameDecor","箔押しの余白","SSR",500,"黄色"],
    ["shop-fauna-paw","icon","足あと切手","N",60,"動物"],
    ["shop-fauna-bun","icon","封筒うさぎ","R",150,"動物"],
    ["shop-fauna-otter","icon","川便のラッコ","SR",320,"動物"],
    ["fox","icon","月夜の白狐","SSR",650,"動物"],
    ["shop-fauna-owl","icon","星便のミミズク","UR",1100,"動物"],
    ["shop-fauna-nest","frame","小枝の巣","R",120,"動物"],
    ["shop-fauna-tail","frame","しっぽの便り","SR",350,"動物"],
    ["shop-fauna-post","frame","月下の郵印","SSR",750,"動物"],
    ["shop-fauna-box","background","木のうろポスト","R",190,"動物"],
    ["shop-fauna-flight","background","雲の上の配達路","SSR",700,"動物"],
    ["shop-fauna-whisk","nameDecor","ひげの消印","R",100,"動物"],
    ["shop-fauna-ear","nameDecor","うさぎの伝言","SR",320,"動物"],
    ["shop-element-drop","icon","逆さしずく","N",50,"元素"],
    ["shop-element-spark","icon","炉の子","R",120,"元素"],
    ["shop-element-whirl","icon","風の巻貝","SR",260,"元素"],
    ["shop-element-storm","icon","雲のランプ","SSR",580,"元素"],
    ["shop-element-forge","icon","火山の心臓","UR",1400,"元素"],
    ["shop-element-mist","frame","霧の導管","R",130,"元素"],
    ["shop-element-gale","frame","風向計の輪","SR",350,"元素"],
    ["sun","frame","太陽の紋章","SSR",700,"元素"],
    ["shop-element-pool","background","雨を集める庭","R",180,"元素"],
    ["shop-element-kiln","background","雲を焼く炉","SSR",800,"元素"],
    ["shop-element-vapor","nameDecor","湯気の括弧","R",150,"元素"],
    ["shop-space-scope","icon","ポケット望遠鏡","N",60,"宇宙"],
    ["shop-space-dust","icon","星砂の小瓶","R",160,"宇宙"],
    ["orbit","icon","環の惑星","SR",300,"宇宙"],
    ["quill","icon","流星の羽根","SR",350,"宇宙"],
    ["shop-space-eclipse","icon","金環の渡り鳥","LR",2200,"宇宙"],
    ["shop-space-axis","frame","子午線の輪","R",120,"宇宙"],
    ["shop-space-arc","frame","連星の軌道","SR",380,"宇宙"],
    ["shop-space-lens","frame","大天球儀","UR",1200,"宇宙"],
    ["shop-space-hill","background","星待ちの丘","R",190,"宇宙"],
    ["violet","background","紫紺の天文台","SR",400,"宇宙"],
    ["shop-royal-key","icon","回廊の鍵","N",60,"王宮"],
    ["shop-royal-seal","icon","薔薇の封蝋","R",140,"王宮"],
    ["shop-royal-bell","icon","銀鐘の塔","SR",280,"王宮"],
    ["shop-royal-clock","icon","真夜中の振り子","SSR",650,"王宮"],
    ["crown","icon","星王の冠","UR",1200,"王宮"],
    ["shop-royal-braid","frame","儀礼の組紐","R",120,"王宮"],
    ["shop-royal-arch","frame","尖塔の窓","SR",380,"王宮"],
    ["shop-royal-gate","frame","時の凱旋門","LR",2300,"王宮"],
    ["shop-royal-court","background","白石の中庭","R",190,"王宮"],
    ["ember","background","夕映えの塔","SSR",750,"王宮"],
    ["shop-royal-sash","nameDecor","式典のたすき","R",200,"王宮"],
    ["swan","icon","折り鶴","N",60,"和風"],
    ["shop-wa-fan","icon","青波の扇","R",150,"和風"],
    ["shop-wa-bell","icon","朝顔の風鈴","SR",300,"和風"],
    ["shop-wa-koi","icon","錦のぼり","SSR",650,"和風"],
    ["shop-wa-drum","icon","雲間の祭太鼓","UR",1100,"和風"],
    ["shop-wa-cord","frame","結びの輪","R",120,"和風"],
    ["shop-wa-tide","frame","潮の丸窓","SR",320,"和風"],
    ["shop-wa-lantern","frame","宵の灯籠","SSR",750,"和風"],
    ["shop-wa-bridge","background","風の小橋","R",180,"和風"],
    ["shop-wa-paper","nameDecor","ちぎり和紙","R",130,"和風"],
    ["shop-wa-knot","nameDecor","水引の花","SR",380,"和風"],
    ["shop-cyber-chip","icon","改札チップ","N",50,"サイバー"],
    ["shop-cyber-bot","icon","車掌ロボ","R",120,"サイバー"],
    ["shop-cyber-rail","icon","磁力の切替器","SR",330,"サイバー"],
    ["shop-cyber-train","icon","彗星特急","SSR",700,"サイバー"],
    ["shop-cyber-loop","icon","無限軌道の機関車","LR",2000,"サイバー"],
    ["shop-cyber-port","frame","接続ポート","R",100,"サイバー"],
    ["shop-cyber-network","frame","路線図の光輪","SR",350,"サイバー"],
    ["shop-cyber-switch","frame","分岐する環状線","UR",1300,"サイバー"],
    ["shop-cyber-roof","background","高架下のホーム","R",170,"サイバー"],
    ["shop-cyber-terminus","background","空中終着駅","SSR",600,"サイバー"],
    ["shop-cyber-cursor","nameDecor","発車カーソル","R",100,"サイバー"],
    ["shop-cyber-wire","nameDecor","複線ネオン","SR",400,"サイバー"],
    ["shop-fable-leaf","icon","迷子の若葉","N",60,"幻想"],
    ["shop-fable-mushroom","icon","灯り茸","R",150,"幻想"],
    ["shop-fable-map","icon","寄り道の巻物","SR",300,"幻想"],
    ["shop-fable-moth","icon","地図喰い蛾","SSR",600,"幻想"],
    ["shop-fable-deer","icon","道しるべの鹿","UR",1300,"幻想"],
    ["shop-fable-ivy","frame","若蔓の輪","R",100,"幻想"],
    ["lotus","frame","花の輪舞","R",200,"幻想"],
    ["shop-fable-root","frame","根の門","SSR",780,"幻想"],
    ["shop-fable-path","background","道草の小径","R",180,"幻想"],
    ["grove","background","翡翠の森","UR",1000,"幻想"],
    ["shop-study-nib","icon","青インクのペン先","N",40,"学問"],
    ["shop-study-rule","icon","雲を測る三角定規","R",100,"学問"],
    ["shop-study-flask","icon","夕空のフラスコ","SR",270,"学問"],
    ["shop-study-compass","icon","弧を描く両脚器","SSR",520,"学問"],
    ["shop-study-shelf","icon","自走式の書架","UR",1200,"学問"],
    ["shop-study-margin","frame","青罫の見返し","R",100,"学問"],
    ["shop-study-protractor","frame","分度器の半月","SR",300,"学問"],
    ["shop-study-orrery","frame","可動書架の窓","SSR",650,"学問"],
    ["shop-study-seat","background","水辺の閲覧席","R",170,"学問"],
    ["shop-study-index","nameDecor","索引ラベル","R",120,"学問"],
    ["shop-crystal-salt","icon","潮のかけら","N",60,"結晶"],
    ["gem","icon","深海の結晶","R",180,"結晶"],
    ["shop-crystal-shell","icon","真珠の測深器","SR",320,"結晶"],
    ["shop-crystal-jelly","icon","水晶のクラゲ","SSR",680,"結晶"],
    ["shop-crystal-whale","icon","海晶のクジラ","LR",2400,"結晶"],
    ["shop-crystal-bead","frame","さざ波の数珠","R",130,"結晶"],
    ["ice","frame","氷晶の環","SR",400,"結晶"],
    ["shop-crystal-prism","frame","虹を割る鉱脈","UR",1200,"結晶"],
    ["shop-crystal-shore","background","ガラスの磯","R",190,"結晶"],
    ["shop-crystal-facet","nameDecor","切子の両端","R",170,"結晶"]
  ].map(([id,type,name,rank,price,series])=>({id,type,name,rank,price,series}));
  const accents={"黄色":"#FFD83D","動物":"#FFCF8F","元素":"#FFB56A","宇宙":"#FFE294","王宮":"#FFD382","和風":"#FFE2AD","サイバー":"#6DF6E1","幻想":"#96F1BB","学問":"#FFD296","結晶":"#97F5FE"};
  const series=Object.keys(accents);
  const ranks=['N','R','SR','SSR','UR','LR','EX'];
  function catalog(list,filters={},favorites=[],owned=[]){
    const q=String(filters.q||'').normalize('NFKC').toLowerCase().trim();
    const result=list.filter(x=>(!filters.category||filters.category==='all'||x.type===filters.category)&&(!filters.rank||x.rank===filters.rank)&&(!filters.series||x.series===filters.series)&&(!q||[x.name,x.series,x.rank,types[x.type]||'',x.series==='幻想'?'ファンタジー':x.series==='黄色'?'YELLOW':''].some(v=>v.normalize('NFKC').toLowerCase().includes(q)))&&(!filters.favorite||favorites.includes(x.id))&&(!filters.ownership||(filters.ownership==='owned')===owned.includes(x.id)));
    if(filters.sort==='price')result.sort((a,b)=>a.price-b.price);
    if(filters.sort==='priceDesc')result.sort((a,b)=>b.price-a.price);
    if(filters.sort==='rank')result.sort((a,b)=>ranks.indexOf(b.rank)-ranks.indexOf(a.rank));
    return result;
  }
  const starters=[['star','icon','導きの星'],['moon','icon','月のゆりかご'],['book','icon','知識の書'],['gold','frame','黄金の翼'],['silver','frame','銀の月桂樹'],['blue','frame','蒼の結晶'],['night','background','星降る天文台'],['dawn','background','黎明の空'],['forest','background','月明かりの森']].map(([id,type,name])=>({id,type,name,rank:'N',price:0,series:'初期装備'}));
  const all=[...products,...starters];
  const find=id=>all.find(x=>x.id===id);
  function equipStarter(raw,draft){
    if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('invalid profile');
    const next={...raw};
    for(const [type,id] of Object.entries(draft)){if(!starters.some(x=>x.type===type&&x.id===id))throw Error('not owned');next[type]=id;}
    return next;
  }
  const types={all:'すべて',icon:'アイコン',frame:'フレーム',background:'背景',nameDecor:'名前装飾'};
  const scenes=root?.ManakuruScenes;
  const colors={N:'#dfebff',R:'#8ef3c3',SR:'#84dfff',SSR:'#deb0ff',UR:'#ffda71',LR:'#ffb8a7',EX:'#fff9cc'};
  function toggle(draft,id){
    const item=find(id);
    if(!item)return draft;
    const next={...draft};
    if(next[item.type]===id)delete next[item.type];else next[item.type]=id;
    return next;
  }
  if(typeof module!=='undefined')module.exports={products,toggle,catalog,starters,equipStarter};
  if(!root)return;
  // Construct the artwork only when the shop opens.
  let artwork;
  const svg=s=>`<svg viewBox="-57 -57 114 114" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${s}</svg>`;
  const landscape=(id,animate=false)=>scenes.scenery(id,animate)||`<span class="ys-land" data-scene="${id}"></span>`;
  const nameplate=(id,content)=>`<span class="ys-nameplate">${scenes.trim(id)}${content}</span>`;
  const backing='<circle r="39" fill="url(#gp-ink)"/>';
  const border=id=>artwork.frames[id]?backing+artwork.frames[id]:root.ManakuruGameProfile.rim(id);
  const art=x=>x.type==='nameDecor'?nameplate(x.id,'<span>マナクル</span>'):x.type==='background'?landscape(x.id):svg(x.type==='frame'?border(x.id):'<g transform="scale(1.45)">'+(artwork.icons[x.id]||root.ManakuruGameProfile.icons[x.id])+'</g>');
  function render(parent){
    const gp=root.ManakuruGameProfile,host=document.createElement('section');
    parent.append(host);host.className='ys-panel';
    if(!root.ManakuruShopArt||!scenes){
      host.textContent='ショップの素材を読み込めませんでした。通信環境を確認して再読み込みしてください。';
      return;
    }
    artwork=artwork||root.ManakuruShopArt.create();
    let expanded=false,zoom=false,sample='マナクル';
    let draft={},base,preview=true,page=0,category='all',available,owner=null,favorites=[],filters={},storageError=false;
    const owned=starters.map(x=>x.id); let inventory=false, notice="";
    const favKey=()=> 'manakuru.shop.favorites.v1.'+owner;
    function readFav(){try{const a=JSON.parse(localStorage.getItem(favKey()));return Array.isArray(a)?[...new Set(a.filter(x=>find(x)))]:[];}catch{return [];}}
    function load(){
      sample='マナクル';zoom=false;
      const nextOwner=root.ManakuruStars.owner();
      if(owner!==nextOwner){expanded=false;owner=nextOwner;filters={};category='all';page=0;inventory=false;notice='';}
      favorites=owner?readFav():[];storageError=false;notice='';
      draft={};preview=true;
      try{if(!owner)throw Error();const raw=JSON.parse(localStorage.getItem('manakuru.game.profile.v1.'+owner));if(raw!==null&&(!raw||typeof raw!=='object'||Array.isArray(raw)))throw Error();base=gp.normalize(raw);available=true;}
      catch{base=gp.normalize(null);available=false;}
      draw();
    }
    const btn=(act,html,props='')=>`<button type="button" data-ys="${act}" ${props}>${html}</button>`;
    function draw(activated){
      host.className='ys-panel'+(zoom?' ys-large':'');
      const items=catalog(inventory?starters:products,{...filters,category},favorites,owned),pages=Math.max(1,Math.ceil(items.length/6));page=Math.max(0,Math.min(page,pages-1));
      const opts=(values,current)=>values.map(([v,l])=>`<option value="${v}" ${v===current?'selected':''}>${l}</option>`).join('');
      const esc=v=>String(v||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      const chosen=Object.values(draft).map(find),wear=preview?draft:{};
      // Only a deliberate try-on plays the short highlight, never filtering or paging.
      const light=activated&&preview&&Object.values(wear).includes(activated)&&artwork.lights[activated];
      const fx=light?'<g class="ys-flash ys-'+find(activated).rank+'">'+light+'</g>':'';
      const image=svg(border(wear.frame||base.frame)+(artwork.icons[wear.icon]||gp.icons[wear.icon]||gp.icons[base.icon])+fx);
      const detailsActive=!!(filters.rank||filters.ownership||filters.sort);
      const shown=inventory?starters:products;
      const tally=filters.series?filters.series+' '+shown.filter(x=>x.series===filters.series).length+'点':inventory?'初期装備 9点':'全'+products.length+'点';
      const namePreview=wear.nameDecor?nameplate(wear.nameDecor,`<input aria-label="試着用の名前（保存されません）" maxlength="24" value="${esc(sample)}" placeholder="名前を入力" data-sample="true" autocomplete="off" spellcheck="false">`):'';
      const sum=chosen.reduce((n,x)=>n+x.price,0);
      host.innerHTML=gp.defs+artwork.defs+`<header><div><small>YELLOW　✦　BOUTIQUE</small><h3>星空の商店街</h3></div><span>${inventory?'所持品 · 無料装備':'試着専用 · 参考価格'}</span></header>
      <div class="ys-shop"><div class="ys-tabs">${btn('inventory',inventory?'ショップへ':'所持品 9点')}${Object.keys(types).filter(k=>!inventory||k!=='nameDecor').map(k=>btn(k,types[k],'aria-pressed="'+(k===category)+'"')).join('')}</div>
      <div class="ys-filter">
        <input aria-label="商品検索" type="search" data-filter="q" placeholder="商品を検索" value="${esc(filters.q)}">
        <select aria-label="シリーズ" data-filter="series">${opts([['','全シリーズ'],...[...new Set(inventory?['初期装備']:series)].map(r=>[r,r])],filters.series||'')}</select>
        ${btn('options','条件'+(detailsActive?' ●':'')+(expanded?' ▴':' ▾'),'aria-label="レアリティ・所持状況・並べ替え" aria-expanded="'+expanded+'"')}
        ${btn('favorites','★','aria-label="お気に入りのみ" aria-pressed="'+!!filters.favorite+'"')}
        ${btn('clear','解除','aria-label="検索と絞り込みを解除"')}
      </div>
      <div class="ys-filter ys-details" ${expanded?'':'hidden'}>
        <select aria-label="レアリティ" data-filter="rank">${opts([['','全レア'],...ranks.map(r=>[r,r])],filters.rank||'')}</select>
        <select aria-label="所持状況" data-filter="ownership">${opts([['','所持状況'],['owned','所持済み'],['unowned','未所持']],filters.ownership||'')}</select>
        <select aria-label="並べ替え" data-filter="sort">${opts([['','標準順'],['price','価格↑'],['priceDesc','価格↓'],['rank','レア順']],filters.sort||'')}</select>
      </div>
      <div class="ys-collection" role="status">${tally} · お気に入り ${favorites.length}点</div>
      <div class="ys-products">${items.length?items.slice(page*6,page*6+6).map(x=>'<div class="ys-item">'+btn(x.id,`
        <i>${x.rank}</i>${art(x)}<div><b>${x.name}</b><span>${x.price?x.price.toLocaleString('ja-JP')+' MC':'所持済み'+(base[x.type]===x.id?' · 装備中':'')}</span></div>`,
        `style="--ink:${colors[x.rank]};--accent:${accents[x.series]||'#9abdee'}" data-grade="${x.rank}" title="${x.name}（${x.series}）" aria-pressed="${draft[x.type]===x.id}"`)+btn('fav-'+x.id,favorites.includes(x.id)?'★':'☆',`class="ys-fav" aria-label="${x.name}のお気に入り" aria-pressed="${favorites.includes(x.id)}" ${owner?'':'disabled'}`)+'</div>').join(''):'<p class="ys-empty">該当する商品がありません。条件を変更してください。</p>'}</div>
      <div class="ys-nav">${btn('prev','‹','aria-label="前のページ" '+(page?'':'disabled'))}<span>${page+1} / ${pages}　·　${items.length}点</span>${btn('next','›','aria-label="次のページ" '+(page+1<pages?'':'disabled'))}</div></div>
      <aside><div class="ys-window">${landscape(wear.background||base.background,!!activated&&activated===wear.background)}${image}<div aria-live="polite">${namePreview}
      ${namePreview?'':'<small>'+(preview&&chosen.length?'試着中':available?'現在の装備':'初期装備')+'</small>'}
      <strong>${preview&&chosen.length?chosen.map(x=>x.name).join(' · '):'商品を選んで試着'}</strong>
      <span>${preview&&chosen.length?inventory?'無料装備':'合計 '+sum.toLocaleString('ja-JP')+' MC':inventory?'3種類を組み合わせ可能':'4種類を組み合わせ可能'}</span></div></div>
      <div class="ys-actions">${btn('compare',preview?'元と比較':'試着に戻る',chosen.length?'':'disabled')}${btn('reset','リセット',chosen.length?'':'disabled')}${!inventory?btn('zoom',zoom?'一覧へ':'拡大','aria-pressed="'+zoom+'"'):''}${inventory?btn('equip','装備を保存',available&&chosen.length&&chosen.every(x=>owned.includes(x.id))?'':'disabled'):''}</div></aside>
      <footer role="status" class="${storageError||notice?'ys-message':''}">${storageError?'お気に入りを保存できませんでした。':notice|| (inventory?'無料装備を選び、装備を保存。':namePreview?'名前をタップして試着用の文字を変更できます。保存されません。':'もう一度選ぶと外せます。試着は保存されず、MCも減りません。')}</footer>`;
    }
    host.onclick=e=>{
      const b=e.target.closest('[data-ys]');if(!b||b.disabled)return;
      if(owner!==root.ManakuruStars.owner()){load();return;}
      const a=b.dataset.ys;
      if(a==='zoom'){zoom=!zoom;}
      else if(a==='options'){expanded=!expanded;}
      else if(a==='inventory'){sample='マナクル';zoom=false;expanded=false;inventory=!inventory;storageError=false;filters={};category='all';page=0;draft={};notice='';preview=true;}
      else if(a==='equip'){try{if(!available||!owner||owner!==root.ManakuruStars.owner())throw Error();const key='manakuru.game.profile.v1.'+owner;const raw=JSON.parse(localStorage.getItem(key));const next=equipStarter(raw===null?{}:raw,draft);localStorage.setItem(key,JSON.stringify(next));base=gp.normalize(next);draft={};notice='装備を保存しました。';}catch{notice='保存できませんでした。元の装備を保持しています。';}}
      else if(a.startsWith('fav-')){const id=a.slice(4);if(owner&&owner===root.ManakuruStars.owner()&&find(id)){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem(favKey(),JSON.stringify(next));favorites=next;storageError=false;}catch{storageError=true;}}}
      else if(a==='favorites'){filters.favorite=!filters.favorite;page=0;}
      else if(a==='clear'){expanded=false;filters={};category='all';page=0;}
      else if(Object.prototype.hasOwnProperty.call(types,a)){category=a;page=0;}
      else if(a==='prev'||a==='next')page+=a==='prev'?-1:1;
      else if(a==='compare')preview=!preview;
      else{notice='';if(a==='reset')sample='マナクル';draft=a==='reset'?{}:toggle(draft,a);preview=true;}
      draw(a);
      if(!e.detail)(host.querySelector('[data-ys="'+a+'"]:enabled')||host.querySelector('.ys-products button')||host.querySelector('[data-filter=q]')).focus({preventScroll:true});
    };
    host.onchange=e=>{const k=e.target.dataset.filter;if(!k)return;filters[k]=e.target.value;page=0;draw();host.querySelector(`[data-filter="${k}"]`)?.focus();};
    host.oninput=e=>{
      if(e.target.dataset.sample){sample=e.target.value.slice(0,24);return;}
      if(e.target.dataset.filter!=='q'||e.isComposing)return;const pos=e.target.selectionStart;filters.q=e.target.value;page=0;draw();const input=host.querySelector('[data-filter=q]');input.focus();input.setSelectionRange(pos,pos);};
    host.addEventListener('keydown',e=>{if(e.target.dataset.sample&&e.key==='Enter'&&!e.isComposing){e.preventDefault();e.target.blur();}});
    host.addEventListener('compositionend',e=>{if(e.target.dataset.filter==='q'){filters.q=e.target.value;page=0;draw();host.querySelector('[data-filter=q]').focus();}});
    const sync=e=>{if(owner!==root.ManakuruStars.owner())load();else if(e.key===favKey()){favorites=readFav();draw();}else if(!e.key||e.key==='manakuru.game.profile.v1.'+root.ManakuruStars.owner())load();};
    root.addEventListener('manakuru-stars-changed',load);root.addEventListener('storage',sync);
    load();
    return ()=>{root.removeEventListener('manakuru-stars-changed',load);root.removeEventListener('storage',sync);};
  }
  root.ManakuruShop=Object.freeze({render});
})(typeof window==='undefined'?null:window);
