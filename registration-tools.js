(function(){
'use strict';
function duplicates(raw){const seen=new Map(), hits=[];String(raw).split(/\r?\n/).forEach((line,i)=>{const t=line.indexOf('\t');if(t<0)return;const q=line.slice(0,t).trim(),a=line.slice(t+1).trim();if(!q||!a)return;const key=JSON.stringify([q,a]);if(seen.has(key))hits.push(i);else seen.set(key,i);});return hits;}
function remove(raw){const hits=new Set(duplicates(raw));return String(raw).split(/\r?\n/).filter((_,i)=>!hits.has(i)).join('\n');}
if(typeof module!=='undefined')module.exports={duplicates,remove};
if(typeof document==='undefined')return;
const input=document.getElementById('dataInput'), status=document.getElementById('regToolsStatus'), clean=document.getElementById('regRemoveDuplicates'), next=document.getElementById('regNextIssue');if(!input||!status||!clean||!next)return;
function issues(){return String(input.value).split(/\r?\n/).map((line,i)=>({line,i})).filter(({line})=>{if(!line.trim())return false;const t=line.indexOf('\t');return t<0||!line.slice(0,t).trim()||!line.slice(t+1).trim();});}
function refresh(){const n=duplicates(input.value).length,m=issues().length;status.textContent=`完全一致の重複 ${n}件・入力不備 ${m}行`;clean.disabled=!n;next.disabled=!m;}
clean.addEventListener('click',()=>{const n=duplicates(input.value).length;if(!n||!confirm(`問題と答えが完全一致する重複 ${n}件を入力欄から除きますか？ 保存済み教材は変更しません。`))return;input.value=remove(input.value);input.dispatchEvent(new Event('input',{bubbles:true}));});
next.addEventListener('click',()=>{const rows=issues();if(!rows.length)return;const offsets=[0];for(const match of input.value.matchAll(/\r?\n/g))offsets.push(match.index+match[0].length);const row=rows.find(r=>offsets[r.i]>input.selectionStart)||rows[0];input.focus();input.setSelectionRange(offsets[row.i],offsets[row.i]+row.line.length);});
input.addEventListener('input',refresh);document.getElementById('registerTab')?.addEventListener('click',()=>setTimeout(refresh,0));document.getElementById('useFormattedBtn')?.addEventListener('click',()=>setTimeout(refresh,0));
new MutationObserver(refresh).observe(document.getElementById('registrationAuditMessage'),{childList:true,subtree:true,characterData:true});refresh();
})();
