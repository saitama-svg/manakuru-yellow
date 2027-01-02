// Local, in-memory PostgreSQL only. No real project, session, or network required.
// node tests/access262.cjs <directory-with-reviewed-v164-to-v233-sql> <read-only-report.sql>
'use strict';
const {PGlite}=require('@electric-sql/pglite');
const fs=require('node:fs'), path=require('node:path'),assert=require('node:assert/strict');
const dir=process.argv[2],report=process.argv[3];
if(!dir||!report)throw Error('Supply the SQL directory and v262 report file');
const db=new PGlite();
const ids=[1,2,3].map(i=>'00000000-0000-4000-8000-00000000000'+i);
const one=async(sql,args=[])=>(await db.query(sql,args)).rows[0].v;
const run=async()=>{
 await db.exec(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key);
 create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
 grant usage on schema auth to authenticated,anon;
 -- Empty input for v164 migration only. Not the deployed points table.
 create table public.manakuru_learning_point_events(user_id uuid,question_key text,point_date date,event_type text,points_awarded int,is_correct boolean,created_at timestamptz);`);
 for(const id of ids)await db.query('insert into auth.users values($1)',[id]);
 for(const version of ['164','193.1','197','198','199','199.2','200','233']){
   await db.exec(fs.readFileSync(path.join(dir,'manakuru-v'+version+'.sql'),'utf8'));
   console.log('loaded',version);
 }
 async function as(i){
   await db.exec('reset role');await db.query("select set_config('request.jwt.claim.sub',$1,false)",[ids[i]||'']);
   await db.exec(i===null?'set role anon':'set role authenticated');
 }
 const rpc=(name,...args)=>one('select public.manakuru_'+name+'('+args.map((_,i)=>'$'+(i+1)).join(',')+') as v',args);
 const denied=async(fn)=>assert.rejects(fn,e=>e.code==='42501');
 const names=['wallet_v164','shop_v193','season233'];
 const calls=[...names.map(n=>[n,ids[0]]),['profile197','hide'],['friend198','list'],['social199','list'],['coop200','list']];
 for(const i of [null,-1]){
   await as(i);
   for(const args of calls)await denied(()=>rpc(...args));
 }
 console.log('anonymous and absent subject denied for 7 RPCs each');
 for(const i of [0,1]){
   await as(i);
   for(const n of names){
     assert.ok(await rpc(n,ids[i]));
     await denied(()=>rpc(n,ids[1-i]));
   }
 }
 console.log('wallet, shop and season own access allowed, other owner refused both ways');
 // A01: actual receipt rules on a disposable DB. MC is counted in tenths.
 await as(0);
 const event=(n,grade='C',key='b'.repeat(64))=>({
   id:'11111111-0000-4000-8000-'+String(n).padStart(12,'0'),grade,key,due:true
 });
 const send=(events,owner=ids[0])=>rpc('wallet_v164',owner,JSON.stringify(events));
 const first=await send([event(1)]);
 assert.equal(first.balance,20);
 const retry=await send([event(1)]);
 assert.equal(retry.balance,20);
 assert.equal(retry.receipts[0].status,'duplicate');
 const repeated=await send([event(2),event(3),event(4)]);
 assert.deepEqual(repeated.receipts.map(r=>r.amount),[12,8,4]);
 const course=n=>event(n,'F','manakuru-trigonometry-v1');
 const earned=await send([course(5)]);
 assert.equal(earned.balance,744); // 44 + 500 course + 200 for level 2
 const replay=await send([course(6)]);
 assert.equal(replay.balance,earned.balance);
 assert.equal(replay.receipts[0].status,'claimed');
 await as(1);
 await denied(()=>send([event(7)],ids[0]));
 assert.equal((await send([],ids[1])).balance,0);
 assert.equal((await send([event(1)],ids[1])).balance,20);
 await as(0);
 assert.equal((await send([])).balance,earned.balance);
 console.log('A01 wallet: retries, daily scaling, level, course and two owners passed');
 await as(0);const token=(await rpc('friend198','invite')).invite;
 await as(1);const relation=(await rpc('friend198','request',token)).relations[0].id;
 await as(0);await rpc('friend198','accept',null,relation);
 const mission=(await rpc('coop200','create',relation,null,1))[0];
 assert.ok(mission.owner && mission.joined);
 await as(2);assert.deepEqual(await rpc('coop200','list'),[]);
 await assert.rejects(()=>rpc('coop200','accept',mission.id),/mission unavailable/);
 await as(1);const invite=(await rpc('coop200','list'))[0];
 assert.equal(invite.progress,null);assert.equal(invite.count,null);
 assert.equal((await rpc('coop200','accept',mission.id))[0].count,2);
 await assert.rejects(()=>rpc('coop200','cancel',mission.id),/mission unavailable/);
 await as(0);assert.deepEqual(await rpc('coop200','cancel',mission.id),[]);
 console.log('cooperation invitations, private progress and owner checks passed');
 await db.exec('reset role');
 const tables=(await db.query("select relname,relrowsecurity from pg_class where relnamespace='manakuru_mc164'::regnamespace and relkind='r'")).rows;
 assert.ok(tables.length>=15);
 for(const r of tables)assert.ok(r.relrowsecurity,r.relname);
 console.log('RLS enabled on',tables.length,'internal tables');
 await checkReport(as);
};
run().then(()=>console.log('PASS')).catch(e=>{console.error(e.code,e.message,e.where);process.exitCode=1}).finally(()=>db.close());
async function checkReport(as){
 const sql=fs.readFileSync(report,'utf8');
 const rows=async()=>Object.fromEntries((await db.query(sql)).rows.map(r=>[r.target,r.status]));
 const initial=await rows();
 assert.equal(Object.keys(initial).length,13);
 assert.equal(initial.profiles,'未検出');
 assert.equal(initial.manakuru_user_cloud_data,'未検出');
 assert.equal(initial.manakuru_mc164,'個別確認');
 assert.equal(initial.manakuru_learning_point_events,'要確認');
 assert.equal(initial.manakuru_save_cloud_data,'未検出');
 assert.equal(initial.manakuru_get_my_learning_points,'未検出');
 assert.equal(Object.values(initial).filter(v=>v==='個別確認').length,8);
 // Reference fixture for the two missing tables. Not SQL for deployment.
 for(const name of ['profiles','manakuru_user_cloud_data']){
  await db.exec(`create table public.${name}(user_id uuid primary key, sample text);
  alter table public.${name} enable row level security;
  grant select on public.${name} to authenticated;
  create policy only_owner on public.${name} for select to authenticated using(user_id=auth.uid());
  insert into public.${name} select id,'synthetic' from auth.users;`);
  assert.equal((await rows())[name],'個別確認');
  for(const i of [0,1]){
   await as(i);
   assert.deepEqual((await db.query('select user_id from public.'+name)).rows,[{user_id:ids[i]}]);
   await assert.rejects(()=>db.query('update public.'+name+' set sample=$1 where user_id=$2',['test',ids[1-i]]),e=>e.code==='42501');
  }
  await as(null);await assert.rejects(()=>db.query('select sample from public.'+name),e=>e.code==='42501');
  await db.exec('reset role');
 }
 console.log('13 report rows, missing objects, reference-only owner policies and blocked direct writes passed');
}
