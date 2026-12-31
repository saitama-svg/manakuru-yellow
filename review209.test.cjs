const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
const read=file=>fs.readFileSync(__dirname+'/../'+file,'utf8');
const html=read('index.html'), ui=read('review209.js');
function part(s,from,to){
 const i=s.indexOf('function '+from+'('),j=s.indexOf('function '+to+'(',i+1);
 assert.ok(i>=0&&j>i,from);return s.slice(i,j);
}
const now=new Date(2026,11,29,13).getTime(),day=new Date(2026,11,29).getTime();
function boot(){
 const ctx={pairs:[],problemStats:{},spacedState:{},deck:{id:'A'},MAX:150,SPACED_INTERVALS:[1,3,7,14,30,60],
 getCurrentDeck(){return ctx.deck},getPairKey:p=>p.join('\0'),getSpacedStorageKey:id=>'spaced:'+id,
 saveSpacedState(){},renderSpacedReviewPage(){},renderLibrary(){},Date:class extends Date{static now(){return now}}};
 vm.createContext(ctx);
 vm.runInContext([
  part(html,'isSpacedReviewEnabled','toggleSpacedReview'),part(html,'emptyProblemStat','getHistoryStorageKey'),
  part(html,'getProblemStat','getStatsDisplayedIndices'),part(html,'rankedReviewItems','getSmartStudySelection'),
  part(html,'emptySpacedItem','normalizeSpacedItem'),part(html,'getSpacedItem','remapSpacedStatePreservingUnchanged'),
  part(html,'getDeckSpacedCounts','getCurrentTestDate'),part(ui,'selection','reason')
 ].join('\n'),ctx);
 ctx.add=(recent,correct,wrong,t)=>{
  const pair=['問題'+ctx.pairs.length,'答え'];ctx.pairs.push(pair);
  const key=ctx.getPairKey(pair);
  ctx.problemStats[key]={recent,correct,wrong,lastCorrect:({C:true,U:'unsure',W:false})[recent.slice(-1)]??null};
  ctx.spacedState[key]={stage:0,nextReviewAt:t,lastReviewedAt:t?day-2:0};
 };
 ctx.ids=(group,f='all')=>Array.from(ctx.choose(ctx.selection(now),group,f),r=>r.index);
 return ctx;
}
test('midnight and exact due time are inclusive, zero and future excluded',()=>{
 const x=boot();for(const t of [day-1,day,now,now+1,0])x.add('CC',2,0,t);
 assert.deepEqual(x.ids('due'),[0,1,2]);assert.deepEqual(x.ids('due','late'),[0]);
 assert.deepEqual(x.ids('due','today'),[1,2]);assert.equal(x.selection(now).future,now+1);
 x.spacedState[x.getPairKey(x.pairs[4])].lastReviewedAt=day;
 assert.equal(x.getSpacedStatus(4,now).label,'予定なし');
});
test('earlier days outrank today, then wrong and unsure; a due weakness is listed once',()=>{
 const x=boot();x.add('U',1,0,day);x.add('W',0,1,now);x.add('CC',2,0,day-1);
 x.add('WC',1,1,now+1);x.add('WCC',2,8,day);
 assert.deepEqual(x.ids('due'),[2,1,0,4]);assert.deepEqual(x.ids('weak'),[1,0,3]);
 assert.deepEqual(x.ids('weak','retry'),[3]);assert.deepEqual(x.ids('weak','wrong'),[1]);
 assert.deepEqual(x.ids('weak','unsure'),[0]);
});
test('inclusive accuracy thresholds, no attempt never counts as zero accuracy',()=>{
 const x=boot();x.add('W',1,4,0);x.add('C',1,1,0);x.add('CC',4,1,0);x.add('',0,0,0);
 assert.deepEqual(x.ids('weak','20'),[0]);assert.deepEqual(x.ids('weak','50'),[0,1]);
 assert.deepEqual(x.ids('weak','80'),[0,1,2]);assert.deepEqual(x.ids('new'),[3]);
});
test('paused learning preserves all times and separates unattempted from unscheduled',()=>{
 const x=boot();x.add('W',0,1,now);x.add('U',1,0,0);x.add('',0,0,0);x.deck.spacedReviewEnabled=false;
 const old=JSON.stringify(x.spacedState);assert.deepEqual(x.ids('due'),[]);assert.equal(x.selection(now).future,0);
 assert.deepEqual(x.ids('new'),[2]);assert.deepEqual(x.ids('weak'),[0,1]);x.recordSpacedAnswer(0,true);
 assert.equal(JSON.stringify(x.spacedState),old);
});
test('correct intervals remain 1,3,7,14,30,60 days; wrong and unsure restart at one day',()=>{
 const x=boot();x.add('U',1,0,now);const item=x.spacedState[x.getPairKey(x.pairs[0])];
 for(const days of [1,3,7,14,30,60,60]){x.recordSpacedAnswer(0,true);assert.equal(item.nextReviewAt,now+days*86400000)}
 for(const grade of [false,'unsure']){x.recordSpacedAnswer(0,grade);assert.equal(item.stage,0);assert.equal(item.nextReviewAt,now+86400000);assert.equal(item.lastResult,grade)}
});
test('same question across decks reads each deck schedule independently; paused decks and invalid rows ignored',()=>{
 const x=boot();x.MAX=1;const words='\tbad\n Q\tA\nextra\tB';const log=[];
 x.localStorage={getItem(key){log.push(key);return JSON.stringify({items:{'Q\0A':{nextReviewAt:key==='spaced:A'?now:now+1},'extra\0B':{nextReviewAt:now}}})}};
 assert.equal(x.getDeckSpacedCounts({id:'A',words},now).due,1);
 assert.equal(x.getDeckSpacedCounts({id:'B',words},now).due,0);
 assert.equal(x.getDeckSpacedCounts({id:'C',words,spacedReviewEnabled:false},now).due,0);
 assert.deepEqual(log,['spaced:A','spaced:B']);
});
test('cancelled replacement keeps pending live or saved round intact',()=>{
 const ctx={started:false,readValidRoundCheckpoint:flag=>{assert.equal(flag,true);return {}},confirm:()=>false};
 vm.runInNewContext(part(html,'confirmReviewStart209','startTodaySpacedReview'),ctx);
 assert.equal(ctx.confirmReviewStart209(),false);
 ctx.readValidRoundCheckpoint=()=>null;assert.equal(ctx.confirmReviewStart209(),true);
 Object.assign(ctx,{started:true,roundComplete:false,index:0,pairs:[['Q','A']]});assert.equal(ctx.confirmReviewStart209(),false);
});
test('review page, announcement and offline shell ship together',()=>{
 const sw=read('sw.js');
 for(const file of ['review209.js','review209.css'])assert.ok(html.includes('./'+file)&&sw.includes('./'+file)&&read(file).length);
 assert.ok(html.includes('MANAKURU YELLOW / GUIDE'));assert.ok(JSON.parse(read('announcements.json')).announcements.some(a=>/v209-review/.test(a.id)), 'v209 notice remains in history');
});
