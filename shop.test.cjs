const {test}=require('node:test'),assert=require('node:assert/strict');
const {products,toggle}=require('../game-shop.js');
test('165 distinct preview items and positive sample prices',()=>{
  assert.equal(new Set(products.map(p=>p.id)).size,165);
  assert.ok(products.every(p=>Number.isInteger(p.price)&&p.price>0));
});
test('replace and remove only the chosen type without mutating saved gear',()=>{
  const saved=Object.freeze({icon:'moon',frame:'gold',background:'night'});
  let trial=toggle(saved,'fox');
  trial=toggle(toggle(trial,'ice'),'grove');
  assert.deepEqual(trial,{icon:'fox',frame:'ice',background:'grove'});
  assert.deepEqual(toggle(trial,'fox'),{frame:'ice',background:'grove'});
  assert.equal(toggle(trial,'invalid'),trial);
  assert.equal(saved.icon,'moon');
});
const {catalog}=require('../game-shop.js');
test('catalog combines filters and favorites',()=>{assert.deepEqual(catalog(products,{category:'icon',rank:'SSR',favorite:true},['fox']).map(x=>x.id),['fox']);assert.equal(catalog(products,{q:'白狐'}).length,1);assert.equal(catalog(products,{ownership:'owned'}).length,0);});
test('catalog sorting preserves original order and supports larger catalogs',()=>{const ids=products.map(x=>x.id);const sorted=catalog(products,{sort:'price'});assert.ok(sorted.every((x,i)=>!i||x.price>=sorted[i-1].price));assert.deepEqual(products.map(x=>x.id),ids);assert.equal(catalog(Array.from({length:165},(_,i)=>({...products[i%products.length],id:String(i)}))).length,165);});
const {starters,equipStarter}=require('../game-shop.js');
test('starter inventory is distinct and free',()=>{assert.equal(starters.length,9);assert.equal(new Set([...starters,...products].map(x=>x.id)).size,174);assert.ok(starters.every(x=>x.price===0));});
test('equip preserves existing profile fields',()=>{const raw={icon:'star',badges:['a'],stars:'b'};assert.deepEqual(equipStarter(raw,{icon:'moon',frame:'silver'}),{...raw,icon:'moon',frame:'silver'});assert.equal(raw.icon,'star');});
test('reject unowned and wrong slot and malformed profile',()=>{for(const draft of [{icon:'fox'},{frame:'moon'},{unknown:'star'}])assert.throws(()=>equipStarter({},draft));assert.throws(()=>equipStarter([],{}));});
const {create}=require('../game-shop-art.js');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('all v190 drawings map to one product, all 10 series complete, only UR/LR have lights',()=>{
  const {icons,frames,lights,defs}=create();
  const ids=Object.keys({...icons,...frames});
  assert.equal(new Set(products.map(x=>x.name)).size,165);
  assert.deepEqual(ids.sort(),products.filter(x=>['icon','frame'].includes(x.type)).map(x=>x.id).sort());
  assert.equal(new Set(Object.values(icons)).size,50);
  assert.equal(new Set(Object.values(frames)).size,30);
  assert.equal(products.filter(x=>x.type==='background').length,20);
  assert.equal(new Set(products.map(x=>x.series)).size,10);
  for(const series of new Set(products.map(x=>x.series))){
    for(const [category,n] of [['icon',5],['frame',3],['background',2]])assert.equal(catalog(products,{series,category}).length,n);
  }
  for(const x of products.filter(x=>['icon','frame'].includes(x.type))){
    const svg=(x.type==='frame'?frames:icons)[x.id];
    assert.ok(svg&&!/undefined|NaN|<script|href=|<image/.test(svg));
    for(const [,k] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(defs.includes('id="'+k+'"'));
    assert.equal(!!lights[x.id],['UR','LR'].includes(x.rank));
  }
  assert.equal(catalog(products,{q:'ファンタジー'}).length,catalog(products,{series:'幻想'}).length);
  assert.equal(catalog(products,{q:'yellow'}).length,17);
});
test('1,500 icon + frame pairs keep the background, cannot be saved as free',()=>{
 for(const icon of catalog(products,{category:'icon'}))for(const frame of catalog(products,{category:'frame'})){
   const draft=toggle(toggle({background:'violet'},icon.id),frame.id);
   assert.deepEqual(draft,{icon:icon.id,frame:frame.id,background:'violet'});
   assert.throws(()=>equipStarter({},draft));
 }
});
function fixture(){
  const db=new Map(),events={},host={addEventListener(){},querySelector(){return {focus(){},setSelectionRange(){}}}};
  let owner='guest',fail=false;
  const window={ManakuruStars:{owner:()=>owner},addEventListener:(k,fn)=>events[k]=fn,removeEventListener:k=>delete events[k]};
  const context=vm.createContext({window,document:{createElement:()=>host},localStorage:{getItem:k=>db.get(k)??null,setItem(k,v){if(fail)throw Error('synthetic write failure');db.set(k,v)}}});
  for(const file of ['game-profile.js','game-shop-art.js','game-shop-scenes.js','game-shop.js'])vm.runInContext(source(file),context);
  const cleanup=window.ManakuruShop.render({append(){}});
  return {db,events,host,cleanup,owner:o=>owner=o,fail:f=>fail=f,
    click:ys=>host.onclick({target:{closest:()=>({dataset:{ys}})},detail:1}),
    filter:(filter,value)=>host.onchange({target:{dataset:{filter},value}}),
    html:()=>host.innerHTML,preview:()=>host.innerHTML.split('class="ys-window"')[1].split('class="ys-actions"')[0]};
}
test('shop render path, every product, all pages, highlights, compare, resets and empty states',()=>{
 const {db,click,filter,html,preview}=fixture();
 const ids=[];
 for(let i=1;i<=28;i++){
  assert.ok(html().includes(i+' / 28　·　165点'));
  ids.push(...Array.from(html().matchAll(/data-ys="([^"]+)" style="--ink:/g),m=>m[1]));
  if(i<28)click('next');
 }
 assert.deepEqual(ids,products.map(x=>x.id));
 for(const x of products){
  filter('q',x.name);
  assert.ok(html().includes('data-ys="'+x.id+'"'));
  click(x.id);
  assert.ok(preview().includes(x.name));
  assert.equal(preview().includes('ys-flash'),['icon','frame'].includes(x.type)&&['UR','LR'].includes(x.rank));
  click('compare');assert.ok(preview().includes('現在の装備'));
  click('compare');assert.ok(!preview().includes('ys-flash'));
  click(x.id);assert.ok(!preview().includes('試着中'));
 }
 click('clear');click('options');assert.ok(html().includes('aria-expanded="true"'));
 filter('rank','EX');assert.ok(html().includes('該当する商品がありません'));
 click('clear');click('fox');click('ice');click('violet');
 assert.ok(preview().includes('1,450 MC'));
 click('reset');assert.ok(preview().includes('現在の装備'));
 assert.equal(db.size,0);
});
test('legacy favorites survive, cannot leak across owners, storage failure and inventory save',()=>{
 const {db,events,owner,fail,click,html,cleanup}=fixture();
 const fav='manakuru.shop.favorites.v1.guest',profile='manakuru.game.profile.v1.guest';
 db.set(fav,'["fox","ice","grove"]');events.storage({key:fav});
 click('fav-shop-yellow-lion');assert.deepEqual(JSON.parse(db.get(fav)),['fox','ice','grove','shop-yellow-lion']);
 fail(true);click('fav-ice');assert.ok(html().includes('保存できません'));assert.ok(db.get(fav).includes('ice'));fail(false);
 click('inventory');db.set(profile,'{"badges":["a"],"title":["first-light","solo"]}');click('moon');click('equip');
 assert.deepEqual(JSON.parse(db.get(profile)),{badges:['a'],title:['first-light','solo'],icon:'moon'});
 click('inventory');click('fox');owner('user:QA');click('fav-fox');
 assert.ok(html().includes('お気に入り 0点'));assert.ok(!html().includes('試着中'));assert.equal(db.size,2);
 cleanup();assert.deepEqual(events,{});
});
test('guide, announcement and offline shell are present',()=>{
 const index=source('index.html'),sw=source('sw.js'),ann=JSON.parse(source('announcements.json'));
 assert.ok(index.includes('アイコン50点・枠30点')&&!index.includes('見本12点'));
 assert.ok(index.indexOf('./game-shop-art.js')>=0&&index.indexOf('./game-shop-art.js')<index.indexOf('./game-shop.js'));
 assert.ok(/manakuru-yellow-v\d+/.test(sw)&&sw.includes('./home205.js')&&sw.includes('./game-shop-art.js'));
 assert.ok(ann.announcements.some(x=>x.id==='2026-12-28-v191-observatory'));
});
test('v191 sheets have 20 distinct bounded crops, name ornaments have 15 different SVGs',()=>{
 const {scenes,scenery,trim,decorIds}=require('../game-shop-scenes.js');
 assert.deepEqual([...scenes].sort(),catalog(products,{category:'background'}).map(x=>x.id).sort());
 assert.equal(new Set(scenes.map(x=>scenery(x))).size,20);
 assert.deepEqual([...decorIds].sort(),catalog(products,{category:'nameDecor'}).map(x=>x.id).sort());
 assert.equal(new Set(decorIds.map(trim)).size,15);
 assert.equal(trim('missing'),'');assert.equal(scenery('unknown'),'');
 for(let id of scenes){
  const tag=scenery(id),sheet=tag.match(/href="\.\/([^"]+)"/)[1];
  assert.ok(fs.existsSync(path.join(__dirname,'..',sheet)));
  const [x,y,w,h]=tag.match(/viewBox="([^"]+)"/)[1].split(' ').map(Number);
  assert.ok(x>=0&&y>=0&&x+w<1024&&y+h<1536&&w>500&&h>290);
  assert.ok(source('sw.js').includes(sheet));
  assert.equal(scenery(id,true).includes('ys-shimmer'),['grove','shop-study-library'].includes(id));
  assert.ok(!tag.includes('ys-shimmer'));
 }
});
test('four-way try-on, sample is escaped, discarded on changing owner and never saved',()=>{
 const {click,preview,db,html,host,owner,events}=fixture();
 for(let id of ['fox','ice','violet','shop-space-track'])click(id);
 assert.ok(preview().includes('1,630 MC')&&preview().includes('ys-trim')&&preview().includes('ys-scene'));
 host.oninput({target:{dataset:{sample:'true'},value:'"><b>test</b>'}});
 click('zoom');assert.ok(host.className.includes('ys-large'));
 assert.ok(preview().includes('&quot;&gt;&lt;b&gt;test')&&!preview().includes('<b>test'));
 click('compare');assert.ok(!preview().includes('data-sample'));
 click('compare');click('zoom');assert.equal(db.size,0);
 owner('user:demo');events['manakuru-stars-changed']();click('shop-space-track');
 assert.ok(!preview().includes('test')&&preview().includes('マナクル'));
 click('inventory');assert.ok(!html().includes('data-ys="nameDecor"'));
 assert.throws(()=>equipStarter({},{nameDecor:'shop-space-track'}));assert.equal(db.size,0);
});
test('all 300 combinations of new background and decoration allow one item per slot',()=>{
 for(const a of catalog(products,{category:'background'}))for(const b of catalog(products,{category:'nameDecor'})){
  const trial=toggle(toggle({icon:'fox',frame:'ice'},a.id),b.id);
  assert.deepEqual(trial,{icon:'fox',frame:'ice',background:a.id,nameDecor:b.id});
  assert.equal(toggle(trial,b.id).background,a.id);
 }
});
test('mobile and desktop triggers open the same dialog and return focus after closing',()=>{
 for(const mobile of [false,true]){
  let opened=0,focused='';
  function el(id){
   const handlers={};
   return {handlers,children:[],getClientRects:()=>id===(mobile?'mkGameMobile':'mkGameOpen')?[{}]:[],
    addEventListener:(event,fn)=>handlers[event]=fn,focus:()=>focused=id,append(){},replaceChildren(){},
    setAttribute(){},classList:{},dataset:{}};
  }
  const main=el('main'),hub=el('hub'),controls={mkGameHub:hub,mkGameOpen:el('mkGameOpen'),mkGameMobile:el('mkGameMobile')};
  const others={};hub.querySelector=s=>s==='.gh-main'?main:others[s]??=el(s);
  hub.showModal=()=>{hub.open=true;opened++};hub.close=()=>{hub.open=false;hub.handlers.close()};
  const document={getElementById:id=>controls[id],addEventListener(){},createElement:()=>el('')};
  vm.runInNewContext(source('game-hub.js'),{document,window:{addEventListener(){}},MutationObserver:class{observe(){}}});
  const target=mobile?'mkGameMobile':'mkGameOpen';
  controls[target].handlers.click();controls[target].handlers.click();assert.equal(opened,1);
  assert.equal(hub.dataset.page,'home');hub.close();assert.equal(focused,target);
 }
 assert.ok(source('nav-finder.js').includes("mkGameOpen:'ゲーム 観測所"));
 assert.ok(source('mobile-ui.js').includes('id="mkGameMobile"'));
 assert.ok(source('index.html').includes('ホーム → 知識の観測所'));
 assert.ok(source('home205.js').includes("by('mkGameOpen').click()"));
});
test('v192 extras respect inventory boundaries and theme reset',()=>{
 const {click,filter,host,html,preview,db}=fixture();
 for(const [category,n] of [['title',30],['correctFx',10],['theme',10]]){
  const items=catalog(products,{category});
  assert.equal(items.length,n);
  filter('category',category);
  assert.ok(html().includes('·　'+n+'点'));
  for(const x of items)assert.throws(()=>equipStarter({}, {[category]:x.id}));
  click(items[0].id);
 }
 assert.ok(host.className.includes('ys-themed'));
 click('replay');assert.ok(preview().includes('ys-play'));
 click('compare');assert.ok(!host.className.includes('ys-themed'));
 click('compare');assert.ok(!preview().includes('ys-play'));
 click('reset');assert.ok(!host.className.includes('ys-themed'));
 assert.equal(db.size,0);
});
test('title halves and totals, all seven slots, inventory and user isolation',()=>{
 const {click,filter,preview,html,db,owner,events}=fixture();
 const chosen=[...new Set(products.map(x=>x.type))].map(type=>products.find(x=>x.type===type));
 chosen.forEach(x=>click(x.id));click('zoom');
 const [a,b]=products.filter(x=>x.type==='title');
 filter('ending',b.id);
 assert.ok(preview().includes(a.prefix+'<em>'+b.suffix));
 const sum=chosen.reduce((n,x)=>n+x.price,0);
 assert.ok(preview().includes((sum+b.price).toLocaleString('ja-JP')+' MC'));
 filter('ending',a.id);assert.ok(preview().includes(sum.toLocaleString('ja-JP')+' MC'));
 filter('ending',b.id);owner('next');events['manakuru-stars-changed']();
 click(a.id);assert.ok(preview().includes(a.prefix+'<em>'+a.suffix));
 click('inventory');assert.ok(!html().includes('data-ys="theme"'));assert.equal(db.size,0);
});
test('each effect has a distinct static rendering and a short one-shot replay',()=>{
 const {click,preview,filter}=fixture(),icons=new Set();
 for(const x of products.filter(x=>x.type==='correctFx')){
  click(x.id);assert.ok(preview().includes('ys-play'));
  assert.ok(x.durationMs>=140&&x.durationMs<=220);
  filter('sort','price');assert.ok(!preview().includes('ys-play'));
  icons.add(preview().split('ys-mark')[1].split('</svg>')[0]);
 }
 assert.equal(icons.size,10);
 assert.match(source('game-shop.css'),/prefers-reduced-motion:no-preference/);
 assert.ok(JSON.parse(source('announcements.json')).announcements.some(x=>x.id==='2026-12-28-v194-shop'));
});

test('paid equipment checks both title halves and preserves achievement data',()=>{const {equipOwned}=require('../game-shop.js');const raw={title:['a','b'],badges:['c']};const ids=['fox','shop-yellow-t1','shop-yellow-t2'];assert.throws(()=>equipOwned(raw,{icon:'fox'},[]));assert.throws(()=>equipOwned(raw,{frame:'fox'},ids));assert.throws(()=>equipOwned(raw,{title:'shop-yellow-t1'},ids.slice(0,2),'shop-yellow-t2'));assert.deepEqual(equipOwned(raw,{icon:'fox',title:'shop-yellow-t1'},ids,'shop-yellow-t2'),{...raw,shopGear:{icon:'fox',title:'shop-yellow-t1',titleEnd:'shop-yellow-t2'}});});

test('JST recommendations rotate at midnight, keep prices and contain distinct products',()=>{const {featured}=require('../game-shop.js');const a=featured(Date.parse('2026-12-31T14:59:59Z')),b=featured(Date.parse('2026-12-31T15:00:00Z'));assert.equal(a.month,12);assert.equal(b.month,1);assert.equal(new Set(a.daily.map(x=>x.id)).size,6);assert.notDeepEqual(a.daily,b.daily);assert.ok(b.seasonal.every(x=>x.series==='和風'));assert.ok([...a.daily,...b.seasonal].every(x=>products.includes(x)));});
