'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const M=require('./mastery226.js');
const box={window:{}};
vm.runInNewContext(fs.readFileSync(__dirname+'/bank226.js','utf8'),box);
const bank=JSON.parse(JSON.stringify(box.window.ManakuruBank226));
const start=Date.parse('2026-12-29T14:59:00Z');
test('64回×3問の形式・章・解説・選択肢を検証',()=>{
 assert.deepEqual(bank.map(c=>c.units.length),[24,20,20]);
 for(const c of bank){
  const ids=new Set();
  for(const u of c.units){
   assert(u.hint&&u.title&&c.chapters[u.chapter]);
   const qs=M.makeTest(c,'unit',u.id);
   assert.equal(qs.length,3);
   for(const q of qs){
    assert(!ids.has(q.id));ids.add(q.id);
    assert(q.prompt&&q.why&&q.choices[q.answer]);
    assert([2,4].includes(q.choices.length));assert.deepEqual([...q.order].sort(),q.choices.map((_,i)=>i));
    assert.equal(new Set(q.choices.map(x=>x.trim())).size,q.choices.length);
   }
  }
  c.chapters.forEach((_,i)=>{
   const qs=M.makeTest(c,'chapter',String(i));
   const units=c.units.filter(u=>u.chapter===String(i));
   assert(units.length);assert.equal(qs.length,units.length*2);
   for(const u of units)assert.equal(qs.filter(q=>q.unitId===u.id).length,2);
  });
  const all=M.makeTest(c,'final');
  assert.equal(all.length,c.units.length);
  assert.equal(new Set(all.map(q=>q.unitId)).size,c.units.length);
  assert(M.grade(all,all.map(q=>({pick:q.answer}))).pass);
 }
});
const items=M.makeTest(bank[0],'final').slice(0,5);
const score=(n,h=0)=>M.grade(items,items.map((q,i)=>({pick:i<n?q.answer:(q.answer+1)%4,hint:i<h})));
const read=v=>M.read({getItem:()=>JSON.stringify(v)},'k');
test('自力80%・ヒント・未回答の区別',()=>{
 assert(score(4).pass);assert(!score(4,1).pass);assert(score(5,1).pass);
 assert.equal(score(4,1).solo,3);assert.equal(score(4,1).help,1);
 assert.throws(()=>M.grade(items,[]));assert.throws(()=>M.grade(items,items.map(()=>({pick:null}))));
});
test('別日判定は日本時間、再受験後も合格記録と最高点を維持',()=>{
 const r=M.update(null,score(5),start);
 assert.equal(M.retention(null),'未測定');
 assert.equal(M.retention(M.update(r,score(4),start+30000),start+30000),'自力で合格');
 const next=M.update(r,score(4),start+60000);
 assert.equal(M.retention(next,start+60000),'別日にも合格');
 assert.equal(M.retention(next,start+60000+7*86400000),'再確認の時期');
 const again=read(M.update(next,score(3,1),start+65000));
 assert.equal(again.passedAt,start);assert.equal(again.best,5);assert.equal(again.runs,3);assert(!again.last.pass);
});
test('解き直し対象は誤答とヒント正解。不正な記録は読み込まない',()=>{
 const r=M.update(null,score(4,1),start);
 r.last.recovered=[...r.last.missed];assert.equal(M.retention(read(r),start),'あと一歩');
 r.last.recovered.push(...r.last.assisted);assert.equal(M.retention(read(r),start),'復習済み・再テストへ');
 assert(!r.last.pass);assert.equal(r.last.solo,3);
 for(const patch of [{at:9e15},{pass:true},{assisted:r.last.missed},{recovered:['x']},{recovered:['x','x']}]){
   assert.throws(()=>read({...r,last:{...r.last,...patch}}));
 }
});
test('自作講座は問題のある章・単元のみ。選択肢別の解説を維持',()=>{
 const d={id:'c',revision:2,chapters:[{title:'A',units:[]},{title:'B',units:[{id:'u',title:'U',blocks:[]}]}]};
 assert.throws(()=>M.fromDraft(d));
 const q={prompt:'1+1',options:[{id:'a',text:'2',feedback:'OK'},{id:'b',text:'3'}],correctId:'a'};
 d.chapters[1].units[0].blocks.push({type:'choice',id:'xyz',data:q});
 const c=M.fromDraft(d);
 assert.deepEqual(c.chapters,['B']);assert.equal(c.id,'draft-c-2');
 assert.equal(M.makeTest(c,'chapter','0')[0].explanations[0],'OK');
 q.options[1].text='2';assert.throws(()=>M.fromDraft(d));
});
