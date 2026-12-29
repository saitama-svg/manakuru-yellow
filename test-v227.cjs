const test=require('node:test'),a=require('node:assert/strict'),M=require('./mastery226'),R=require('./review227');
const bank=[{id:'c',title:'講座',chapters:['章'],units:[{id:'u',title:'単元',chapter:'0'}]}];const now=Date.parse('2026-12-30T00:00:00Z');
const key='manakuru.assessment226.v1.user%3Aa.c.unit.u';
function storage(row){return {getItem:k=>k===key?JSON.stringify(row):null}}
const score={total:3,solo:3,help:0,assisted:[],missed:[],pass:true};
test('合格7日後',()=>{let s=storage(M.update(null,score,now));a.equal(R.entries(s,'user:a',bank,M,now).items[0].ready,false);a.equal(R.entries(s,'user:a',bank,M,now+7*86400000).items[0].ready,true)});
test('誤答は当日',()=>{let s=storage(M.update(null,{...score,solo:2,missed:['q'],pass:false},now));a.equal(R.entries(s,'user:a',bank,M,now).items[0].pending,1);a.equal(R.entries(s,'user:a',bank,M,now).items[0].ready,true)});
test('別利用者は非表示',()=>a.equal(R.entries(storage(M.update(null,score,now)),'user:b',bank,M,now).items.length,0));
test('別日合格14日後',()=>{let row=M.update(M.update(null,score,now),score,now+86400000);a.equal(R.entries(storage(row),'user:a',bank,M,now).items[0].due,M.day(now)+15)});
test('破損記録は読み飛ばす',()=>a.equal(R.entries(storage({bad:true}),'user:a',bank,M,now).errors,1));
