// v164. The wallet is server-owned. Local estimates remain in progression.js.
// Separate per-user, per-event keys keep retries outside backups and cloud sync.
(() => {
  "use strict";
  const el=id=>document.getElementById(id);
  const money=n=>(n/10).toLocaleString('ja-JP',{maximumFractionDigits:1})+' MC';
  const client=()=>window.MANAKURU_GET_SUPABASE_CLIENT?.();
  const base='mc164:'+STORAGE_INSTANCE_ID+':';
  let throttleUntil=0;
  let user='',epoch=0,view=null,busy=false,timer,backoff=0,message='',lost=false,chain=Promise.resolve();
  const prefix=uid=>base+uid+':';
  function pending(uid){
    const p=prefix(uid), items=[];
    for(let i=0;i<localStorage.length;i++){
      const key=localStorage.key(i);
      if(key?.startsWith(p)){
        const data=JSON.parse(localStorage.getItem(key));
        if(key!==p+data.id)throw Error('Invalid local receipt');
        items.push(data);
      }
    }
    return items.sort((a,b)=>a.at-b.at||a.order-b.order||a.id.localeCompare(b.id));
  }
  function draw(){
    const amount=user?(view?'正式 '+money(view.balance):'正式MC 確認中'):el('mcProfile').textContent;
    for(const id of ['mcHome','mcMobile']){
      const node=el(id);if(!node)continue;
      node.textContent=amount;node.title=amount;node.setAttribute('aria-label',amount);
    }
    el('mcOfficial').hidden=!user;
    el('mcGuest').hidden=!!user;
    el('mcProfile').hidden=!!user;
    if(!user){
      for(const id of ['mcAmount','mcState','mcMigrated','mcHistory'])el(id).replaceChildren();
      return;
    }
    el('mcAmount').textContent=view?amount:'正式残高 未取得';
    el('mcRetry').disabled=busy;
    el('mcState').textContent=[lost?'一部の記録を送信待ちに保存できませんでした。':'',message,
      view?.limited?'本日の正式付与は上限に達しました。':''].filter(Boolean).join(' ');
    el('mcMigrated').textContent=view?'過去の記録からの移行分 '+money(view.migration):'';
    const list=el('mcHistory');list.replaceChildren();
    for(const row of view?.history||[]){
      const li=document.createElement('li');
      li.textContent=row.day_jst+' '+({answer:'学習',course:'講座',migration:'移行',spend:'利用',season:'マナパス'}[row.kind]||'記録')+' '+(row.amount>0?'+':'')+money(row.amount);
      list.append(li);
    }
  }
  function schedule(ms=350){
    clearTimeout(timer);
    if(user)timer=setTimeout(flush,Math.max(ms,throttleUntil-Date.now()));
  }
  function change(uid){
    uid=uid||'';
    if(uid===user)return;
    user=uid;epoch++;throttleUntil=0;busy=false;backoff=0;lost=false;view=null;message=uid?'残高を確認しています。':'';
    draw();schedule(0);
  }
  async function flush(){
    if(!user||busy)return;
    const token=epoch,uid=user;
    busy=true;draw();
    let delay=null;
    try{
      const batch=pending(uid).slice(0,40).map(({id,key,grade,due})=>({id,key,grade,due}));
      const api=client();
      const session=await api.auth.getSession();
      if(token!==epoch)return;
      if(session.error||session.data?.session?.user?.id!==uid)throw Error('session');
      const req=api.rpc('manakuru_wallet_v164',{p_owner:uid,p_events:batch});
      const {data,error}=await (req.abortSignal&&AbortSignal.timeout?req.abortSignal(AbortSignal.timeout(18000)):req);
      if(token!==epoch)return;
      if(error||data?.owner!==uid||!Number.isSafeInteger(data.balance)||!Array.isArray(data.receipts)||!Array.isArray(data.history))throw Error('RPC');
      if(data.receipts.length>batch.length||data.receipts.some((r,i)=>r.id!==batch[i].id||!['ok','duplicate','claimed','limit'].includes(r.status)))throw Error('receipt');
      for(const r of data.receipts)localStorage.removeItem(prefix(uid)+r.id);
      view=data;backoff=0;
      if(data.receipts.length)window.dispatchEvent?.(new Event('manakuru-wallet-recorded'));
      const left=pending(uid).length;
      message=left?'送信待ち '+left+'件。自動で再送します。':'確認済み';
      if(data.receipts.length<batch.length)throttleUntil=Date.now()+61000;
      if(left)delay=150;
    }catch(_){
      if(token!==epoch)return;
      message=(view?'前回確認時の残高です。':'正式残高を取得できません。')+' 通信復帰後に再試行します。';
      delay=Math.min(300000,5000*2**Math.min(6,backoff++));
    }finally{
      if(token===epoch){busy=false;draw();if(delay!==null)schedule(delay);}
    }
  }
  // Bind ownership before hashing. A later login cannot take over earlier events.
  function record(events){
    if(!user || window.ManakuruAccountBridge?.canRecordStudyReward?.(user)===false)return;
    const uid=user,at=Date.now(),token=epoch;
    chain=chain.then(async()=>{
      let order=0;
      for(const ev of events){
        try{
          const key=ev.course||await window.MANAKURU_RANKING.questionDigest(ev.pair);
          const grade=ev.course?'F':ev.result===true?'C':ev.result==='unsure'?'U':'W';
          const id=crypto.randomUUID();
          localStorage.setItem(prefix(uid)+id,JSON.stringify({id,key,grade,due:!!ev.due,at,order:order++}));
        }catch(_){if(token===epoch)lost=true;}
      }
      if(user===uid){message='正式残高に反映中…';draw();if(!backoff)schedule();}
    }).catch(()=>{if(token===epoch){lost=true;draw();}});
  }
  window.ManakuruWallet=Object.freeze({record,draw,refresh:()=>schedule(0),signed:()=>!!user});
  el('mcRetry').onclick=()=>schedule(0);
  el('accountOpenBtn')?.addEventListener('click',()=>schedule(0));
  window.addEventListener('manakuru-auth-state-changed',e=>change(e.detail.userId));
  window.addEventListener('online',()=>schedule(0));
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)schedule(0);});
  window.addEventListener('storage',e=>{if(user&&e.key?.startsWith(prefix(user))&&e.newValue===null)schedule(600);});
  draw();
  const api=client();
  if(api){
    api.auth.onAuthStateChange((_event,session)=>change(session?.user?.id));
    const token=epoch;
    api.auth.getSession().then(({data})=>{if(token===epoch)change(data?.session?.user?.id);}).catch(()=>{});
  }
})();
