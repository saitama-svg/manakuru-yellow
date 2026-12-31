const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const qr=require('../qrcode-generator.js');
const read=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
test('local QR matrix and invite payload; no remote image service',()=>{
 const code=qr(0,'M');code.addData('https://saitama-svg.github.io/manakuru-yellow/#mk-invite=12345678-1234-1234-1234-123456789abc');code.make();
 assert.ok(code.getModuleCount()>=21);assert.ok(code.isDark(0,0));assert.ok(code.createDataURL().startsWith('data:image/gif;base64,'));
 const s=read('public-profile.js');assert.ok(s.includes("window.qrcode(0,'M')"));assert.ok(!s.includes('api.qrserver'));
});
test('friends navigation, usage, notification and cache are consistent',()=>{
 const sw=read('sw.js'),index=read('index.html');for(const name of ['public-profile.js','friends198.css','qrcode-generator.js']){assert.ok(sw.includes('./'+name));assert.ok(index.includes('./'+name));}
 assert.ok(read('game-hub.js').includes("['friends','フレンド・仲間'"));assert.ok(index.includes('相手が承認'));assert.ok(JSON.parse(read('announcements.json')).announcements.some(a=>a.id==='2026-12-28-v198-friends'));
});
