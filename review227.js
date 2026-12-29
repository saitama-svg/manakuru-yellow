/* Read-only schedule derived from v226 official assessment records. */
(function(root){
'use strict';
function entries(storage,owner,bank,M,now=Date.now()){
 if(typeof owner!=='string'||!owner)return {items:[],errors:0};
 const items=[];let errors=0;
 for(const c of bank){
 const scopes=[...c.units.map(u=>({mode:'unit',target:u.id,unit:u.id,title:u.title})),...c.chapters.map((title,i)=>({mode:'chapter',target:String(i),unit:c.units.find(u=>u.chapter===String(i))?.id,title})),{mode:'final',target:'all',unit:c.units[0]?.id,title:'総合'}];
 for(const s of scopes){if(!s.unit)continue;
 const key='manakuru.assessment226.v1.'+[owner,c.id,s.mode,s.target].map(encodeURIComponent).join('.');
 try{const row=M.read(storage,key);if(!row)continue;const r=row.last;
 const pending=[...r.missed,...r.assisted].filter(id=>!r.recovered.includes(id));
 const due=M.day(r.at)+(pending.length||!r.pass?0:r.confirmed?14:7);
 items.push({...s,course:c.id,courseTitle:c.title,pending:pending.length,due,ready:due<=M.day(now),reason:pending.length?'誤答・ヒント問題':!r.pass?'自力で再テスト':r.confirmed?'定着の再確認':'合格後の再確認'});
 }catch{errors++}
 }
 }
 return {items:items.sort((a,b)=>a.due-b.due||b.pending-a.pending),errors};
}
const api={entries};if(typeof module==='object'&&module.exports)module.exports=api;else root.ManakuruReview227=api;
})(globalThis);
