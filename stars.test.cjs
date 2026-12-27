const {test}=require('node:test'),assert=require('node:assert/strict'),{advance}=require('../game-stars.js');
const t=Date.UTC(2026,11,1),D=86400000;
test('first correct only, reverse dedup, due next day',()=>{const s={points:[]},e={pair:['a','b'],result:true};assert.equal(advance(s,{...e,result:'unsure'},t),false);assert(advance(s,e,t));assert.equal(advance(s,{...e,pair:['b','a'],due:true},t+100),false);assert.equal(advance(s,e,t+D),false);assert(advance(s,{...e,due:true},t+D));assert.equal(advance(s,{...e,due:true},t+2*D),false);});
test('disabled review requires 24 hours',()=>{const s={points:[]},e={pair:['a','b'],result:true,reviewDisabled:true};advance(s,e,t);assert.equal(advance(s,e,t+D-1),false);assert(advance(s,e,t+D));});
test('three fixed slots',()=>{const s={points:[]};for(let i=0;i<4;i++)advance(s,{pair:[String(i),'x'],result:true},t);assert.equal(s.points.length,3);});
