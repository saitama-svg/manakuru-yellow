/* v225: isolated, versioned course model. No legacy storage writes. */
(function(root){'use strict';
const VERSION=1, types=['text','heading','point','math','image','diagram','video','dialogue','choice','input','handwriting','deck','test'];
const id=x=>typeof x==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(x);
const str=(x,n=20000)=>typeof x==='string'&&x.trim().length>0&&x.length<=n;
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const clone=x=>JSON.parse(JSON.stringify(x));
function validate(c){const errors=[],bad=(p,m)=>errors.push(p+': '+m),seen=new Set();function unique(x,p){if(!id(x)||seen.has(x))bad(p,'invalid or duplicate ID');else seen.add(x)}
if(!obj(c)||c.schemaVersion!==VERSION)return ['unsupported schema'];unique(c.id,'course.id');if(!Number.isSafeInteger(c.revision)||c.revision<1)bad('revision','positive integer required');if(!str(c.title,160))bad('title','required');if(!str(c.subject,80))bad('subject','required');if(!Array.isArray(c.chapters)||!c.chapters.length||c.chapters.length>100)return [...errors,'chapters: 1–100 required'];
for(const [i,ch] of c.chapters.entries()){const p=`chapters.${i}`;if(!obj(ch)){bad(p,'object required');continue}unique(ch.id,p);if(!str(ch.title,160))bad(p,'title required');if(!Array.isArray(ch.units)||!ch.units.length||ch.units.length>200){bad(p,'units: 1–200 required');continue}for(const [j,u] of ch.units.entries()){const q=p+'.units.'+j;if(!obj(u)){bad(q,'object required');continue}unique(u.id,q);if(!str(u.title,160))bad(q,'title required');if(!Array.isArray(u.blocks)||!u.blocks.length||u.blocks.length>300){bad(q,'blocks: 1–300 required');continue}const local=new Set(u.blocks.filter(obj).map(b=>b.id));for(const [k,b] of u.blocks.entries()){const r=q+'.blocks.'+k;if(!obj(b)){bad(r,'object required');continue}unique(b.id,r);if(!types.includes(b.type))bad(r,'unknown type');if(!obj(b.data))bad(r,'data required');else if(['text','heading','point','math','dialogue'].includes(b.type)&&!str(b.data.text))bad(r,'text required');else if(b.type==='choice'){const a=b.data.options;if(!Array.isArray(a)||a.length<2||a.length>10||a.some(x=>!obj(x)||!id(x.id)||!str(x.text,1000))||new Set(a.map(x=>x.id)).size!==a.length||!a.some(x=>x.id===b.data.correctId))bad(r,'invalid choices');
else if(a.some(x=>x.feedback!==undefined&&(typeof x.feedback!=='string'||x.feedback.length>600)))bad(r,'選択肢の解説は600文字以内で入力してください');
}if(b.next!==undefined&&(!local.has(b.next)||b.next===b.id))bad(r,'invalid next');if(b.branches!==undefined){if(!obj(b.branches)||b.type!=='choice'||Object.entries(b.branches).some(([key,target])=>!Array.isArray(b.data?.options)||!b.data.options.some(o=>o?.id===key)||!local.has(target)||target===b.id))bad(r,'invalid branch');}}
// Reject cycles, including implicit next edges. End of unit is terminal.
const map=new Map(u.blocks.filter(obj).map(b=>[b.id,b]));const visiting=new Set(),done=new Set();function visit(k){if(visiting.has(k))return false;if(done.has(k)||!map.has(k))return true;visiting.add(k);const b=map.get(k),idx=u.blocks.indexOf(b),edges=[b.next??u.blocks[idx+1]?.id,...(obj(b.branches)?Object.values(b.branches):[])].filter(Boolean);for(const e of edges)if(!visit(e))return false;visiting.delete(k);done.add(k);return true}for(const k of map.keys())if(!visit(k)){bad(q,'cycle detected');break}
}}
return errors;}
function createStore(storage,scope){if(!str(scope,200))throw Error('explicit account scope required');const key='manakuru.course225.v1.'+encodeURIComponent(scope);function read(){const raw=storage.getItem(key);if(raw===null)return {schemaVersion:1,courses:[],progress:[]};const v=JSON.parse(raw);if(!obj(v)||v.schemaVersion!==1||!Array.isArray(v.courses)||!Array.isArray(v.progress)||v.courses.some(c=>validate(c).length))throw Error('Invalid stored data; not overwritten');return v}function saveCourse(c){const e=validate(c);if(e.length)throw Error(e.join('\n'));const v=read(),old=v.courses.find(x=>x.id===c.id);if(old&&c.revision<=old.revision)throw Error('Revision must increase');v.courses=v.courses.filter(x=>x.id!==c.id);v.courses.push(clone(c));storage.setItem(key,JSON.stringify(v));return clone(c)}return Object.freeze({read,saveCourse});}
// v225.4. Only walk validated blocks. Never project a branch until answered.
// Keys are stable block IDs, not page numbers, as the visible route may change.
function route(course,replies){
  const pages=[];
  for(const ch of course.chapters)for(const unit of ch.units){
    const blocks=unit.blocks, index=new Map(blocks.map((b,i)=>[b.id,i]));
    const used=new Set();
    for(let i=0;i<blocks.length;){
      const b=blocks[i];
      if(used.has(b.id))throw Error('教材の分岐が循環しています。');
      used.add(b.id);
      pages.push({ch,unit,b});
      let next=b.next;
      if(b.type==='choice' && b.branches && Object.keys(b.branches).length){
        const reply=replies.get(b.id);
        if(!reply)return {pages,waiting:true};
        if(Object.hasOwn(b.branches,reply.id))next=b.branches[reply.id];
      }
      if(next===undefined){i++;continue}
      if(!index.has(next))throw Error('同じ単元に分岐先がありません。');
      i=index.get(next);
    }
  }
  return {pages,waiting:false};
}

const api=Object.freeze({route,VERSION,types:Object.freeze(types),validate,createStore});if(typeof module==='object'&&module.exports)module.exports=api;else root.ManakuruCourse225=api;
})(typeof globalThis!=='undefined'?globalThis:this);
