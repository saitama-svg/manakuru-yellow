const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),p=require('node:path');
const root=p.join(__dirname,'..'),read=f=>fs.readFileSync(p.join(root,f),'utf8');
test('release identifiers agree',()=>{const v=JSON.parse(read('release2365.json')).version;a.ok(read('index.html').includes('MANAKURU-YELLOW-BUILD: v'+v));a.ok(read('index.html').includes('<strong>v'+v+'</strong>'));a.ok(read('sw.js').includes('manakuru-yellow-v'+v));a.ok(read('update2365.js').includes("version='"+v+"'"));});
test('offline shell files exist',()=>{const s=read('sw.js').split('self.addEventListener')[0];for(const m of s.matchAll(/'\.\/([^']*)'/g))a.ok(fs.existsSync(p.join(root,m[1])),m[1]);});
