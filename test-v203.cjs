const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const html=fs.readFileSync(__dirname+'/star-link.html','utf8');
const src=html.match(/function gain\(.*?\nconst score=.*?;/s)[0]+'\n'+html.match(/let lastGroups=.*?\nfunction start/s)[0].replace(/\nfunction start$/,'');
const ctx=vm.createContext({});vm.runInContext(src+'\nglobalThis.api={gain,score,selectGroup};',ctx);const {score,selectGroup}=ctx.api;
test('all 192 scoring combinations',()=>{for(let n=0;n<64;n++)for(let m=0;m<3;m++){let a=Array.from({length:6},(_,i)=>!!(n&(1<<i)));let expected=a.filter(Boolean).length*2+a.slice(3).filter((v,i)=>v&&!a[i]).length+Number(a[m+3]);assert.equal(score(a,m),expected);assert.ok(expected<=13);}});
test('3000 draws: distinct, no consecutive repeats, correct course',()=>{const h=[0,1,2,6,7,8,9];for(let mode=0;mode<3;mode++){let prev=[];for(let i=0;i<1000;i++){let a=selectGroup(mode,false);assert.equal(new Set(a).size,3);assert.ok(a.every(x=>Number.isInteger(x)&&x>=0&&x<14&&!prev.includes(x)));assert.ok(mode===1?a.every(x=>h.includes(x)):mode===2?a.every(x=>!h.includes(x)):a.some(x=>h.includes(x))&&a.some(x=>!h.includes(x)));prev=a;}}});
