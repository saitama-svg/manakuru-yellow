const {test}=require('node:test'),a=require('node:assert/strict');
const {products,collectionProgress,goalProgress}=require('../game-shop.js');
test('all ten series total 165',()=>{const p=collectionProgress();a.equal(p.length,10);a.equal(p.reduce((n,x)=>n+x.total,0),165);a.ok(p.every(x=>!x.complete));});
test('completion uses distinct valid owned ids',()=>{const ids=products.filter(x=>x.series===products[0].series).map(x=>x.id);const p=collectionProgress([...ids,...ids,'invalid']);a.equal(p.filter(x=>x.complete).length,1);a.equal(p.reduce((n,x)=>n+x.count,0),ids.length);});
test('goal uses tenths of MC and handles unknown balance',()=>{const x=products[0];a.equal(goalProgress(x.id,[],null).remaining,null);a.equal(goalProgress(x.id,[],x.price*10-1).remaining,.1);a.equal(goalProgress(x.id,[],x.price*10+1).remaining,0);a.equal(goalProgress(x.id,[x.id],0).owned,true);a.equal(goalProgress('invalid'),null);});
