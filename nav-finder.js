(function(){
'use strict';
const normalize=s=>String(s||'').normalize('NFKC').toLowerCase().trim();
const aliases={rouletteTab:'暗記 アウトプット ルーレット',spacedTab:'忘却曲線 期限',statsTab:'分析 成績 正答率 苦手',libraryTab:'教材 デッキ',registerTab:'作成 入力',inputCardTab:'インプット 暗記',inputListTab:'インプット 覚える',dataManagementTab:'バックアップ 復元 保存',accountOpenBtn:'ログイン 同期',usageTab:'ヘルプ 説明 ガイド',mkGameOpen:'ゲーム 観測所 着せ替え プロフィール 背景 名前装飾 正解演出 テーマ アイコン フレーム シーズン 星図 実績 ミッション ショップ 称号 バッジ コイン 所持品',appearanceTab:'テーマ 色',urlTab:'URL インポート',mockTestTab:'試験 テスト'};
function matches(query,text){return normalize(query).split(/\s+/).every(word=>normalize(text).includes(word));}
if(typeof module!=='undefined')module.exports={matches};
if(typeof document==='undefined')return;
const menu=document.getElementById('utilityNav'), input=document.getElementById('navFinderInput'), results=document.getElementById('navFinderResults'), status=document.getElementById('navFinderStatus');
if(!menu||!input||!results||!status)return;
const sections=[...menu.querySelectorAll('.utility-section,.utility-section-divider')];
function render(){const q=input.value.trim();results.replaceChildren();results.hidden=!q;status.hidden=!q;menu.classList.toggle('nav-finding',!!q);if(!q)return;
const buttons=[...document.querySelectorAll('.nav button[data-view],#accountOpenBtn,#mkGameOpen')].filter(b=>!b.hidden&&!b.disabled&&b.getAttribute('aria-hidden')!=='true');
for(const b of buttons){const label=b.id==='mkGameOpen'?'知識の観測所':b.textContent.trim();if(!matches(q,[label,b.title,aliases[b.id]].join(' ')))continue;const proxy=document.createElement('button');proxy.type='button';proxy.textContent=label;proxy.addEventListener('click',()=>{b.click();if(b.id==='accountOpenBtn'||b.id==='mkGameOpen')menu.open=false;});results.append(proxy);}
status.textContent=results.childElementCount?`${results.childElementCount}件`:'該当する機能がありません';}
input.addEventListener('input',render);input.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();e.stopPropagation();if(results.childElementCount===1)results.firstElementChild.click();}});
menu.addEventListener('toggle',()=>{if(!menu.open){input.value='';render();}});
menu.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.open){e.stopPropagation();menu.open=false;menu.querySelector('summary').focus();}});
})();
