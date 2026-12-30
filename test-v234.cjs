const {test}=require('node:test'),a=require('node:assert/strict'),s=require('./game-seasons.js');
test('invalid points fail closed',()=>{for(const points of [-1,1201,Infinity,NaN,40.5,'40'])a.deepEqual(s.available({points,claimed:[],badge:true}),[])});
test('invalid claim records fail closed',()=>{for(const claimed of [null,{},[-1],[31],['1']])a.deepEqual(s.available({points:1200,claimed,badge:true}),[])});
test('all point boundaries and repeated claims',()=>{for(let points=0;points<=1200;points++){const r={points,claimed:[],badge:false};const tiers=s.available(r);a.equal(tiers.length,Math.floor(points/40));a.deepEqual(s.available({...r,claimed:tiers}),[])}});
