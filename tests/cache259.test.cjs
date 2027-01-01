const {test}=require('node:test'); const assert=require('node:assert/strict'); const vm=require('node:vm'); const fs=require('node:fs');
test('large images fetched on demand and available offline after use',async()=>{
 const handlers={}, stored=new Map(), fetched=[]; let offline=false;
 const scope='https://example.test/app/'; const cache={addAll:async rs=>{for(const r of rs) stored.set(r.url,new Response('core'));},put:async(k,v)=>stored.set(typeof k==='string'?k:k.url,v.clone()),match:async k=>stored.get(k)?.clone()};
 vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname,'../sw.js'),'utf8'),{URL,Request,Response,Headers,AbortController,setTimeout,clearTimeout,caches:{open:async()=>cache},self:{registration:{scope},location:{origin:'https://example.test'},addEventListener:(n,f)=>handlers[n]=f,skipWaiting:async()=>{}},fetch:async r=>{if(offline)throw Error('offline');fetched.push(r.url);return new Response('image');}});
 let p;handlers.install({waitUntil:x=>p=x});await p;
 const path='assets/companions/03/fleio.webp', url=scope+path;
 assert(!fetched.includes(url));assert(!stored.has(url));assert(stored.has(scope+'assets/companions/01/fleio.webp'));assert(stored.has(scope+'assets/companions/03/fleio-sm.webp'));
 function request(){let p;handlers.fetch({request:{url,method:'GET',mode:'cors',headers:new Headers()},respondWith:x=>p=x});return p;}
 assert.equal(await (await request()).text(),'image');offline=true;assert.equal(await (await request()).text(),'image');
});
