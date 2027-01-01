const {test}=require('node:test'),a=require('node:assert/strict');
const {dateOf,monday,prepare,decode,apply,change,offers,inventory,habit,total}=require('../game-missions.js');
const {key}=require('../game-stars.js');
const date=Date.parse('2026-12-28T00:00:00+09:00'),d=dateOf(date);
const ctx={size:20,books:2,due:2,retry:['a-1-1']};
const grade=(n,patch={})=>({mode:'single',id:'a-1-'+n,result:true,book:'b-1-1',...patch});
const batch=n=>Array.from({length:n},(_,i)=>grade(i));
const start=(s=null,t=d,input=ctx)=>prepare(s,t,()=>input);
test('JST boundaries, Monday and New Year preserve the same week',()=>{
  a.equal(dateOf(date-1),d-1);a.equal(monday(d),d);a.equal(monday(d+6),d);
  a.equal(monday(d+7),d+7);
  const s=start();apply(s,[grade(1)]);
  start(s,d+4);a.equal(s.day.answers,0);a.equal(s.week.answers,1);
  start(s,d+7);a.equal(s.week.answers,0);
  a.throws(()=>start(s,d));
});
test('daily 3 of 5 and weekly 5, no double award on reload or re-open',()=>{
  let s=start();a.deepEqual(apply(s,batch(3)),['day']);
  a.equal(total(s.day),3);a.equal(total(s.week),1);
  s=decode(JSON.stringify(s));
  a.deepEqual(apply(s,batch(20).map(e=>({...e,due:true}))),[]);
  a.equal(total(s.week),4);
  start(s,d+1);apply(s,[grade(1)]);
  start(s,d+2);a.deepEqual(apply(s,[grade(1,{book:"b-1-2"})]),['week']);
  a.deepEqual(apply(s,[grade(1)]),[]);
  start(s,d+21);a.deepEqual(s.dayWins,[d]);a.deepEqual(s.weekWins,[d]);
  a.deepEqual(habit(s.active),{days:3,best:3});
});
test('no review prerequisites and tiny deck still allow all five tasks',()=>{
  const s=start(null,d+6,{size:1,books:1,due:0,retry:[]});
  apply(s,Array.from({length:10},()=>grade(1)));
  a.equal(total(s.day),5);a.equal(total(s.week),5);
  a.deepEqual(s.weekWins,[d]);
});
test('only stored grades count, including mock and unsure. No due when disabled',()=>{
  const s=start();
  apply(s,[grade(0,{mode:'other'}),grade(0,{result:null}),grade(0,{id:'bad'})]);
  a.deepEqual(s.active,[]);
  apply(s,[grade(1,{result:'unsure',mode:'multi',due:true}),grade(1,{mode:'mock',due:true}),grade(2,{result:false,reviewDisabled:true,due:true})]);
  a.equal(s.day.answers,3);a.equal(s.day.correct,1);a.equal(s.day.unique.length,2);
  a.equal(s.day.due.length,1);a.equal(s.day.retry.length,1);a.equal(s.day.multi,1);a.equal(s.day.mock,1);
});
test('pending and due questions are distinct, active and available',()=>{
  const pair=['a','b'],id=key(pair),prior={[id]:['2026-12-27',0]};
  const decks=[{id:'A',words:'a\tb\nb\ta'},{id:'B',archived:true,words:'x\ty'}];
  const lookup=()=>({'a\0b':{nextReviewAt:date},'b\0a':{nextReviewAt:date-1}});
  const c=inventory(decks,lookup,key,prior,[],date,150);
  a.deepEqual(c,{size:1,books:1,due:1,retry:[id]});
  decks[0].spacedReviewEnabled=false;
  a.equal(inventory(decks,lookup,key,prior,[],date,150).due,0);
  a.equal(inventory(decks,lookup,key,prior,[grade(1,{due:true})],date,150).due,1);
});
test('2 changes shared per day, no change on completed or invalid goals',()=>{
  const s=start();apply(s,[grade(1)]);
  a.equal(change(s,'day',4,'single'),false);
  a.equal(change(s,'day',1,'fake'),false);
  a.equal(s.changes,0);
  for(const k of ['day','week']){
    const opt=offers(s,k,0)[0];
    a.ok(change(s,k,0,opt[0]));a.equal(new Set(s[k].goals.map(g=>g[0])).size,5);
  }
  a.deepEqual(offers(s,'day',0),[]);a.equal(s.changes,2);
  const old=s.week.goals[0];
  start(s,d+1);a.equal(s.changes,0);a.deepEqual(s.week.goals[0],old);
});
test('damaged progress, goals and reward dates are refused',()=>{
  for(const raw of ['{','{}','null','[]'])a.throws(()=>decode(raw));
  for(const bad of [s=>s.changes=3,s=>s.day.answers=-1,s=>s.day.goals[0][0]='unknown',s=>s.dayWins=[d,d],s=>s.weekWins=[d+1]]){
    const s=start();bad(s);a.throws(()=>decode(JSON.stringify(s)));
  }
});
test('small decks and returning learners receive attainable daily targets',()=>{
 const tiny=start(null,d,{size:1,books:1,due:0,retry:[]});
 a.equal(tiny.day.goals.find(g=>g[0]==='answers')[1],1);
 const s=start();apply(s,[grade(1)]);start(s,d+7);
 a.equal(s.day.goals.find(g=>g[0]==='answers')[1],1);
});
test('review and retry coexist, current goals remain stable',()=>{
 const s=start();a.ok(s.day.goals.some(g=>g[0]==='due'));a.ok(s.day.goals.some(g=>g[0]==='retry'));
 const old=JSON.stringify(s.day.goals);start(s,d,{size:1,books:1,due:0,retry:[]});a.equal(JSON.stringify(s.day.goals),old);
 a.deepEqual(decode(JSON.stringify(s)),s);
});
