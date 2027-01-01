const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),vm=require('vm');
const source=fs.readFileSync(__dirname+'/announcements.js','utf8');const data=JSON.parse(fs.readFileSync(__dirname+'/announcements.json','utf8'));
function boot(saved){let raw=saved?JSON.stringify(saved):null;const ctx={URL,console,window:{location:{href:'https://example.org/app/'}},localStorage:{getItem:()=>raw,setItem:(_,v)=>raw=v},document:{readyState:'loading',addEventListener(){},querySelectorAll:()=>[],querySelector:()=>null,getElementById:()=>null},fetch:async path=>({ok:true,json:async()=>path.includes('featured')?{announcements:[]}:path.includes('shared-sets')?{sets:[]}:data})};vm.createContext(ctx);vm.runInContext(source.replace(/\}\)\(\);\s*$/, 'globalThis.api={initialize,unreadNotices,latestNotices,collectNotices,noticePage,markRead};})();'),ctx);return {api:ctx.api,state:()=>JSON.parse(raw)};}
test('new device does not receive old update alerts',async()=>{const b=boot();await b.api.initialize();assert.equal(b.api.unreadNotices().length,0);assert.equal(b.api.noticePage().shown.length,Math.min(3,b.api.latestNotices().length));});
test('existing device receives one summary, retains read ids',async()=>{const b=boot({dismissedIds:['old'],lastSharedSetIds:[]});await b.api.initialize();assert.equal(b.api.unreadNotices().length,b.api.latestNotices().length); assert.ok(b.api.unreadNotices().some(n=>n.id==='2026-12-28-v199.1-summary'));assert.ok(b.state().dismissedIds.includes('old'));assert.ok(b.api.collectNotices().length>=71);});
test('all summarized updates previously read means no new summary alert',async()=>{const b=boot({dismissedIds:data.announcements.find(n=>n.id==='2026-12-28-v199.1-summary').replaces,lastSharedSetIds:[]});await b.api.initialize();assert.ok(!b.api.unreadNotices().some(n=>n.id==='2026-12-28-v199.1-summary')); assert.equal(b.api.unreadNotices().length,b.api.latestNotices().length-1);});
test('new same-day announcement remains visible after migration',async()=>{data.announcements.unshift({id:'new',date:'2026-12-28',type:'update',title:'new'});const b=boot({compactInitialized:true,dismissedIds:['2026-12-28-v199.1-summary'],lastSharedSetIds:[]});await b.api.initialize();assert.ok(b.api.unreadNotices().some(n=>n.id==='new'));data.announcements.shift();});

test('digest groups by topic without dropping source ids or reading important entries',async()=>{
 const additions=Array.from({length:100},(_,i)=>({id:'jan-'+i,date:'2027-01-02',topic:'topic-'+(i%6),title:'release '+i}));
 additions.push({id:'urgent',type:'important',date:'2027-01-02',title:'urgent'});
 data.announcements.unshift(...additions);
 try {
   const b=boot({compactInitialized:true,dismissedIds:['retained'],lastSharedSetIds:[]});
   await b.api.initialize();
   const {normal,shown,remaining,urgent}=b.api.noticePage();
   assert.equal(normal.filter(n=>n.id.startsWith('jan-')).length,100);
   assert.equal(shown.length,3);
   const groups=[...shown,...remaining].filter(n=>n.id.startsWith('jan-'));
   assert.deepEqual(groups.map(n=>n.id),Array.from({length:6},(_,i)=>'jan-'+i));
   assert.equal(urgent.length,1);
   b.api.markRead(normal);
   assert.equal(b.api.unreadNotices().length,1);
   assert.equal(b.api.unreadNotices()[0].id,'urgent');
   assert.ok(b.state().dismissedIds.includes('retained'));
   b.api.markRead(urgent);
   assert.equal(b.api.unreadNotices().length,0);
   assert.equal(b.api.collectNotices().length,data.announcements.length);
 } finally {data.announcements.splice(0,additions.length);}
});
test('new sets share one row, history-only patches never light the bell',async()=>{
 const b=boot({compactInitialized:true,dismissedIds:data.announcements.map(n=>n.id),lastSharedSetIds:[],
  autoAnnouncements:[{id:'oldfix',type:'update',date:'2027-01-04',historyOnly:true},
    ...['A','B'].map(id=>({id,type:'new-sets',source:'automatic',items:[id],date:'2027-01-03'}))]});
 await b.api.initialize();
 const page=b.api.noticePage();
 assert.equal(page.normal.length,2);
 assert.equal(page.shown.length,1);
 assert.equal(page.shown[0].items.length,2);
 b.api.markRead(page.normal);
 assert.equal(b.api.unreadNotices().length,0);
});
