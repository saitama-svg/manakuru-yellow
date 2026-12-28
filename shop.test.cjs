const {test}=require('node:test'),assert=require('node:assert/strict');
const {products,toggle}=require('../game-shop.js');
test('83 distinct preview items and positive sample prices',()=>{
  assert.equal(new Set(products.map(p=>p.id)).size,83);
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
test('starter inventory is distinct and free',()=>{assert.equal(starters.length,9);assert.equal(new Set([...starters,...products].map(x=>x.id)).size,92);assert.ok(starters.every(x=>x.price===0));});
test('equip preserves existing profile fields',()=>{const raw={icon:'star',badges:['a'],stars:'b'};assert.deepEqual(equipStarter(raw,{icon:'moon',frame:'silver'}),{...raw,icon:'moon',frame:'silver'});assert.equal(raw.icon,'star');});
test('reject unowned and wrong slot and malformed profile',()=>{for(const draft of [{icon:'fox'},{frame:'moon'},{unknown:'star'}])assert.throws(()=>equipStarter({},draft));assert.throws(()=>equipStarter([],{}));});
const {create}=require('../game-shop-art.js');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const source=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
test('all v190 drawings map to one product, all 10 series complete, only UR/LR have lights',()=>{
  const {icons,frames,lights,defs}=create();
  const ids=Object.keys({...icons,...frames});
  assert.equal(new Set(products.map(x=>x.name)).size,83);
  assert.deepEqual(ids.sort(),products.filter(x=>x.type!=='background').map(x=>x.id).sort());
  assert.equal(new Set(Object.values(icons)).size,50);
  assert.equal(new Set(Object.values(frames)).size,30);
  assert.equal(products.filter(x=>x.type==='background').length,3);
  assert.equal(new Set(products.map(x=>x.series)).size,10);
  for(const series of new Set(products.map(x=>x.series))){
    for(const [category,n] of [['icon',5],['frame',3]])assert.equal(catalog(products,{series,category}).length,n);
  }
  for(const x of products.filter(x=>x.type!=='background')){
    const svg=(x.type==='frame'?frames:icons)[x.id];
    assert.ok(svg&&!/undefined|NaN|<script|href=|<image/.test(svg));
    for(const [,k] of svg.matchAll(/url\(#([^)]+)\)/g))assert.ok(defs.includes('id="'+k+'"'));
    assert.equal(!!lights[x.id],['UR','LR'].includes(x.rank));
  }
  assert.equal(catalog(products,{q:'ファンタジー'}).length,catalog(products,{series:'幻想'}).length);
  assert.equal(catalog(products,{q:'yellow'}).length,8);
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
  for(const file of ['game-profile.js','game-shop-art.js','game-shop.js'])vm.runInContext(source(file),context);
  const cleanup=window.ManakuruShop.render({append(){}});
  return {db,events,host,cleanup,owner:o=>owner=o,fail:f=>fail=f,
    click:ys=>host.onclick({target:{closest:()=>({dataset:{ys}})},detail:1}),
    filter:(filter,value)=>host.onchange({target:{dataset:{filter},value}}),
    html:()=>host.innerHTML,preview:()=>host.innerHTML.split('class="ys-window"')[1].split('class="ys-actions"')[0]};
}
test('shop render path, every product, all pages, highlights, compare, resets and empty states',()=>{
 const {db,click,filter,html,preview}=fixture();
 const ids=[];
 for(let i=1;i<=14;i++){
  assert.ok(html().includes(i+' / 14　·　83点'));
  ids.push(...Array.from(html().matchAll(/data-ys="([^"]+)" style="--ink:/g),m=>m[1]));
  if(i<14)click('next');
 }
 assert.deepEqual(ids,products.map(x=>x.id));
 for(const x of products){
  filter('q',x.name);
  assert.ok(html().includes('data-ys="'+x.id+'"'));
  click(x.id);
  assert.ok(preview().includes(x.name));
  assert.equal(preview().includes('ys-flash'),x.type!=='background'&&['UR','LR'].includes(x.rank));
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
 assert.ok(sw.includes('v190-boutique')&&sw.includes('./game-shop-art.js'));
 assert.ok(ann.announcements.some(x=>x.id==='2026-12-28-v190-boutique'));
});
