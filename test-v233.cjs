const {test}=require('node:test'),a=require('node:assert/strict'),s=require('./game-seasons.js');
test('no server record means no claim',()=>a.deepEqual(s.available(null),[]));
test('threshold and partial claim',()=>{
 a.deepEqual(s.available({points:39,claimed:[]}),[]);
 a.deepEqual(s.available({points:201,claimed:[1,3,4]}),[2,5]);
});
test('cooperative badge is independent of pass and never gives MC',()=>{
 a.deepEqual(s.available({points:0,badge:true,claimed:[]}),[0]);
 a.deepEqual(s.available({points:0,badge:true,claimed:[0]}),[]);
});
test('maximum and replay',()=>{
 const first=s.available({points:1200,badge:true,claimed:[]});
 a.equal(first.length,31);
 a.equal(first.filter(t=>t%5).length,24);
 a.deepEqual(s.available({points:1200,badge:true,claimed:first}),[]);
});
test('separate annual collectible IDs and amounts',()=>{
 const ids=new Set();
 for(let m=0;m<12;m+=2){
  const season=s.seasonAt(Date.UTC(2027,m,1));
  for(const item of s.collection(season)){a.equal(s.reward(item.tier).kind,'item');ids.add(item.id);}
 }
 a.equal(ids.size,36);a.equal(s.reward(1).amount,20);
});
