(()=>{'use strict';
const key='manakuru.tutorial238.seen', steps=[
 ['ようこそ、マナクルへ','問題集を用意して、解いて、復習する。まずはこの流れを体験しましょう。'],
 ['問題集を準備する','公式問題集から選ぶか、問題登録で自分の問題と答えを登録できます。'],
 ['一問一答を体験','日本の首都は？ 答えを思い出してから確認しましょう。'],
 ['復習で定着させる','実際の一問一答では○・△・×で理解度を記録します。今日の復習から復習時期の問題を確認できます。'],
 ['学習を始めよう','公式問題集を選ぶか、自分の問題を登録しましょう。講座や使い方もいつでも利用できます。']];
let n=0,revealed=false,autoAttempted=false;
const d=document.createElement('dialog');d.id='tutorial238';d.setAttribute('aria-labelledby','tutorial238Title');d.innerHTML='<div class="t238top"><img src="./brand-symbol.png" alt="" width="48" height="48"><span id="tutorial238Count"></span><button type="button" data-act="skip">閉じる</button></div><progress max="5" value="1" aria-label="チュートリアル進捗"></progress><h2 id="tutorial238Title"></h2><p id="tutorial238Body"></p><div id="tutorial238Extra"></div><div class="t238nav"><button type="button" data-act="back">戻る</button><button type="button" data-act="next">次へ</button></div><p class="t238note">体験問題は学習記録・報酬に反映されません。</p>';document.body.append(d);
const q=s=>d.querySelector(s);function seen(){try{return localStorage.getItem(key)==='1'}catch{return true}}function mark(){try{localStorage.setItem(key,'1')}catch{}}
function render(){q('#tutorial238Count').textContent=`${n+1} / ${steps.length}`;q('progress').value=n+1;q('h2').textContent=steps[n][0];q('#tutorial238Body').textContent=steps[n][1];q('#tutorial238Extra').innerHTML=n===2?(revealed?'<strong>答え：東京</strong><p>実際の学習では理解度を選択します。</p>':'<button type="button" data-act="reveal">答えを見る</button>'):n===4?'<button type="button" data-act="official">公式問題集を選ぶ</button><button type="button" data-act="register">自分の問題を登録</button><button type="button" data-act="course">講座を見る</button>':'';q('[data-act=back]').disabled=n===0;q('[data-act=next]').textContent=n===4?'完了':'次へ';}
function open(){if(d.open||document.querySelector('dialog[open]'))return;n=0;revealed=false;render();if(typeof d.showModal==='function')d.showModal();else return;q('[data-act=next]').focus();}
function close(){mark();d.close()}
d.addEventListener('cancel',mark);d.addEventListener('click',e=>{const a=e.target.closest('button[data-act]')?.dataset.act;if(!a)return;if(a==='skip'){close();return}if(a==='back'){n=Math.max(0,n-1);render();return}if(a==='reveal'){revealed=true;render();q('[data-act=next]').focus();return}if(a==='next'){if(n===4)close();else{n++;render()}return}if(['official','register','course'].includes(a)){close();if(a==='official')switchView('officialMaterials');else document.getElementById(a==='register'?'registerTab':'courseTab')?.click()}});
window.ManakuruTutorial238={open};document.getElementById('tutorial238Replay')?.addEventListener('click',open);
function maybe(){if(autoAttempted||seen()||document.hidden||document.getElementById('startupSplash')||document.querySelector('dialog[open]')||!document.body.classList.contains('board205'))return;try{if(!libraryInitialized||storageRecoveryRequired||deckLibrary.length||!document.querySelector('#mky205')?.shadowRoot?.querySelector('main.home')||!document.getElementById('manakuruAccountModal')?.hidden||new URLSearchParams(location.search).has('data')||new URLSearchParams(location.search).has('title'))return;autoAttempted=true;open()}catch{}}
// Only offer automatically after initial rendering, never during later study navigation.
window.addEventListener('load',()=>{setTimeout(maybe,3500);setTimeout(maybe,6000)},{once:true});
})();
