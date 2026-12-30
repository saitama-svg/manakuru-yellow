const {test}=require('node:test'),a=require('node:assert/strict'),s=require('./game-seasons.js');
const at=x=>s.seasonAt(Date.parse(x));const winter=at('2027-01-01T00:00:00+09:00');
test('six unique items',()=>{const r=s.collection(winter,winter.start);a.equal(new Set(r.map(x=>x.id)).size,6);a.deepEqual(r.map(x=>x.tier),[5,10,15,20,25,30]);});
test('season boundaries',()=>{for(const [t,status] of [[winter.start-1,'future'],[winter.start,'season'],[winter.end,'archived'],[Date.parse('2028-01-01T00:00:00+09:00'),'revival-candidate']])a.ok(s.collection(winter,t).every(x=>x.status===status));});
test('old season excluded',()=>a.deepEqual(s.collection(at('2026-12-01T00:00:00+09:00')),[]));
test('year-specific IDs',()=>a.notEqual(s.collection(winter)[0].id,s.collection(at('2028-01-01T00:00:00+09:00'))[0].id));
test('recent catalog',()=>a.equal(s.collectionSeasons(Date.parse('2028-01-01T00:00:00+09:00')).length,7));
test('prelaunch preview',()=>a.equal(s.collectionSeasons(Date.parse('2026-12-30T00:00:00+09:00'))[0].id,winter.id));
