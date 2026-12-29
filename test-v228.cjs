const t=require('node:test'),a=require('node:assert/strict'),C=require('./companion217.js');
const now=Date.parse('2026-12-30T00:00:00Z'), next=now+86400000;
const row=(at,confirmed=false,pass=true)=>({last:{at,confirmed,pass,total:3}});
function setup(){const s=C.fresh();C.adopt(s,'lumidra',now);return s;}
t('初回15、同日反復0',()=>{const s=setup();a.equal(C.courseReward(s,'tri','1',row(now),now),15);a.equal(C.courseReward(s,'tri','1',row(now,true),now),0);a.equal(s.owned.lumidra.xp,15)});
t('別日定着は一度だけ',()=>{const s=setup();C.courseReward(s,'tri','1',row(now),now);a.equal(C.courseReward(s,'tri','1',row(next,true),next),15);a.equal(C.courseReward(s,'tri','1',row(next,true),next),0);a.equal(s.owned.lumidra.xp,30)});
t('不合格・自作・相棒なし・過去記録は対象外',()=>{const s=setup();a.equal(C.courseReward(s,'tri','1',row(now,false,false),now),0);a.equal(C.courseReward(s,'draft','1',row(now),now),0);a.equal(C.courseReward(C.fresh(),'tri','1',row(now),now),0);a.equal(C.courseReward(s,'tri','1',row(now),next),0)});
t('保存復元後も重複なし',()=>{const s=setup();C.courseReward(s,'mid','1',row(now),now);a.equal(C.courseReward(C.decode(JSON.stringify(s)),'mid','1',row(now),now),0)});
