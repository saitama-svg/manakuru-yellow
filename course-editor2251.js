(()=>{'use strict';const $=id=>document.getElementById(id),api=window.ManakuruCourse225,store=api.createStore(localStorage,'device-private-drafts2251');let course,dirty=false;const uid=()=> 'id-'+(crypto.randomUUID?crypto.randomUUID():Array.from(crypto.getRandomValues(new Uint32Array(4)),x=>x.toString(16)).join('-'));const block=()=>({id:uid(),type:'text',data:{text:''}}),unit=()=>({id:uid(),title:'新しい単元',blocks:[block()]}),chapter=()=>({id:uid(),title:'新しい章',units:[unit()]});const fresh=()=>({schemaVersion:1,id:uid(),revision:1,title:'新しい講座',subject:'数学',chapters:[chapter()]});const status=t=>{$('status').textContent=t};const change=()=>{dirty=true;status('未保存の変更があります')};function el(tag,text,parent){const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(parent)parent.append(n);return n}function btn(p,t,fn){const b=el('button',t,p);b.type='button';b.onclick=fn;return b}function field(p,t,v,fn,multi=false){const l=el('label',t,p),n=el(multi?'textarea':'input',undefined,l);n.value=v??'';n.oninput=()=>{fn(n.value);change()};return n}// v225.4. Optional links use stable IDs scoped to one unit.
function targetLabel(unit,id){
 const i=unit.blocks.findIndex(b=>b.id===id),b=unit.blocks[i];
 if(!b)return '見つからない教材';
 const t=b.data.prompt||b.data.text||b.data.alt||b.data.caption||names[b.type];
 return '教材 '+(i+1)+'　'+String(t).slice(0,24);
}
function pickTarget(parent,k,u,value,label,initial,write){
 const box=el('label',label,parent),select=el('select',undefined,box);
 el('option',initial,select).value='';
 // Populate only on opening the controls, so large drafts stay responsive.
 function refreshTargets(){
   const selected=value;
   select.length=1;
   for(let i=u.blocks.indexOf(k)+1;i<u.blocks.length;i++){
     const candidate=u.blocks[i];
     const t=candidate.data.prompt||candidate.data.text||candidate.data.alt||candidate.data.caption||names[candidate.type];
     el('option','教材 '+(i+1)+'　'+String(t).slice(0,24),select).value=candidate.id;
   }
   if(selected&&![...select.options].some(o=>o.value===selected)){
     el('option',targetLabel(u,selected)+'（指定を確認）',select).value=selected;
   }
   select.value=selected||'';
 }
 parent.addEventListener('toggle',()=>{if(parent.open)refreshTargets()});
 select.onfocus=refreshTargets;
 select.onchange=()=>{value=select.value;write(value);change()};
 return select;
}
function choiceEditor(d,k,u){
 el('p','答えを選んだ後の説明を、選択肢ごとに設定できます。',d).className='ce-tip';
 k.data.options.forEach((o,n)=>{
   const part=el('div',undefined,d);part.className='ce-choice';
   const line=el('div',undefined,part);line.className='ce-line';
   field(line,'選択肢 '+(n+1),o.text,v=>o.text=v);
   const l=el('label',undefined,line),r=el('input',undefined,l);
   r.type='radio';r.name=k.id;r.checked=k.data.correctId===o.id;
   r.onchange=()=>{k.data.correctId=o.id;change()};
   l.append(' 正解');
   const more=el('details',undefined,part),summary=el('summary','',more);
   const next=()=>Object.hasOwn(k.branches||{},o.id)?k.branches[o.id]:'';
   const reflect=()=>{summary.textContent='解説・分岐'+(o.feedback?.trim()||next()?'　設定済み':'　任意')};
   const text=field(more,'この答えを選んだときの解説',o.feedback,v=>{
     if(v.trim())o.feedback=v;else delete o.feedback;
     reflect();
   },true);
   text.maxLength=600;text.placeholder='例　12は底辺。直角の向かいの辺を探そう。';
   if(u.blocks.at(-1)!==k||next()){
     pickTarget(more,k,u,next(),'次の教材','共通の進み方に従う',id=>{
       const map=new Map(Object.entries(k.branches||{}));
       if(id)map.set(o.id,id);else map.delete(o.id);
       if(map.size)k.branches=Object.fromEntries(map);else delete k.branches;
       reflect();
     });
   }else el('small','後ろに教材を追加すると、次の教材も選べます。',more);
   reflect();
 });
}
function defaultLink(d,k,u){
 const panel=el('details',undefined,d);panel.className='ce-link';
 const summary=el('summary','',panel);
 const reflect=()=>{summary.textContent='次の教材　'+(k.next?targetLabel(u,k.next):'並び順')};
 pickTarget(panel,k,u,k.next,'共通の進み方','並び順',id=>{
   if(id)k.next=id;else delete k.next;
   reflect();
 });
 el('small','選択肢ごとの指定を優先します。元に戻る分岐は設定できません。',panel);
 reflect();
}
function checkLinks(c){
 const errors=api.validate(c);
 if(errors.some(s=>s.includes('cycle detected')))throw Error('分岐先から元の教材に戻っています。「次の教材」の指定と並び順を確認してください。');
 if(errors.some(s=>/invalid next|invalid branch/.test(s)))throw Error('分岐先を同じ単元の教材から選び直してください。');
}

function listTools(p,a,i){btn(p,'↑',()=>{if(i>0){[a[i-1],a[i]]=[a[i],a[i-1]];change();render()}}).disabled=i===0;btn(p,'↓',()=>{if(i<a.length-1){[a[i+1],a[i]]=[a[i],a[i+1]];change();render()}}).disabled=i===a.length-1;btn(p,'削除',()=>{
 if(a[i].type&&a.some(b=>b.next===a[i].id||Object.values(b.branches||{}).includes(a[i].id))){
   alert('分岐先に指定されています。先に「次の教材」の指定を解除してください。');return;
 }
 if(a.length>1&&confirm('この項目を削除しますか？')){a.splice(i,1);change();render()}}).disabled=a.length<=1}const names={text:'解説',heading:'見出し',point:'ポイント',math:'数式（簡易TeX）',image:'画像（HTTPS URL）',diagram:'図解（縦型フロー）',video:'動画リンク',dialogue:'会話',choice:'選択問題'};function render(){const p=$('editor');p.replaceChildren();field(p,'講座名',course.title,v=>course.title=v);field(p,'教科',course.subject,v=>course.subject=v);course.chapters.forEach((c,i)=>{const a=el('section',undefined,p);el('h2','第'+(i+1)+'章',a);field(a,'章名',c.title,v=>c.title=v);listTools(a,course.chapters,i);c.units.forEach((u,j)=>{const b=el('article',undefined,a);el('h3','単元 '+(j+1),b);field(b,'単元名',u.title,v=>u.title=v);listTools(b,c.units,j);u.blocks.forEach((k,z)=>{const d=el('article',undefined,b);el('strong','教材 '+(z+1),d);const l=el('label','種類',d),s=el('select',undefined,l);Object.entries(names).forEach(([v,t])=>{const o=el('option',t,s);o.value=v});s.value=k.type;s.onchange=()=>{if(!confirm('教材の種類を変更すると、この部品の内容がリセットされます。')){s.value=k.type;return}k.type=s.value;k.data=k.type==='choice'?{prompt:'',options:[{id:uid(),text:''},{id:uid(),text:''}],correctId:''}:{text:''};delete k.branches;change();render()};if(k.type==='choice'){field(d,'問題文',k.data.prompt,v=>k.data.prompt=v,true);choiceEditor(d,k,u);btn(d,'選択肢追加',()=>{if(k.data.options.length<10){k.data.options.push({id:uid(),text:''});change();render()}})}else if(['image','video'].includes(k.type)){field(d,'HTTPS URL',k.data.url,v=>k.data.url=v);if(k.type==='image')field(d,'画像の説明（代替テキスト）',k.data.alt,v=>k.data.alt=v);field(d,'補足',k.data.caption,v=>k.data.caption=v)}else field(d,k.type==='diagram'?'1行につき1つの項目':k.type==='math'?'簡易TeX（\\frac{a}{b}, \\sqrt{x}, x^{2}）':'内容',k.data.text,v=>k.data.text=v,true);if(u.blocks.length>z+2||k.next)defaultLink(d,k,u);
listTools(d,u.blocks,z)});btn(b,'＋ 教材を追加',()=>{u.blocks.push(block());change();render()})});btn(a,'＋ 単元を追加',()=>{c.units.push(unit());change();render()})});btn(p,'＋ 章を追加',()=>{course.chapters.push(chapter());change();render()})}function refresh(){const s=$('saved');s.replaceChildren();const blank=el('option','選択してください',s);blank.value='';store.read().courses.forEach(c=>{const o=el('option',c.title,s);o.value=c.id});s.value=course.id}function guard(){return !dirty||confirm('未保存の変更を破棄しますか？')}function run(fn){try{fn()}catch(e){status('操作できません：'+e.message);$('status').scrollIntoView({block:'center'})}}$('new').onclick=()=>{if(guard()){course=fresh();dirty=false;render();status('新規教材')}};$('open').onclick=()=>run(()=>{if(!guard())return;const c=store.read().courses.find(c=>c.id===$('saved').value);if(c){course=c;dirty=false;render();status('教材を開きました')}});$('save').onclick=()=>run(()=>{const old=store.read().courses.find(c=>c.id===course.id);const copy=JSON.parse(JSON.stringify(course));copy.revision=old?course.revision+1:1;if(old&&old.revision!==course.revision)throw Error('別の画面で更新されています。保存済み教材を開き直してください');for(const c of copy.chapters)for(const u of c.units)for(const b of u.blocks){if(b.type==='choice'&&!b.data.prompt?.trim())throw Error('選択問題の問題文を入力してください');if(['image','video'].includes(b.type)&&!ManakuruCourseMedia2252.url(b.data.url))throw Error('有効なHTTPS URLを入力してください');if(b.type==='image'&&!b.data.alt?.trim())throw Error('画像の説明を入力してください');if(b.type==='diagram'&&(!b.data.text?.trim()||b.data.text.split('\n').filter(x=>x.trim()).length>12))throw Error('図解は1〜12行で入力してください');if(b.type==='math')ManakuruCourseMedia2252.math(b.data.text,document);}checkLinks(copy);course=store.saveCourse(copy);dirty=false;refresh();status('この端末に保存しました')});$('export').onclick=()=>run(()=>{const url=URL.createObjectURL(new Blob([JSON.stringify(course,null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='manakuru-course.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)});$('test226').onclick=()=>run(()=>{
 checkLinks(course);
 const current=store.read().courses.find(c=>c.id===course.id);
 const saved=!dirty&&current&&JSON.stringify(course)===JSON.stringify(current);
 window.ManakuruTests226.draft(course,!!saved);
});
$('play2253').onclick=()=>run(()=>{
 if(!window.ManakuruLesson2253)throw Error('授業画面を読み込めません。ページを更新してください。');
 checkLinks(course);window.ManakuruLesson2253.tryCourse(course);
});
$('preview').onclick=()=>{const p=$('previewArea');p.hidden=false;p.replaceChildren();el('h2',course.title,p);for(const c of course.chapters){el('h3',c.title,p);for(const u of c.units){el('h4',u.title,p);for(const b of u.blocks){const a=el('section',undefined,p);if(b.type==='choice'){el('p',b.data.prompt,a);b.data.options.forEach(o=>{
 el('p',(o.id===b.data.correctId?'✓ ':'・')+o.text,a);
 if(o.feedback?.trim())el('small','解説　'+o.feedback,a);
 const id=Object.hasOwn(b.branches||{},o.id)?b.branches[o.id]:b.next;
 if(id)el('div','→ '+targetLabel(u,id),a);
})}else if(!ManakuruCourseMedia2252.render(a,b))el('p',b.data.text,a)}}}p.scrollIntoView({block:'start'})};window.addEventListener('beforeunload',e=>{if(dirty){e.preventDefault();e.returnValue=''}});course=fresh();render();run(refresh);})();
