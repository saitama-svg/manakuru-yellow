const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const read = file => fs.readFileSync(__dirname + '/../' + file, 'utf8');
const index = read('index.html'), ui = read('focus206.js');
function part(source,start,end) {
  const a=source.indexOf(start), b=source.indexOf(end,a+1);
  assert.ok(a>=0 && b>a, start);
  return source.slice(a,b);
}
test('graded count and progress count unsure answers once',()=>{
  const model={roundCorrectIndices:[7,3,2], roundUnsureIndices:[3], roundWrongIndices:[9]};
  const x=vm.runInNewContext(part(ui,'function score(){','function render(){')+'score()',model);
  assert.deepEqual([x.yes,x.unsure,x.wrong,x.done],[2,1,1,4]);
});
test('focus sync leaves the reverse pair and answer phase in checkpoint v2, reports failed writes',()=>{
  let data;
  const model={currentDeckId:'test',started:true,roundComplete:false,showingQuestion:false,
    activeIndices:[1,0],remainingIndices:[],index:0,lastIndex:0,pairs:[['海','sea'],['船','ship']],
    roundCorrectIndices:[1],roundUnsureIndices:[1],roundWrongIndices:[],presentationModes:{0:'reverse'},
    currentStreak:0,bestStreak:0,totalAnswered:1,totalCorrect:1,totalWrong:0,
    studyMode:'normal',selectedTag:'',roundStartedAt:0,window:{},hashText:s=>s,
    getRoundCheckpointStorageKey:()=>'round',localStorage:{setItem:(k,s)=>{data=JSON.parse(s)}}};
  const run=()=>vm.runInNewContext(part(index,'function saveRoundCheckpoint(){','function readValidRoundCheckpoint(')+'saveRoundCheckpoint()',model);
  assert.equal(run(),true);
  assert.deepEqual([data.version,data.index,data.showingQuestion,data.presentationModes[0],data.roundUnsureIndices],[2,0,false,'reverse',[1]]);
  model.localStorage.setItem=()=>{throw Error('storage full')};
  assert.equal(run(),false);
});
test('same-position second click is ignored only across phase changes',()=>{
  let click;
  const model={active:true,showingQuestion:true,root:{addEventListener:(n,f)=>{click=f}}};
  vm.runInNewContext(part(ui,'let tap=null;', "document.addEventListener('manakuru:quiz206'"),model);
  const tryClick=(timeStamp,clientX,detail=1)=>{
    let blocked=false;
    click({timeStamp,clientX,clientY:80,detail,target:{closest:s=>s!=='#display'},
      preventDefault(){blocked=true},stopImmediatePropagation(){}});
    return blocked;
  };
  assert.equal(tryClick(1,200),false);
  model.showingQuestion=false;
  assert.equal(tryClick(70,200),true);
  assert.equal(tryClick(72,200,0),false);
  assert.equal(tryClick(95,55),false);
  model.showingQuestion=true;
  assert.equal(tryClick(400,55),false);
});
test('keyboard ignores input, composition, repeats and open dialogs',()=>{
  let handler,dialog=false,stepCount=0,grades=[];
  const model={document:{activeElement:null,querySelector:()=>dialog,body:{classList:{contains:()=>true}},
    getElementById:id=>({style:{display:id==='rouletteView'?'flex':'none'}}),addEventListener:(n,f)=>{handler=f}},
    window:{},index:1,roundComplete:false,showingQuestion:true,step:()=>{stepCount++;model.showingQuestion=false},recordAnswer:v=>grades.push(v)};
  vm.runInNewContext(part(index,'// Enterキーでもルーレットを進める','function forceScrollTop()'),model);
  const key=(key,opts={})=>handler({key,preventDefault(){},...opts});
  key('Enter',{repeat:true});key('Enter',{isComposing:true});key('Enter',{ctrlKey:true});
  model.document.activeElement={tagName:'SELECT',closest:()=>null};key('Enter');
  model.document.activeElement=null;assert.equal(stepCount,0);
  key('Enter');assert.equal(stepCount,1);model.showingQuestion=true;
  model.window.getManakuruShortcutBindings=()=>({reveal:'X',unsure:'K',wrong:'W',correct:'C'});
  key('x');dialog=true;key('w');dialog=false;key('k');
  assert.equal(stepCount,2);assert.deepEqual(grades,['unsure']);
});
test('focus assets are available offline, with guide and announcement',()=>{
  const sw=read('sw.js');
  for(const name of ['focus206.js','focus206.css']){
    assert.ok(read(name).length>0 && sw.includes('./'+name) && index.includes('./'+name));
  }
  assert.ok(index.includes('一問一答の集中モード'));
  assert.ok(JSON.parse(read('announcements.json')).announcements.some(x=>x.id==='2026-12-29-v206-focus'));
});
