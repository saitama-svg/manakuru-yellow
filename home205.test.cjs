const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(__dirname + '/../' + file,'utf8');
const home = read('home205.js'), index = read('index.html');
const part = (source, from, to) => source.slice(source.indexOf(from), source.indexOf(to,source.indexOf(from)));
test('all 21 existing navigation choices have a route',()=>{
 const ids = Array.from(part(index,'const NAV_ITEMS=[','];').matchAll(/id:"(\w+)"/g),m=>m[1]);
 const groups = vm.runInNewContext(part(home,'const groups=[','const all=')+'groups');
 assert.equal(ids.length,21);
 const actions = groups.flatMap(g=>g.slice(1)).map(a=>a[0]);
 for(const id of ids) assert.ok(actions.includes(id),id);
});
test('v205 assets are in the offline shell',()=>{
 const sw=read('sw.js');
 for(const filename of ['home205.js','home205.css','home-study205.webp','game-observatory.webp']){
  assert.ok(sw.includes("'./"+filename+"'"));assert.ok(fs.existsSync(__dirname+'/../'+filename));
 }
});
test('reading checkpoint v1/v2 does not delete invalid or changed content',()=>{
 const cp={format:'word-roulette-round-checkpoint',version:2,deckId:'A',problemFingerprint:'X',activeIndices:[0,1],index:1,remainingIndices:[],roundCorrectIndices:[0],roundWrongIndices:[],roundUnsureIndices:[0],studyMode:'normal',showingQuestion:false};
 const ctx={currentDeckId:'A',pairs:[['a','b'],['c','d']],hashText:()=>'X',getRoundCheckpointStorageKey:()=>'cp',localStorage:{getItem:()=>JSON.stringify(cp),removeItem:()=>assert.fail('unexpected removal')}};
 const inspect=vm.runInNewContext(part(index,'function readValidRoundCheckpoint(','function renderRoundCheckpointNotice(')+'readValidRoundCheckpoint',ctx);
 assert.equal(inspect(true).showingQuestion,false);
 cp.roundUnsureIndices=[1];assert.equal(inspect(true),null);
 cp.version=1;delete cp.roundUnsureIndices;assert.equal(inspect(true).index,1);
 cp.deckId='B';assert.equal(inspect(true),null);
 cp.deckId='A';cp.problemFingerprint='Y';assert.equal(inspect(true),null);
});
test('home uses the active deck, ignores future and suspended reviews and never writes goals',()=>{
 const ctx={pairs:['a','b','c'],getCurrentDeck:()=>({id:'A'}),getPairKey:x=>x,spacedState:{a:{nextReviewAt:1},b:{nextReviewAt:0},c:{nextReviewAt:Date.now()+86400000}},isSpacedReviewEnabled:()=>true,live:()=>false,readValidRoundCheckpoint:flag=>{assert.equal(flag,true);return null},dailyGoalDateKey:()=>'today',getDailyGoalStorageKey:()=>'A',getDailyGoalRawProgress:type=>type==='weak'?3:0,localStorage:{getItem:()=>JSON.stringify({version:1,dayKey:'today',type:'weak',targetCount:5})}};
 const model=vm.runInNewContext(part(home,'function model(){','function hero(')+'model',ctx);
 assert.equal(model().due,1);assert.equal(model().goal,5);assert.equal(model().progress,3);
 ctx.isSpacedReviewEnabled=()=>false;assert.equal(model().due,0);
 ctx.localStorage.getItem=()=>null;assert.equal(model().goal,20);
});
