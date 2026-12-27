(()=>{'use strict';
const catalog={icon:[['star','星','✦'],['moon','月','☾'],['book','知識','▤']],frame:[['gold','黄金','#eac75f'],['silver','銀','#c6d6ef'],['blue','蒼','#78baff']],background:[['night','夜空','#142449'],['dawn','黎明','#64445e'],['forest','森林','#214b49']]};
const defaults={icon:'star',frame:'gold',background:'night'};
let scope=null,revision=0,refresh=()=>{};
const key=()=>scope===null?null:'manakuru.game.profile.v1.'+scope;
function normalize(raw){const out={...defaults};for(const k of Object.keys(catalog))if(catalog[k].some(x=>x[0]===raw?.[k]))out[k]=raw[k];return out;}
function read(){try{return normalize(JSON.parse(localStorage.getItem(key())||'null'));}catch{return {...defaults};}}
function setScope(uid){revision++;scope=uid?'user:'+uid:'guest';refresh();}
window.addEventListener('manakuru-auth-state-changed',e=>setScope(e.detail?.userId));
async function resolve(){const r=++revision;scope=null;refresh();try{const bridge=window.ManakuruAccountBridge;if(!bridge)throw Error('auth unavailable');const uid=await bridge.getCurrentUserId();if(r===revision)setScope(uid);}catch{if(r===revision)refresh();}}
function el(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;}
function render(root){let tab='icon';const panel=el('section','gp-panel');root.append(panel);function draw(){if(!panel.isConnected)return;panel.replaceChildren();const state=read();const preview=el('div','gp-preview');preview.style.background=catalog.background.find(x=>x[0]===state.background)[2];const avatar=el('div','gp-avatar',catalog.icon.find(x=>x[0]===state.icon)[2]);avatar.style.borderColor=catalog.frame.find(x=>x[0]===state.frame)[2];preview.append(avatar,el('strong','','マイプロフィール'),el('small','',scope===null?'アカウント確認中':scope==='guest'?'ゲスト・端末内保存':'自分専用・端末内保存'));panel.append(preview);const tabs=el('div','gp-tabs');for(const [k,label] of [['icon','アイコン'],['frame','フレーム'],['background','背景']]){const b=el('button','gp-tab',label);b.type='button';b.setAttribute('aria-pressed',String(tab===k));b.onclick=()=>{tab=k;draw();};tabs.append(b);}panel.append(tabs);const options=el('div','gp-options');const status=el('p','gp-status',scope===null?'確認が完了するまで編集できません。':'無料の初期装備・選択すると保存されます。');for(const [id,label,visual] of catalog[tab]){const b=el('button','gp-option');b.type='button';b.disabled=scope===null;b.setAttribute('aria-pressed',String(state[tab]===id));const sample=el('span','gp-sample',tab==='icon'?visual:'');if(tab!=='icon')sample.style.background=visual;b.append(sample,el('span','',label));b.onclick=()=>{if(scope===null)return;try{localStorage.setItem(key(),JSON.stringify({...read(),[tab]:id}));draw();}catch{status.textContent='保存できませんでした。端末の保存設定を確認してください。';}};options.append(b);}panel.append(options,status);}
refresh=draw;draw();resolve();}
window.addEventListener('storage',e=>{if(e.key===key())refresh();});window.ManakuruGameProfile=Object.freeze({render,normalize});
})();
