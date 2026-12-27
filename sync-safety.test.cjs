const {test}=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const vm=require('node:vm');
const source=fs.readFileSync(require('node:path').join(__dirname,'../account-auth.js'),'utf8');
const fn=source.slice(source.indexOf('  function validateCloudSnapshot('),source.indexOf('  async function cloudDigest('));
const validate=vm.runInNewContext(fn+'\nvalidateCloudSnapshot',{CLOUD_DATA_FORMAT:'test',CLOUD_DATA_VERSION:1,getCloudBridge:()=>({isCloudKey:k=>k.startsWith('app:')}),cloudSnapshot:entries=>entries});
const xp={version:1,total:100,legacy:0,courses:[],daily:{},coin:20,coinLegacy:0};
const snap=x=>({format:'test',version:1,entries:{'app:progression-v1':JSON.stringify(x)}});
test('valid XP and legacy XP accepted',()=>{assert.ok(validate(snap(xp)));const {coin,coinLegacy,...old}=xp;assert.ok(validate(snap(old)));});
test('invalid XP and coin rejected',()=>{for(const patch of [{total:-1},{coin:0.5},{legacy:101},{daily:[]},{coinLegacy:21}])assert.throws(()=>validate(snap({...xp,...patch})));});
test('wallet and auth keys excluded',()=>assert.throws(()=>validate({format:'test',version:1,entries:{'mc164:receipt':'{}'}})));
