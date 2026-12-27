(()=>{'use strict';
const pages=[['stars','記憶の星図','覚えた知識を星空に描く'],['profile','プロフィール','自分らしい装飾を楽しむ'],['achievements','実績','学びの足跡を残す'],['missions','ミッション','自分のペースで目標を選ぶ'],['shop','ショップ・図鑑','アイテムを集める'],['companion','相棒','学びを共にする仲間']];
const d=document.getElementById('mkGameHub'), launch=document.getElementById('mkGameOpen');
const main=d.querySelector('.gh-main'), heading=d.querySelector('h2'), back=d.querySelector('.gh-back');
function render(id){heading.textContent=id==='home'?'知識の観測所':pages.find(p=>p[0]===id)[1];back.hidden=id==='home';main.replaceChildren();if(id==='home'){const grid=document.createElement('div');grid.className='gh-grid';for(const [key,title,desc] of pages){const b=document.createElement('button');b.type='button';b.className='gh-tile';const strong=document.createElement('strong');strong.textContent=title;const small=document.createElement('small');small.textContent=desc;b.append(strong,small);b.onclick=()=>render(key);grid.append(b);}main.append(grid);}else if(id==='profile'){window.ManakuruGameProfile.render(main);back.focus();}else{const p=document.createElement('p');p.className='gh-pending';p.textContent='この機能は今後の更新で追加予定です。';main.append(p);back.focus();}}
function update(){d.querySelector('.gh-level').textContent=document.getElementById('xpMini')?.textContent||'Lv. —';const signed=window.ManakuruWallet?.signed();const source=document.getElementById(signed?'mcAmount':'mcProfile');d.querySelector('.gh-coins').textContent=source?.textContent||'MC 確認中';}
launch.addEventListener('click',()=>{render('home');update();d.showModal();});back.onclick=()=>{render('home');main.querySelector('button')?.focus();};d.querySelector('.gh-close').onclick=()=>d.close();d.addEventListener('close',()=>launch.focus());
// Prevent existing document-level study shortcuts while the modal is open.
d.addEventListener('keydown',e=>e.stopPropagation());
const observer=new MutationObserver(()=>{if(d.open)update();});for(const id of ['xpMini','mcAmount','mcProfile']){const n=document.getElementById(id);if(n)observer.observe(n,{childList:true,subtree:true,characterData:true});}window.addEventListener('manakuru-auth-state-changed',()=>{if(d.open)update();});
})();
