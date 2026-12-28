/* v179 | 試着専用。装備と残高は更新しない。 */
(function(root){
  'use strict';
  const products=[
    ['crown','icon','星王の冠','UR',1200],['fox','icon','月夜の白狐','SSR',650],
    ['orbit','icon','環の惑星','SR',300],['swan','icon','折り鶴','N',60],
    ['gem','icon','深海の結晶','R',180],['quill','icon','流星の羽根','SR',350],
    ['sun','frame','太陽の紋章','SSR',700],['ice','frame','氷晶の環','SR',400],['lotus','frame','花の輪舞','R',200],
    ['violet','background','紫紺の天文台','SR',400],['ember','background','夕映えの塔','SSR',750],['grove','background','翡翠の森','UR',1000]
  ].map(([id,type,name,rank,price])=>({id,type,name,rank,price}));
  const series=['王宮','動物','宇宙','和風','結晶','宇宙','元素','結晶','幻想','宇宙','王宮','幻想'];
  products.forEach((p,i)=>p.series=series[i]);
  const ranks=['N','R','SR','SSR','UR','LR','EX'];
  function catalog(list,filters={},favorites=[],owned=[]){
    const q=String(filters.q||'').normalize('NFKC').toLowerCase().trim();
    const result=list.filter(x=>(!filters.category||filters.category==='all'||x.type===filters.category)&&(!filters.rank||x.rank===filters.rank)&&(!filters.series||x.series===filters.series)&&(!q||[x.name,x.series,x.rank].some(v=>v.normalize('NFKC').toLowerCase().includes(q)))&&(!filters.favorite||favorites.includes(x.id))&&(!filters.ownership||(filters.ownership==='owned')===owned.includes(x.id)));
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
  const types={all:'すべて',icon:'アイコン',frame:'フレーム',background:'背景'};
  const scenes={violet:'night',ember:'dawn',grove:'forest'};
  const colors={N:'#dfebff',R:'#8ef3c3',SR:'#84dfff',SSR:'#deb0ff',UR:'#ffda71'};
  function toggle(draft,id){
    const item=find(id);
    if(!item)return draft;
    const next={...draft};
    if(next[item.type]===id)delete next[item.type];else next[item.type]=id;
    return next;
  }
  if(typeof module!=='undefined')module.exports={products,toggle,catalog,starters,equipStarter};
  if(!root)return;
  const gold='url(#gp-gold)',blue='url(#gp-blue)',silver='url(#gp-silver)';
  const shapes={
    crown:`<path d="M-28-16L-13-4L0-26L13-4L28-16L21 16H-21Z" fill="${gold}" stroke="#fff0a6" stroke-width="1.5"/><path d="M-27-14L-12 10L-21 13ZM27-14L12 10L21 13ZM0-24L7-2L0 7Z" fill="#b66916"/><path d="M-22 15H22V21H-22Z" fill="${gold}"/><path d="M0-7L7 2L0 12L-7 2Z" stroke="#fffbbe" fill="#a23858"/><path d="M0-7V3L-7 2Z" fill="#ff8390"/><g fill="#fffab5"><circle cy="-27" r="3"/><circle cx="-28" cy="-16" r="3"/><circle cx="28" cy="-16" r="3"/></g>`,
    fox:`<path d="M-29-29L-9-16H9L29-29L25-1L31 8L16 15L0 30L-16 15L-31 8L-25-1Z" fill="${silver}"/><path d="M-25-22L-13-14L-22-6ZM25-22L13-14L22-6ZM0-15L5-9L0 1L-5-9Z" fill="#dd4f55"/><path d="M0 26L-12-12L0-3L12-12Z" fill="#fffcf1"/><path d="M-22-3Q-9-1-7 8Q-17 8-22-3M22-3Q9-1 7 8Q17 8 22-3M-5 17H5L0 22Z" fill="#332444"/><path d="M-23 5L-12 11M23 5L12 11" stroke="#d8544d" stroke-width="2"/>`,
    orbit:`<g transform="rotate(-26)"><ellipse rx="36" ry="9" stroke="#ffa35c" stroke-width="3" fill="none"/><circle r="24" fill="${blue}"/><path d="M-22-8Q0 0 22-8M-19 13Q0 20 19 13" stroke="#e7f9ff" stroke-width="4" fill="none"/><path d="M-36 0A36 9 0 0 0 36 0" fill="none" stroke="#ffe28d" stroke-width="5"/><circle cx="25" cy="-21" r="4" fill="#ffe9ad"/></g>`,
    swan:`<path d="M-34-17L-3-5L24-28L14 6L29 13L6 15L-6 27L-11 9L-27-3Z" fill="${silver}"/><path d="M-34-17L-11 9L4 11ZM-6 27L4 11L24-28Z" fill="#6cbfec"/><path d="M4 11L14 6L25 12Z" fill="#ffd172"/>`,
    gem:`<path d="M0-32L23-13L20 14L0 31L-20 14L-23-13Z" stroke="#b9fff9" fill="${blue}"/><path d="M0-32L10-8L-10-8ZM-20 14L-10-8L0 31ZM23-13L10-8L20 14Z" fill="#defdfc"/><path d="M-10-8H10L0 31Z" fill="#1676b6"/><path d="M-10-8H10L0 4Z" fill="#87ffff"/>`,
    quill:`<path d="M-17 19Q-25-23 26-29L19-9L7-3L16-4L6 9L-4 10L0 13Z" fill="${gold}"/><path d="M-23 27L19-22" stroke="#fff9cc" stroke-width="3"/><path d="M-17 12L-12-6L-9 3Z" fill="#c67a20"/>`
  };
  function border(id){
    const [fill,n,path]=id==='sun'?[gold,16,'M0-55L5-43L0-38L-5-43Z']:id==='ice'?[blue,8,'M0-55L7-45L3-38H-3L-7-45ZM11-46L15-40L10-39Z']:['#ffaccd',12,'M0-41Q-16-52-5-53L0-49L5-53Q16-52 0-41'];
    return `<circle r="42" fill="url(#gp-ink)" stroke="${fill}" stroke-width="4"/><circle r="36" fill="none" stroke="${fill}" stroke-dasharray="2 3"/>`+Array.from({length:n},(_,i)=>`<path transform="rotate(${360*i/n})" d="${path}" fill="${fill}" stroke="white" stroke-width=".65"/>`).join('');
  }
  const svg=s=>`<svg viewBox="-57 -57 114 114" aria-hidden="true">${s}</svg>`;
  const landscape=id=>`<span class="ys-land" data-scene="${scenes[id]||id}" data-tone="${id}"></span>`;
  const art=x=>x.type==='background'?landscape(x.id):svg(x.type==='frame'?(x.price?border(x.id):root.ManakuruGameProfile.rim(x.id)):'<g transform="scale(1.38)">'+(shapes[x.id]||root.ManakuruGameProfile.icons[x.id])+'</g>');
  function render(parent){
    const gp=root.ManakuruGameProfile,host=document.createElement('section');
    parent.append(host);host.className='ys-panel';
    let draft={},base,preview=true,page=0,category='all',available,owner=null,favorites=[],filters={},storageError=false;
    const owned=starters.map(x=>x.id); let inventory=false, notice="";
    const favKey=()=> 'manakuru.shop.favorites.v1.'+owner;
    function readFav(){try{const a=JSON.parse(localStorage.getItem(favKey()));return Array.isArray(a)?[...new Set(a.filter(x=>find(x)))]:[];}catch{return [];}}
    function load(){
      const nextOwner=root.ManakuruStars.owner();
      if(owner!==nextOwner){owner=nextOwner;filters={};category='all';page=0;inventory=false;notice='';}
      favorites=owner?readFav():[];storageError=false;
      draft={};preview=true;
      try{if(!owner)throw Error();const raw=JSON.parse(localStorage.getItem('manakuru.game.profile.v1.'+owner));if(raw!==null&&(!raw||typeof raw!=='object'||Array.isArray(raw)))throw Error();base=gp.normalize(raw);available=true;}
      catch{base=gp.normalize(null);available=false;}
      draw();
    }
    const btn=(act,html,props='')=>`<button type="button" data-ys="${act}" ${props}>${html}</button>`;
    function draw(){
      const items=catalog(inventory?starters:products,{...filters,category},favorites,owned),pages=Math.max(1,Math.ceil(items.length/6));page=Math.max(0,Math.min(page,pages-1));
      const opts=(values,current)=>values.map(([v,l])=>`<option value="${v}" ${v===current?'selected':''}>${l}</option>`).join('');
      const esc=v=>String(v||'').replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
      const chosen=Object.values(draft).map(find),wear=preview?draft:{};
      const image=svg((wear.frame?(owned.includes(wear.frame)?gp.rim(wear.frame):border(wear.frame)):gp.rim(base.frame))+(shapes[wear.icon]||gp.icons[wear.icon]||gp.icons[base.icon]));
      const sum=chosen.reduce((n,x)=>n+x.price,0);
      host.innerHTML=gp.defs+`<header><div><small>YELLOW　✦　BOUTIQUE</small><h3>星空の商店街</h3></div><span>${inventory?'所持品 · 無料装備':'試着専用 · 参考価格'}</span></header>
      <div class="ys-shop"><div class="ys-tabs">${btn('inventory',inventory?'ショップへ':'所持品 9点')}${Object.keys(types).map(k=>btn(k,types[k],'aria-pressed="'+(k===category)+'"')).join('')}</div>
      <div class="ys-filter"><input aria-label="商品検索" data-filter="q" placeholder="商品名・シリーズ検索" value="${esc(filters.q)}"><select aria-label="レアリティ" data-filter="rank">${opts([['','全レア'],...ranks.map(r=>[r,r])],filters.rank||'')}</select><select aria-label="シリーズ" data-filter="series">${opts([['','全シリーズ'],...[...new Set(inventory?['初期装備']:series)].map(r=>[r,r])],filters.series||'')}</select><select aria-label="所持状況" data-filter="ownership">${opts([['','全商品'],['owned','所持済み'],['unowned','未所持']],filters.ownership||'')}</select><select aria-label="並べ替え" data-filter="sort">${opts([['','標準順'],['price','価格↑'],['priceDesc','価格↓'],['rank','レア順']],filters.sort||'')}</select>${btn('favorites','★ お気に入り','aria-pressed="'+!!filters.favorite+'"')}${btn('clear','解除')}</div>
      <div class="ys-collection">${inventory?'初期装備 9/9':'見本の収集 0/12'} · ${filters.series?filters.series+' '+(inventory?starters:products).filter(x=>x.series===filters.series&&owned.includes(x.id)).length+'/'+(inventory?starters:products).filter(x=>x.series===filters.series).length:'お気に入り '+favorites.length+'点'}${storageError?' · 保存できませんでした':''}</div>
      <div class="ys-products">${items.length?items.slice(page*6,page*6+6).map(x=>'<div class="ys-item">'+btn(x.id,`
        <i>${x.rank}</i>${art(x)}<div><b>${x.name}</b><span>${x.price?x.price.toLocaleString('ja-JP')+' MC':'所持済み'+(base[x.type]===x.id?' · 装備中':'')}</span></div>`,
        `style="--ink:${colors[x.rank]}" aria-pressed="${draft[x.type]===x.id}"`)+btn('fav-'+x.id,favorites.includes(x.id)?'★':'☆',`class="ys-fav" aria-label="${x.name}のお気に入り" aria-pressed="${favorites.includes(x.id)}" ${owner?'':'disabled'}`)+'</div>').join(''):'<p class="ys-empty">該当する商品がありません。条件を変更してください。</p>'}</div>
      <div class="ys-nav">${btn('prev','‹','aria-label="前のページ" '+(page?'':'disabled'))}<span>${page+1} / ${pages}　·　${items.length}点</span>${btn('next','›','aria-label="次のページ" '+(page+1<pages?'':'disabled'))}</div></div>
      <aside><div class="ys-window">${landscape(wear.background||base.background)}${image}<div aria-live="polite">
      <small>${preview&&chosen.length?'試着中':available?'現在の装備':'初期装備'}</small>
      <strong>${preview&&chosen.length?chosen.map(x=>x.name).join(' · '):'商品を選んで試着'}</strong>
      <span>${preview&&chosen.length?inventory?'無料装備':'合計 '+sum.toLocaleString('ja-JP')+' MC':'3種類を組み合わせ可能'}</span></div></div>
      <div class="ys-actions">${btn('compare',preview?'元と比較':'試着に戻る',chosen.length?'':'disabled')}${btn('reset','リセット',chosen.length?'':'disabled')}${inventory?btn('equip','装備を保存',available&&chosen.length&&chosen.every(x=>owned.includes(x.id))?'':'disabled'):''}</div></aside>
      <footer>${notice|| (inventory?'無料装備を選び、装備を保存。':'もう一度選ぶと外せます。試着は保存されず、MCも減りません。')}</footer>`;
    }
    host.onclick=e=>{
      const b=e.target.closest('[data-ys]');if(!b||b.disabled)return;
      const a=b.dataset.ys;
      if(a==='inventory'){inventory=!inventory;filters={};category='all';page=0;draft={};notice='';preview=true;}
      else if(a==='equip'){try{if(!available||!owner||owner!==root.ManakuruStars.owner())throw Error();const key='manakuru.game.profile.v1.'+owner;const raw=JSON.parse(localStorage.getItem(key));const next=equipStarter(raw===null?{}:raw,draft);localStorage.setItem(key,JSON.stringify(next));base=gp.normalize(next);draft={};notice='装備を保存しました。';}catch{notice='保存できませんでした。元の装備を保持しています。';}}
      else if(a.startsWith('fav-')){const id=a.slice(4);if(owner&&find(id)){const next=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];try{localStorage.setItem(favKey(),JSON.stringify(next));favorites=next;storageError=false;}catch{storageError=true;}}}
      else if(a==='favorites'){filters.favorite=!filters.favorite;page=0;}
      else if(a==='clear'){filters={};category='all';page=0;}
      else if(Object.hasOwn(types,a)){category=a;page=0;}
      else if(a==='prev'||a==='next')page+=a==='prev'?-1:1;
      else if(a==='compare')preview=!preview;
      else{draft=a==='reset'?{}:toggle(draft,a);preview=true;}
      draw();
      if(!e.detail)(host.querySelector('[data-ys="'+a+'"]:enabled')||host.querySelector('.ys-products button')||host.querySelector('[data-filter=q]')).focus({preventScroll:true});
    };
    host.onchange=e=>{const k=e.target.dataset.filter;if(!k)return;filters[k]=e.target.value;page=0;draw();host.querySelector(`[data-filter="${k}"]`)?.focus();};
    host.oninput=e=>{if(e.target.dataset.filter!=='q'||e.isComposing)return;const pos=e.target.selectionStart;filters.q=e.target.value;page=0;draw();const input=host.querySelector('[data-filter=q]');input.focus();input.setSelectionRange(pos,pos);};
    host.addEventListener('compositionend',e=>{if(e.target.dataset.filter==='q'){filters.q=e.target.value;page=0;draw();host.querySelector('[data-filter=q]').focus();}});
    const sync=e=>{if(e.key===favKey()){favorites=readFav();draw();}else if(!e.key||e.key==='manakuru.game.profile.v1.'+root.ManakuruStars.owner())load();};
    root.addEventListener('manakuru-stars-changed',load);root.addEventListener('storage',sync);
    load();
    return ()=>{root.removeEventListener('manakuru-stars-changed',load);root.removeEventListener('storage',sync);};
  }
  root.ManakuruShop=Object.freeze({render});
})(typeof window==='undefined'?null:window);
