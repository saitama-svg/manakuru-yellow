const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const source=fs.readFileSync(path.join(__dirname,'../progression.js'),'utf8');
function setup({storage=new Map(),decks=[],completed=[],day='2026-12-27'}={}){
 const nodes=new Map();
 const node=id=>{if(!nodes.has(id))nodes.set(id,{style:{setProperty(){}},setAttribute(){},replaceChildren(){},append(){},classList:{toggle(){}}});return nodes.get(id)};
 const window={MANAKURU_RANKING:{completedCourseKeys:()=>completed},addEventListener(){}};
 const context={window,document:{getElementById:node,addEventListener(){},createElement:()=>({})},localStorage:{getItem:k=>storage.get(k)??null},STORAGE_PREFIX:'test',dailyGoalDateKey:()=>day,deckLibrary:decks,getDeckStatsStorageKey:id=>'stats:'+id,writeAndVerifyStorage:(k,v)=>(storage.set(k,v),true),hashText:t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=Math.imul(h^t.charCodeAt(i),16777619);return(h>>>0).toString(16)},console};
 vm.runInNewContext(source,context);return {xp:window.ManakuruXP,storage,node,state:()=>JSON.parse(storage.get('test:progression-v1')||'null')};
}
const e=(pair=['a','b'],result=true,extra={})=>({pair,result,...extra});
test('base XP and reversed direction repeat multiplier',()=>{const s=setup();s.xp.award([e(),e(['b','a']),e(),e(),e()],{});assert.equal(s.state().total,120);});
test('unsure and wrong retain fractional XP',()=>{const s=setup();s.xp.award([e(['a','b'],'unsure'),e(['a','b'],false)],{});assert.equal(s.state().total,36);});
test('recovery and best bonuses limited per day',()=>{const s=setup();s.xp.award([e(undefined,true,{recovered:true,best:true,due:true}),e(undefined,true,{recovered:true,best:true})],{});assert.equal(s.state().total,530);});
test('day rollover resets repeat count',()=>{const s=setup();s.xp.award([e(),e()],{});const n=setup({storage:s.storage,day:'2026-12-28'});n.xp.award([e()],{});assert.equal(n.state().total,130);});
test('legacy 50 percent only once',()=>{const storage=new Map([['stats:d',JSON.stringify({items:{a:{correct:4,unsureCorrect:1,wrong:2}}})]]);const options={storage,decks:[{id:'d'}],completed:['c']};const s=setup(options);assert.equal(s.state().total,600);assert.equal(setup(options).state().total,600);});
test('new course completion only once',()=>{const completed=[];const s=setup({completed});completed.push('c');s.xp.courses();s.xp.courses();assert.equal(s.state().total,1000);});
test('level 2 at 80 XP',()=>{const s=setup();s.xp.award(Array.from({length:16},(_,i)=>e([String(i),'b'])),{});assert.equal(s.node('xpLevel').textContent,'Lv.2');});
test('MC repeat and reversed direction',()=>{const s=setup();s.xp.award([e(),e(['b','a']),e(),e(),e()],{});assert.equal(s.state().coin,48);});
test('MC legacy only once',()=>{const storage=new Map([['stats:d',JSON.stringify({items:{a:{correct:4,unsureCorrect:1,wrong:2}}})]]);const options={storage,decks:[{id:'d'}],completed:['c']};assert.equal(setup(options).state().coin,285);assert.equal(setup(options).state().coin,285);});
test('MC recovery and due once daily',()=>{const s=setup();s.xp.award([e(undefined,true,{recovered:true,due:true}),e(undefined,true,{recovered:true,due:true})],{});assert.equal(s.state().coin,112);});
test('MC level reward',()=>{const s=setup();s.xp.award(Array.from({length:16},(_,i)=>e([String(i),'b'])),{});assert.equal(s.state().coin,520);});
test('MC course once',()=>{const completed=[];const s=setup({completed});completed.push('c');s.xp.courses();s.xp.courses();assert.equal(s.state().coin,700);});
