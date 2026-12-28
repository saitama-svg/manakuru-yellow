const {test}=require('node:test'),assert=require('node:assert/strict'),{advance}=require('../game-stars.js');
const t=Date.UTC(2026,11,1),D=86400000;
test('first correct only, reverse dedup, due next day',()=>{const s={points:[]},e={pair:['a','b'],result:true};assert.equal(advance(s,{...e,result:'unsure'},t),false);assert(advance(s,e,t));assert.equal(advance(s,{...e,pair:['b','a'],due:true},t+100),false);assert.equal(advance(s,e,t+D),false);assert(advance(s,{...e,due:true},t+D));assert.equal(advance(s,{...e,due:true},t+2*D),false);});
test('disabled review requires 24 hours',()=>{const s={points:[]},e={pair:['a','b'],result:true,reviewDisabled:true};advance(s,e,t);assert.equal(advance(s,e,t+D-1),false);assert(advance(s,e,t+D));});
test('three fixed slots',()=>{const s={points:[]};for(let i=0;i<4;i++)advance(s,{pair:[String(i),'x'],result:true},t);assert.equal(s.points.length,3);});

const {apply,decode,key,done,size,shapes}=require('../game-stars.js');
const fresh=()=>decode(null,null);
const ev=(n,deck)=>({result:true,pair:['example-'+n,'answer-'+n],deck});
const series=n=>Array.from({length:n},(_,i)=>ev(i));
test('legacy reverse pair migrates in order without duplicating content',()=>{
  const v1=JSON.stringify({points:series(3).map((e,i)=>({first:t,key:JSON.stringify(e.pair.slice().sort()),mastered:i!==0}))});
  const s=decode(null,v1);
  assert(!JSON.stringify(s).includes('answer-'));
  assert(apply(s,[{...ev(0),pair:ev(0).pair.reverse(),due:true},ev(3)],t+D));
  assert.equal(s.last,0);
  assert(done(s.maps[0]));assert.equal(s.maps.length,2);
  assert.deepEqual(decode(JSON.stringify(s),v1),s);
});
test('a full white card can be followed by another; duplicate and reverse do not advance',()=>{
  const s=fresh();
  apply(s,series(20),t);
  assert(s.maps.length>=4);
  assert(!done(s.maps[0]));
  assert.equal(apply(s,series(20).map(e=>({...e,pair:e.pair.reverse(),deck:{id:'copy'}})),t+D),false);
  assert.equal(s.maps.flatMap(m=>m.points).length,20);
  apply(s,series(20).map(e=>({...e,due:true})),t+D);
  const str=JSON.stringify(s);
  assert.equal(apply(s,series(20).map(e=>({...e,result:false})),t+2*D),false);
  assert.equal(JSON.stringify(s),str);
});
test('new deck groups and one/two remaining questions',()=>{
  const s=fresh();apply(s,series(3),t);
  const a={id:'a',words:'example-4\tanswer-4'},b={id:'b',words:'example-5\tanswer-5\nexample-6\tanswer-6'};
  apply(s,[ev(4,a),ev(5,b),ev(6,b)],t);
  assert.deepEqual(s.maps.map(size),[3,1,2]);
  assert.notEqual(s.maps[1].deck,s.maps[2].deck);
  assert.equal(apply(s,[ev(4,b)],t),false);
});
test('refuse broken JSON, invalid item types, repeated ids and unsupported versions',()=>{
  const s=fresh();apply(s,series(1),t);
  assert.throws(()=>decode(null,'{'));
  assert.throws(()=>decode('{"version":3}',null));
  const m=s.maps[0];m.points.push(m.points[0]);assert.throws(()=>decode(JSON.stringify(s),null));
  m.points.pop();m.points[0].mastered='false';assert.throws(()=>decode(JSON.stringify(s),null));
});
test('NFC stays compatible; invalid inputs and a day boundary alone never award',()=>{
  assert.equal(key(['a','é']),key([' e\u0301 ','a']));
  const s=fresh();assert(!apply(s,[{result:true,pair:['','a']}],t));
  apply(s,series(1),t+15*3600000-1);
  assert(!apply(s,series(1),t+15*3600000));
  assert(!apply(s,[{...ev(0),reviewDisabled:true,due:true}],t+15*3600000));
});
test('all 13 designs have valid connections and every star is reachable',()=>{
  for(const [,nodes,edges] of shapes){
    const linked=new Set([0]);
    for(let i=0;i<nodes.length;i++) for(const link of edges.split(' ').filter(Boolean)){
      const [a,b]=[...link].map(Number);
      assert(nodes[a]&&nodes[b]&&a!==b);
      if(linked.has(a)||linked.has(b)){linked.add(a);linked.add(b);}
    }
    assert.equal(linked.size,nodes.length);
  }
});
