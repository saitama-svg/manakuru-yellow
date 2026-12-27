const {test}=require('node:test');
const assert=require('node:assert/strict');
const {readFileSync}=require('node:fs');
const vm=require('node:vm');
const source=readFileSync(require('node:path').join(__dirname,'../wallet.js'),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
function start(){
 const nodes={},listeners={},storage=new Map(),sent=[];
 const node=id=>nodes[id]??={textContent:'',replaceChildren(){this.textContent=''},append(){},addEventListener(){},setAttribute(){}};
 const localStorage={get length(){return storage.size},key:i=>[...storage.keys()][i],getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)};
 let user='',next,id=0;
 const api={auth:{getSession:async()=>({data:{session:{user:{id:user}}}})},rpc:async(name,args)=>{
  assert.equal(name,'manakuru_wallet_v164'); sent.push(args);
  if(api.fail)throw Error('offline');
  return {data:{owner:args.p_owner,history:[],balance:20,migration:0,receipts:args.p_events.map(e=>({id:e.id,status:api.duplicate?'duplicate':'ok'}))}};
 }};
 const window={addEventListener:(name,cb)=>listeners[name]=cb,MANAKURU_RANKING:{questionDigest:async()=> 'a'.repeat(64)}};
 vm.runInNewContext(source,{window,document:{getElementById:node,addEventListener(){},createElement:()=>({})},localStorage,STORAGE_INSTANCE_ID:'t',setTimeout:cb=>{next=cb},clearTimeout:()=>{next=null},crypto:{randomUUID:()=>String(++id)}});
 window.MANAKURU_GET_SUPABASE_CLIENT=()=>api;
 return {api,node,storage,sent,login(uid){user=uid;listeners['manakuru-auth-state-changed']({detail:{userId:user}})},record:()=>window.ManakuruWallet.record([{result:true,pair:['example','private']}]),async flush(){await tick();const cb=next;next=null;await cb?.()}};
}
test('guest activity never silently goes to next account',async()=>{
 const s=start();s.record();s.login('A');await s.flush();assert.equal(s.sent[0].p_events.length,0);
});
test('retry uses identical id and clears only its own receipt',async()=>{
 const s=start();s.login('A');s.api.fail=true;s.record();await s.flush();
 assert.equal(s.storage.size,1);assert(!JSON.stringify(s.sent[0]).includes('private'));
 s.api.fail=false;s.login('B');await s.flush();assert.equal(s.sent[1].p_events.length,0);assert.equal(s.storage.size,1);
 s.api.duplicate=true;s.login('A');await s.flush();assert.deepEqual(s.sent[0],s.sent[2]);assert.equal(s.storage.size,0);
 s.login(null);assert.equal(s.node('mcAmount').textContent,'');
});
test('mismatched account receipt cannot clear pending data',async()=>{
 const s=start();s.login('A');s.record();s.api.rpc=async()=>({data:{owner:'B',history:[],balance:700,receipts:[]}});
 await s.flush();assert.equal(s.storage.size,1);assert(!s.node('mcAmount').textContent.includes('70 MC'));
});
