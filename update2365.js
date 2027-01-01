(()=>{'use strict';
const version='256.1.1', root=new URL('./',location.href), status=document.getElementById('update2365Status'), check=document.getElementById('update2365Check'), reload=document.getElementById('update2365Reload');
let busy=false;
const say=t=>status.textContent=t;
async function latest(){const u=new URL('release2365.json',root);u.searchParams.set('check',Date.now());const r=await fetch(u,{cache:'no-store',credentials:'same-origin'});if(!r.ok)throw Error('release');const d=await r.json();if(!/^\d+(\.\d+)*$/.test(d.version))throw Error('version');return d.version;}
async function registration(){if(!('serviceWorker' in navigator))return null;return navigator.serviceWorker.register(new URL('sw.js',root),{scope:root.href,updateViaCache:'none'});}
function waitWorker(reg){return new Promise((resolve,reject)=>{let timer;const finish=(err)=>{clearTimeout(timer);reg.removeEventListener('updatefound',inspect);navigator.serviceWorker.removeEventListener('controllerchange',inspect);err?reject(err):resolve();};function inspect(){const w=reg.installing||reg.waiting;if(w){w.addEventListener('statechange',()=>{if(w.state==='redundant')finish(Error('install'));else if(w.state==='activated')finish();},{once:false});}else if(reg.active?.state==='activated')finish();}timer=setTimeout(()=>finish(Error('timeout')),30000);reg.addEventListener('updatefound',inspect);navigator.serviceWorker.addEventListener('controllerchange',inspect);inspect();});}
async function run(){if(busy)return;busy=true;check.disabled=true;try{const remote=await latest();say(remote===version?'公開版 v'+remote+' を確認しました。更新処理を確認中…':'公開版 v'+remote+' が見つかりました。更新処理を確認中…');const reg=await registration();if(reg){await reg.update();await waitWorker(reg);}say('公開版 v'+remote+' を確認しました。'+(remote===version?'現在の画面は同じバージョンです。':'保存後に再読み込みしてください。'));}catch(e){say('最新版を確認できませんでした。通信状態や公開状況を確認し、再試行してください。');}finally{busy=false;check.disabled=false;}}
check.addEventListener('click',run);reload.addEventListener('click',()=>{if(!confirm('編集中の内容を保存しましたか？ 学習を終了してから再読み込みしてください。端末内の保存データは削除しません。'))return;location.reload();});
window.addEventListener('load',()=>{registration().catch(()=>{});},{once:true});
})();
