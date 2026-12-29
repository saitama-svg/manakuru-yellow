(function(root){'use strict';
const ids={ 'official-tri':'tri','official-prob':'prob','official-mid':'mid' };
function resolve(course,unit,bank){const id=ids[course];const c=bank.find(x=>x.id===id);const u=c?.units.find(x=>'unit-'+x.id===unit);return u?{course:c.id,unit:u.id}:null;}
function key(owner,course,unit){if(typeof owner!=='string'||!owner)throw Error('利用者未確認');return 'manakuru.renewal22804.v1.'+[owner,course,unit].map(encodeURIComponent).join('.');}
function complete(storage,owner,course,unit,revision){const k=key(owner,course,unit);const raw=storage.getItem(k);if(raw!==null){const old=JSON.parse(raw);if(old.version!==1||!Number.isSafeInteger(old.revision)||old.revision<1)throw Error('記録破損');if(old.revision>=revision)return;}storage.setItem(k,JSON.stringify({version:1,revision}));}
const api={resolve,key,complete};if(typeof module==='object'&&module.exports)module.exports=api;else root.ManakuruRenewal22804=api;
})(globalThis);
