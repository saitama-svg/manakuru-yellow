/* v169: private, local memory constellation. No currency rewards. */
(function(root){
'use strict';
const DAY=86400000, prefix='manakuru.game.stars.v1.';
function key(pair){return JSON.stringify(pair.map(x=>String(x).normalize('NFC').trim()).sort());}
function day(t){return new Date(t+9*3600000).toISOString().slice(0,10);}
function advance(state,event,now){
 if(event.result!==true||!Array.isArray(event.pair)||event.pair.length!==2||!event.pair.every(x=>typeof x==='string'&&x.trim()))return false;
 const k=key(event.pair); let p=state.points.find(x=>x.key===k);
 if(!p){if(state.points.length>=3)return false;state.points.push({key:k,first:now,mastered:false});return true;}
 if(!p.mastered&&day(p.first)!==day(now)&&now>p.first&&(event.due===true||(event.reviewDisabled===true&&now-p.first>=DAY))){p.mastered=true;return true;}return false;
}
if(typeof module!=='undefined')module.exports={advance,key,day};
if(!root||!root.document)return;
let owner=null, generation=0;
function select(uid){generation++;owner=prefix+(uid?'user:'+uid:'guest');}
root.addEventListener('manakuru-auth-state-changed',e=>select(e.detail.userId));
async function resolve(){const g=++generation;try{const uid=await root.ManakuruAccountBridge.getCurrentUserId();if(g===generation)select(uid);}catch{}}
resolve();
function read(){if(!owner)throw Error('account pending');const raw=localStorage.getItem(owner);const s=raw?JSON.parse(raw):{points:[]};if(!Array.isArray(s.points)||s.points.length>3||s.points.some(p=>typeof p.key!=='string'||!Number.isFinite(p.first)||typeof p.mastered!=='boolean'))throw Error('invalid data');return s;}
function record(events){try{if(!owner)return;const s=read();let changed=false;const now=Date.now();for(const e of events)changed=advance(s,e,now)||changed;if(changed){localStorage.setItem(owner,JSON.stringify(s));root.dispatchEvent(new Event('manakuru-stars-changed'));}}catch(e){console.warn('星図の保存に失敗',e);}}
function render(parent){const panel=document.createElement('section');panel.className='gs-panel';parent.append(panel);function draw(){try{const s=read(),n=s.points.filter(p=>p.mastered).length;const xy=[[160,35],[55,150],[265,150]];panel.innerHTML='<h3>はじまりの三角形</h3><svg viewBox="0 0 320 180" role="img" aria-label="星図の進捗">'+[[0,1],[1,2],[2,0]].filter(([a,b])=>s.points[a]?.mastered&&s.points[b]?.mastered).map(([a,b])=>`<path d="M${xy[a].join(' ')} L${xy[b].join(' ')}" stroke="#ffd83d" stroke-width="2"/>`).join('')+xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="9" fill="${s.points[i]?.mastered?'#ffd83d':s.points[i]?'white':'none'}" stroke="#b7c9e8"/><text x="${x}" y="${y+25}" text-anchor="middle" fill="white" font-size="11">${s.points[i]?.mastered?'定着':s.points[i]?'点灯':'未点灯'}</text>`).join('')+'</svg><strong>'+n+' / 3　'+(n===3?'星図完成！':'後日の復習で星をつなごう')+'</strong><p>初回の○で点灯。別の日に復習期限を迎えて○で定着します。間違えても星は消えません。</p><small>この端末・アカウント内の記録です。</small>';}catch{panel.textContent='星図の記録を確認できません。再読み込みしてください。';}}draw();root.addEventListener('manakuru-stars-changed',draw);root.addEventListener('manakuru-auth-state-changed',draw);return()=>{root.removeEventListener('manakuru-stars-changed',draw);root.removeEventListener('manakuru-auth-state-changed',draw);};}
root.ManakuruStars={record,render};
})(typeof window==='undefined'?null:window);
