// Run with node --test test-v2254.cjs using Node 18 or newer.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {route,validate,createStore}=require('./course225.js');
const sample=()=>structuredClone(require('./course225-example.json'));
const blocks=c=>c.chapters[0].units[0].blocks;
function path(c,answer){
  const replies=new Map();
  if(answer)replies.set('q1',{id:answer});
  return route(c,replies).pages.map(({b})=>b.id);
}
test('既存の並び順で進む',()=>{
  const c=sample();
  delete blocks(c)[1].branches;
  assert.deepEqual(path(c),['intro','q1','hint','end']);
});
test('未回答なら先の分岐を表示しない',()=>{
  const c=sample();
  assert.equal(route(c,new Map()).waiting,true);
  assert.deepEqual(path(c),['intro','q1']);
});
test('誤答と正答で進む先を変え、選び直しで再計算する',()=>{
  const c=sample();
  assert.deepEqual(path(c,'a'),['intro','q1','hint','end']);
  assert.deepEqual(path(c,'b'),['intro','q1','end']);
  assert.deepEqual(path(c),['intro','q1']);
});
test('個別設定を共通設定より優先して別の単元に進む',()=>{
  const c=sample(),q=blocks(c)[1];
  delete q.branches.b;
  q.next='end';
  c.chapters[0].units.push({id:'unit2',title:'次',blocks:[{id:'u2-step',type:'text',data:{text:'続き'}}]});
  assert.deepEqual(validate(c),[]);
  assert.deepEqual(path(c,'b'),['intro','q1','end','u2-step']);
  assert.deepEqual(path(c,'a'),['intro','q1','hint','end','u2-step']);
  q.branches.b='u2-step';
  assert.ok(validate(c).length);
});
test('循環と存在しない行き先を拒否する',()=>{
  for(const target of ['none','q1']){
    const c=sample();
    blocks(c)[2].next=target;
    assert.ok(validate(c).length);
    assert.throws(()=>path(c,'a'));
  }
});
test('解説付き教材を再読込でき、不正な変更では上書きしない',()=>{
  const c=sample(),o=blocks(c)[1].data.options[0];
  const db=new Map(),store=createStore({getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v)},'test');
  o.feedback='図'.repeat(600);
  store.saveCourse(c);
  c.revision++;
  for(const bad of ['図'.repeat(601),[],false]){
    o.feedback=bad;
    assert.throws(()=>store.saveCourse(c));
  }
  assert.equal(blocks(store.read().courses[0])[1].data.options[0].feedback,'図'.repeat(600));
});
