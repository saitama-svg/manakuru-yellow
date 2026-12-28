const {test}=require('node:test'),a=require('node:assert/strict'),{evaluate,decode}=require('../game-achievements.js');
test('thresholds and retroactive awards',()=>{a.deepEqual(Object.keys(evaluate({}, {lit:10,mastered:1,completed:1},123)),['first-light','ten-lights','first-review','first-map']);});
test('no loss or duplicate timestamp',()=>{a.deepEqual(evaluate({'first-light':123},{lit:0},456),{'first-light':123});a.equal(evaluate({'first-light':123},{lit:1},456)['first-light'],123);});
test('invalid records rejected',()=>{a.throws(()=>decode('[]'));a.throws(()=>decode('{"x":-1}'));a.deepEqual(decode(null),{});});

const {catalog,groups}=require('../game-catalog.js');
const {apply,readLedger,statsOf,subject}=require('../game-achievements.js');
const {key}=require('../game-stars.js');
const day=86400000, start=Date.parse('2026-12-28T00:05:00+09:00');
const event=(n=1,extra={})=>({mode:'single',result:true,id:key(['q'+n,'a']),book:'abc-1-2',...extra});
function submit(s,offset,...events){return apply(s,{now:start+offset*day,events});}
test('150 stable ids, badges, titles and exact thresholds',()=>{
  a.equal(catalog.length,150);
  for(const k of ['id','badge','name'])a.equal(new Set(catalog.map(d=>d[k])).size,150);
  a.deepEqual(groups.map((_,i)=>catalog.filter(d=>d.group===i).length),[10,25,30,25,20,15,15,10]);
  a.equal(catalog.filter(d=>d.hint).length,5);
  for(const d of catalog){
    a.ok(d.prefix&&d.suffix&&d.condition&&!d.condition.includes('#'));
    a.ok(!evaluate({},{[d.metric]:d.target-1},42)[d.id]);
    a.equal(evaluate({},{[d.metric]:d.target},42)[d.id],42);
  }
});
test('realistic batches can reach every rule without cooperation or guessed grades',()=>{
  const s=readLedger(null),labels=['国語','数学','英語','理科','社会'];
  for(let i=0;i<365;i++){
    const items=Array.from({length:15},(_,j)=>event(j,{book:key(['deck',String((i+j)%20)]),deck:{folder:labels[j%5]},due:true,recovered:true}));
    submit(s,i,...items);
    submit(s,i,...items.map(e=>({...e,mode:'mock'})));
    submit(s,i,...items.map(e=>({...e,mode:'multi'})));
    submit(s,i,event(1,{result:false}),event(2,{result:'unsure'}));
  }
  const stats=statsOf(readLedger(JSON.stringify(s)),{lit:5000,mastered:600,completed:100,both:1,shapes:5});
  const earned=evaluate({},stats,start);
  a.deepEqual(catalog.filter(d=>!earned[d.id]),[]);
  a.ok(!JSON.stringify(s).includes('英語'));
});
test('only a later JST day closes a pending mistake, reverse pairs share identity',()=>{
  const s=readLedger(null);
  submit(s,0,event(1,{result:false}),event(2,{result:'unsure'}),event(1));
  a.equal(s.totals.retry,0);
  submit(s,1,event(1,{id:key(['a','q1'])}),event(1),event(2));
  a.equal(s.totals.retry,1);a.equal(s.totals.sure,1);
  a.equal(statsOf(s,{}).retryDays,1);a.deepEqual(s.pending,{});
});
test('due, recovered and mock grading remain distinct',()=>{
  const s=readLedger(null);
  submit(s,0,event(1,{due:true,result:false}),event(2,{due:true,result:'unsure'}),event(3,{due:true,reviewDisabled:true}));
  submit(s,0,event(1,{recovered:true}),event(1,{recovered:true}));
  a.equal(s.totals.recovered,1);a.equal(s.totals.dueTried,2);a.equal(s.totals.due,0);
  const batch=Array.from({length:5},(_,i)=>event(i,{mode:'mock'}));
  submit(s,1,...batch,event(6,{mode:'mock',result:false}));
  a.equal(s.totals.perfect,0);submit(s,2,...batch);
  a.equal(s.totals.perfect,5);a.equal(s.totals.tests,2);
});
test('week begins Monday JST, active dates merge without inventing activity',()=>{
  const s=readLedger(null);
  for(const i of [-1,0,1,8])submit(s,i,event());
  const stats=statsOf(s,{activeDays:['2026-12-28','2027-01-01']});
  a.equal(stats.days,5);a.equal(stats.weekly,3);
  a.equal(statsOf(readLedger(null),{lit:300}).days,0);
});
test('unknown fields and damaged local data',()=>{
  for(const raw of ['{','[]','{}','null'])a.throws(()=>readLedger(raw));
  const s=readLedger(null);
  a.equal(submit(s,0,event(1,{result:null}),event(2,{mode:'other'})),false);
  s.totals.tests=-1;a.throws(()=>readLedger(JSON.stringify(s)));
  a.equal(subject({folder:'理科',title:'英語で学ぶ'}),3);
  a.equal(subject({title:'高校入試対策'}),-1);
  a.equal(subject({title:'中国語'}),-1);
});

async function fixture(){
  const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
  const listeners={},data=new Map(),refuse=new Set();
  const box={document:{},localStorage:{
    getItem:k=>data.get(k)??null,
    setItem(k,v){if(refuse.has(k))throw Error('quota');data.set(k,v);}
  },Event:class {constructor(type){this.type=type;}},
    ManakuruAccountBridge:{getCurrentUserId:async()=>null},
    addEventListener(k,f){(listeners[k]??=[]).push(f);},
    dispatchEvent(e){for(const f of listeners[e.type]||[])f(e);}
  };
  box.window=box;
  vm.createContext(box);
  for(const name of ['stars','catalog','achievements']){
    vm.runInContext(fs.readFileSync(path.resolve(__dirname,'../game-'+name+'.js'),'utf8'),box);
  }
  await new Promise(resolve=>setImmediate(resolve));
  return {data,refuse,auth:userId=>box.dispatchEvent({type:'manakuru-auth-state-changed',detail:{userId}}),
    grade:(n,result=true)=>box.ManakuruStars.record([{pair:['A'+n,'Q'+n],mode:'single',result}])};
}
const awards='manakuru.game.achievements.v1.',practice='manakuru.game.practice.v1.';
test('guest and accounts keep separate award dates, including v174 records',async()=>{
  const {grade,data,auth}=await fixture();
  data.set(awards+'guest',JSON.stringify({'first-light':42,'future-id':99}));
  grade(1);
  const guest=data.get(awards+'guest');
  a.equal(JSON.parse(guest)['first-light'],42);
  a.equal(JSON.parse(guest)['future-id'],99);
  auth('A');grade(2,false);auth('B');grade(3);auth(null);
  a.equal(data.get(awards+'guest'),guest);
  a.equal(data.get(awards+'user:A'),undefined);
  a.ok(JSON.parse(data.get(awards+'user:B')).solo);
  a.equal(readLedger(data.get(practice+'user:A')).totals.correct,0);
  a.equal(readLedger(data.get(practice+'user:B')).totals.correct,1);
});
test('bad data and quota never replace an unreadable record or cancel stars',async()=>{
  const {grade,data,auth,refuse}=await fixture();
  data.set(practice+'guest','{');grade(1);
  a.equal(data.get(practice+'guest'),'{');
  a.ok(JSON.parse(data.get(awards+'guest'))['first-light']);
  auth('A');data.set(awards+'user:A','[]');grade(2);
  a.equal(data.get(awards+'user:A'),'[]');
  auth('B');refuse.add(awards+'user:B');grade(3);
  a.ok(data.has('manakuru.game.stars.v2.user:B'));
  a.ok(!data.has(awards+'user:B'));
  refuse.clear();auth('B');
  a.ok(JSON.parse(data.get(awards+'user:B')).solo);
});
