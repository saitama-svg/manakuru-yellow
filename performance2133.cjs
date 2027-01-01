const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const s=fs.readFileSync(require('path').join(__dirname,'../index.html'),'utf8');
const ctx=vm.createContext({});vm.runInContext(s.slice(s.indexOf('function libraryDeckSort('),s.indexOf('function libraryDeckMatchesQuery(')),ctx);
vm.runInContext(`const decks=Array.from({length:300},(_,i)=>({id:String(i),folder:String(i%7),archived:i%3===0,sortOrder:i%13,updatedAt:i,title:'Deck '+i,words:'a\\tb\\n c\\td'}));`,ctx);
assert.equal(vm.runInContext('libraryDeckWordCount(decks[0])',ctx),2);
assert.equal(vm.runInContext('decks[0].words="x";libraryDeckWordCount(decks[0])',ctx),1);
assert.equal(vm.runInContext(`(()=>{const p=libraryGroupIndex2133(decks);return decks.every(d=>{const old=decks.filter(x=>x.folder===d.folder&&(x.archived===true)===(d.archived===true)).sort(libraryDeckSort);return p.get(d).index===old.indexOf(d)&&p.get(d).total===old.length})})()`,ctx),true);
assert.equal(vm.runInContext('libraryDeckWordCount(null)',ctx),0);
// Check actual memoization with the v2362 summary provider and its legacy fallback.
const code=s.slice(s.indexOf('const reviewNow=Date.now()'),s.indexOf('window.Design2362?.summary(current,countsFor)'));
for(const mode of ['design','fallback','missing']){
 const calls=[],record=(name,deck,time)=>{calls.push([name,deck,time]);return {due:deck.due}};
 const window=mode==='missing'?{}:{Design2362:{reviews:(d,t)=>mode==='design'?record('design',d,t):undefined}};
 const counts=vm.runInNewContext(code+'\ncountsFor',{window,getDeckSpacedCounts:(d,t)=>record('legacy',d,t)});
 const first={due:2},second={due:3};
 const value=counts(first);
 assert.equal(value.due,2);assert.equal(counts(first),value);
 assert.equal(counts(second).due,3);assert.equal(counts(first),value);
 assert.equal(calls.length,2);
 assert.equal(calls[0][0],mode==='design'?'design':'legacy');
 assert.equal(calls[0][1],first);assert.equal(calls[1][1],second);
 assert.ok(Number.isFinite(calls[0][2]));assert.equal(calls[0][2],calls[1][2]);
}
console.log('deck sort, grouping, word count and review cache passed');
