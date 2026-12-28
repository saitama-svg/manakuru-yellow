const {test}=require('node:test'),assert=require('node:assert/strict');
const {products,toggle}=require('../game-shop.js');
test('12 distinct preview items and positive sample prices',()=>{
  assert.equal(new Set(products.map(p=>p.id)).size,12);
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
test('catalog sorting preserves original order and supports larger catalogs',()=>{const ids=products.map(x=>x.id);const sorted=catalog(products,{sort:'price'});assert.ok(sorted.every((x,i)=>!i||x.price>=sorted[i-1].price));assert.deepEqual(products.map(x=>x.id),ids);assert.equal(catalog(Array.from({length:165},(_,i)=>({...products[i%12],id:String(i)}))).length,165);});
const {starters,equipStarter}=require('../game-shop.js');
test('starter inventory is distinct and free',()=>{assert.equal(starters.length,9);assert.equal(new Set([...starters,...products].map(x=>x.id)).size,21);assert.ok(starters.every(x=>x.price===0));});
test('equip preserves existing profile fields',()=>{const raw={icon:'star',badges:['a'],stars:'b'};assert.deepEqual(equipStarter(raw,{icon:'moon',frame:'silver'}),{...raw,icon:'moon',frame:'silver'});assert.equal(raw.icon,'star');});
test('reject unowned and wrong slot and malformed profile',()=>{for(const draft of [{icon:'fox'},{frame:'moon'},{unknown:'star'}])assert.throws(()=>equipStarter({},draft));assert.throws(()=>equipStarter([],{}));});
