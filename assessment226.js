/* Course tests v226. Only explicit final submission writes a score. */
(()=>{
  'use strict';
  const M=window.ManakuruMastery226, bank=window.ManakuruBank226||[];
  if(!M)return;
  function add(p,t,c='',text){
    const el=document.createElement(t);el.className=c;
    if(text!==undefined)el.textContent=text;
    p.append(el);return el;
  }
  function button(p,c,text,fn){
    const b=add(p,'button',c,text);b.type='button';b.onclick=fn;return b;
  }
  const dlg=add(document.body,'dialog','ex226');
  dlg.setAttribute('aria-label','講座テストと習熟度');
  const top=add(dlg,'div','ex-top');
  add(top,'span','ex-symbol','✓');
  const title=add(top,'strong','','講座テスト');
  const close=button(top,'ex-close','×',leave);close.setAttribute('aria-label','テストを閉じる');
  const rail=add(dlg,'div','ex-rail');
  const main=add(dlg,'div','ex-main');
  const foot=add(dlg,'div','ex-foot');
  const modes={unit:'単元',chapter:'章末',final:'総合'};
  const fmt=at=>new Date(at+32400000).toISOString().slice(0,10).replaceAll('-','/');
  const pct=(a,n)=>Math.floor(100*a/n)+'%';
  let state=null;
  function owner(){
    try{return parent.ManakuruStars?parent.ManakuruStars.owner():'guest'}catch{return null}
  }
  function closeNow(){
    state=null;dlg.close();main.replaceChildren();foot.replaceChildren();
  }
  function leave(){
    if(!state?.attempt||confirm('途中の解答を破棄して閉じますか？ 採点前の記録は残りません。'))closeNow();
  }
  dlg.addEventListener('cancel',e=>{e.preventDefault();leave()});
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  function guard(){
    if(!state)return false;
    if(state.owner!==owner()){closeNow();return false}
    return true;
  }
  function account(e){
    if(state&&state.owner!==(e.detail?.userId?'user:'+e.detail.userId:'guest'))closeNow();
  }
  function bind(){
    try{parent.addEventListener('manakuru-auth-state-changed',account);parent.addEventListener('manakuru-stars-changed',guard)}catch{}
  }
  bind();window.addEventListener('pageshow',bind);
  window.addEventListener('pagehide',()=>{
    closeNow();
    try{parent.removeEventListener('manakuru-auth-state-changed',account);parent.removeEventListener('manakuru-stars-changed',guard)}catch{}
  });
  function show(courses,save=true,unit,mode="unit"){
    const c=courses[0];
    state={courses,c,owner:owner(),save:save&&location.protocol!=='file:',mode,unit:unit||c.units[0].id};
    if(!dlg.open)dlg.showModal();
    setup();
  }
  function reset(name,ratio=0){
    title.textContent=name;
    main.replaceChildren();foot.replaceChildren();main.scrollTop=0;
    rail.style.setProperty('--ex-pct',ratio*100+'%');
    const box=add(main,'div','ex-box');
    box.tabIndex=-1;box.focus({preventScroll:true});
    return box;
  }
  function key(){
    const {c,unit,mode,owner}=state;
    const target=mode==='final'?'all':mode==='chapter'?c.units.find(u=>u.id===unit).chapter:unit;
    return 'manakuru.assessment226.v1.'+[owner,c.id,mode,target].map(encodeURIComponent).join('.');
  }
  function restore(){
    const s=state;s.notice='';s.row=null;
    if(!s.save){s.notice='プレビューの結果は保存されません。';return}
    if(!s.owner){s.notice='利用者の確認中です。今回は保存されません。';return}
    try{s.row=M.read(localStorage,key())}
    catch{s.notice='保存領域を確認できません。以前の記録は上書きしません。'}
  }
  function persist(row){
    const s=state;
    if(s.notice||!guard())return;
    try{
      const k=key(),prior=M.read(localStorage,k);
      if(JSON.stringify(prior)!==JSON.stringify(s.row)){
        s.notice='別の画面で記録が変わったため、この結果は保存していません。';return;
      }
      localStorage.setItem(k,JSON.stringify(row));s.row=row;return true;
    }catch{s.notice='保存できませんでした。空き容量やブラウザの設定を確認してください。'}
  }
  function select(p,label,pairs,current,onchange){
    const l=add(p,'label','ex-field',label);
    const sel=add(l,'select');sel.setAttribute('aria-label',label);
    for(const [value,text] of pairs)add(sel,'option','',text).value=value;
    sel.value=current;
    sel.onchange=()=>{onchange(sel.value);setup();main.querySelectorAll('select')[Array.from(p.querySelectorAll('select')).indexOf(sel)]?.focus({preventScroll:true})};
  }
  function scope(){
    const {mode,c,unit}=state;
    const u=c.units.find(x=>x.id===unit);
    return mode==='final'?c.title:mode==='chapter'?c.chapters[u.chapter]:u.title;
  }
  function metric(el,key,value){
    const d=add(el,'div');add(d,'small','',key);add(d,'strong','',value);
  }
  function setup(){
    if(!guard())return;
    const s=state,c=s.c;
    s.attempt=null;s.result=null;s.reward=0;
    restore();
    const p=reset('講座テスト'), panel=add(p,'div','ex-config');
    const u=c.units.find(x=>x.id===s.unit);
    const target=s.mode==='unit'?s.unit:u.chapter;
    const opts=add(panel,'div','ex-options');
    if(s.courses.length>1)select(opts,'講座',s.courses.map(x=>[x.id,x.title]),c.id,id=>{
      s.c=s.courses.find(x=>x.id===id);s.unit=s.c.units[0].id;
    });else add(opts,'h2','',c.title);
    const tabs=add(opts,'div','ex-tabs');
    for(const [v,label] of Object.entries(modes)){
      const b=button(tabs,'',label,()=>{s.mode=v;setup();main.querySelector('.ex-tabs [aria-pressed=true]').focus({preventScroll:true})});
      b.setAttribute('aria-pressed',String(s.mode===v));
    }
    if(s.mode!=='final'){
      select(opts,'章',c.chapters.map((x,i)=>[String(i),'第'+(i+1)+'章　'+x]),u.chapter,x=>s.unit=c.units.find(z=>z.chapter===x).id);
      if(s.mode==='unit')select(opts,'単元',c.units.filter(x=>x.chapter===u.chapter).map(x=>[x.id,(c.units.indexOf(x)+1)+'　'+x.title]),u.id,x=>s.unit=x);
    }
    const items=M.makeTest(c,s.mode,target);
    if(s.row){
      const prev=s.row.last;
      const available=new Set(c.units.flatMap(x=>x.questions.map(q=>q.id)));
      if(prev.total!==items.length||[...prev.assisted,...prev.missed].some(id=>!available.has(id))){
        s.row=null;s.notice='出題内容が変わったため、以前の記録は上書きしません。';
      }
    }
    const total=items.length,need=Math.ceil(total*0.8);
    add(opts,'p','ex-rule',total+'問中 '+need+'問を自力で正解すると合格');
    const status=add(panel,'div','ex-history');
    const row=s.row,r=row?.last;
    add(status,'small','','この範囲の習熟度');
    add(status,'h2','',M.retention(row));
    const grid=add(status,'div','ex-stats');
    metric(grid,'直近の自力正解',r?pct(r.solo,r.total):'—');
    metric(grid,'最高',r?pct(row.best,r.total):'—');
    metric(grid,'合格記録',row?.passedAt?'達成済み':'未達成');
    if(r)add(status,'p','ex-past',fmt(r.at)+'　'+row.runs+'回受験 ・ ヒント正解 '+r.help+'問 ・ 誤答 '+r.missed.length+'問');
    else add(status,'p','ex-past ex-empty','まずはテストで今の実力を確かめよう。');
    const ids=r?[...r.missed,...r.assisted].filter(id=>!r.recovered.includes(id)):[];
    if(ids.length){
      button(status,'ex-correct','自力でもう一度　'+ids.length+'問',()=>{
        const items=c.units.flatMap(x=>M.makeTest(c,'unit',x.id)).filter(q=>ids.includes(q.id));
        if(items.length)begin(items,true);
      });
    }
    const help=add(p,'details','ex-details');
    add(help,'summary','','出題方法と習熟度の見方');
    add(help,'p','','単元は全問、章末は各単元から最大2問、総合は各単元から1問。問題と選択肢の順番は毎回変わります。');
    add(help,'p','','合格は自力正解80％以上。一度ヒントを開くと、戻っても自力正解にはなりません。誤答とヒント正解は「自力でもう一度」で復習できます。復習で元の得点は変わりません。合格後も、直近の自力正答率で今の状態を表示します。別の日に続けて合格すると「別日にも合格」、受験から7日たつと「再確認の時期」と表示します。');
    add(p,'p','ex-note',s.notice||(bank.includes(s.c)?'ログイン中は同期。公式単元の初回合格・別日定着確認で各15育成XP（相棒がいる場合）。通常XP・MC・修了記録は変わりません。':'分岐先を含む選択問題が対象。結果はこのブラウザに講座の版ごとに保存します。'));
    button(foot,'','閉じる',closeNow);
    button(foot,'ex-primary',modes[s.mode]+'テストを始める',()=>begin(items,false));
  }
  function begin(items,review){
    if(!guard()||state.attempt||!items.length)return;
    state.reward=0;state.attempt={items,review,i:0,answers:items.map(()=>({hint:false,pick:null}))};
    question();
  }
  function question(){
    const a=state.attempt,{items,i,answers}=a,q=items[i],ans=answers[i];
    const p=reset((a.review?'解き直し':modes[state.mode]+'テスト')+'　'+(i+1)+' / '+items.length,i/items.length);
    p.classList.add('ex-question');
    const pane=add(p,'div','ex-prompt');
    add(pane,'span','ex-kicker',q.unit);
    add(pane,'h2','',q.prompt);
    if(q.hint){
      const hint=button(pane,'ex-hint',ans.hint?'ヒント使用済み':'ヒントを見る',()=>{
        ans.hint=true;hint.disabled=true;hint.textContent='ヒント使用済み';tip.hidden=false;
      });
      hint.disabled=ans.hint;
      const tip=add(pane,'p','ex-tip',q.hint);tip.setAttribute('role','status');tip.hidden=!ans.hint;
    }
    const choices=add(p,'div','ex-choices');
    const buttons=q.order.map((id,k)=>{
      const b=button(choices,'ex-answer','',()=>{
        ans.pick=id;buttons.forEach((el,j)=>el.setAttribute('aria-pressed',String(j===k)));next.disabled=false;
      });
      b.setAttribute('aria-pressed',String(ans.pick===id));
      add(b,'b','',String.fromCharCode(65+k));add(b,'span','',q.choices[id]);return b;
    });
    const prev=button(foot,'','戻る',()=>{if(a.i>0){a.i--;question()}});
    prev.disabled=i===0;
    const next=button(foot,'ex-primary',i+1===items.length?'採点する':'次へ　›',()=>{
      if(!guard()||state.attempt!==a||i!==a.i||ans.pick===null)return;
      if(i+1===items.length)submit();
      else{a.i++;question()}
    });
    next.disabled=ans.pick===null;
  }
  function submit(){
    const s=state,a=s.attempt;
    const score=M.grade(a.items,a.answers);
    s.attempt=null;
    if(a.review){
      const solved=a.items.filter((q,i)=>!a.answers[i].hint&&a.answers[i].pick===q.answer).map(x=>x.id);
      if(s.row&&solved.length){
        const row=s.row;
        persist({...row,last:{...row.last,recovered:[...new Set([...row.last.recovered,...solved])]}});
      }
    }else {
      const saved=persist(M.update(s.row,score,Date.now()));
      if(saved&&bank.includes(s.c)&&s.mode==='unit'&&score.pass){
        try{s.reward=parent.ManakuruCompanion?.courseReward(s.owner,s.c.id,s.unit,s.row)||0;}catch{s.reward=-1;}
      }
    }
    s.result={a,score};result();
  }
  function result(){
    const s=state,{a,score}=s.result,{total,solo,help,missed,pass}=score;
    const p=reset(a.review?'復習の結果':'採点結果',1);
    p.classList.add('ex-result');
    const hero=add(p,'div','ex-score');
    const circle=add(hero,'div','ex-ring');circle.style.setProperty('--score',100*solo/total+'%');
    const center=add(circle,'div');add(center,'strong','',pct(solo,total));add(center,'small','','自力正解');
    const caption=add(hero,'div');
    add(caption,'small','',scope());
    add(caption,'h2','',a.review?(solo===total?'全問クリア！':'あと'+(total-solo)+'問を復習'):pass?'合格！':'あと'+(Math.ceil(total*.8)-solo)+'問で合格');
    add(caption,'p','','正解 '+(solo+help)+' / '+total+' 問'+(a.review?'　元の得点は維持':'　自力80％で合格'));
    const grid=add(p,'div','ex-stats');
    metric(grid,'自力で正解',solo+'問');metric(grid,'ヒントで正解',help+'問');metric(grid,'誤答',missed.length+'問');
    add(p,'p','ex-note',s.notice||('端末に保存済み　'+M.retention(s.row)+(s.row.passedAt?' ・ 合格記録あり':'')));
    if(s.reward>0)add(p,'p','ex-note','✦ 相棒の育成XP +'+s.reward);else if(s.reward===-1)add(p,'p','ex-note','育成報酬を確認できませんでした。テスト記録は保存済みです。');
    const list=add(p,'div','ex-list');
    const focus=[];
    for(const [i,q] of a.items.entries()){
      const ans=a.answers[i],ok=q.answer===ans.pick;
      if(!ok||ans.hint)focus.push(q);
      const det=add(list,'details');const line=add(det,'summary');
      add(line,'b',!ok?'ex-err':ans.hint?'ex-used':'ex-good',!ok?'誤答':ans.hint?'ヒント':'自力');
      add(line,'span','',q.unit+'　·　問'+(i+1));
      add(det,'strong','',q.prompt);
      if(!ok)add(det,'p','','あなたの答え　'+q.choices[ans.pick]);
      add(det,'p','ex-key','正解　'+q.choices[q.answer]);
      const why=q.explanations?.[ans.pick]||q.why;if(why)add(det,'p','',why);
    }
    button(foot,'','範囲を選ぶ',setup);
    if(focus.length)button(foot,'ex-primary','自力でもう一度　'+focus.length+'問',()=>begin(focus.map(q=>({...q,order:q.order.slice(1).concat(q.order[0])})),true));
    else button(foot,'ex-primary','閉じる',closeNow);
  }
  function openReview(){
    const o=owner();state={owner:o,attempt:null};if(!dlg.open)dlg.showModal();
    const p=reset('講座の復習');
    let result;try{result=window.ManakuruReview227.entries(localStorage,o,bank,M)}catch{result={items:[],errors:1}}
    add(p,'p','ex-note','公式講座のテスト記録から復習日を計算します。端末内のみ・問題集の復習とは別です。');
    if(!o)add(p,'p','','利用者を確認できません。');
    if(result.errors)add(p,'p','ex-note','読み込めない記録があります。元の記録は変更していません。');
    for(const ready of [true,false]){
      const items=result.items.filter(x=>x.ready===ready);
      add(p,'h2','',ready?'今日の復習 ('+items.length+')':'今後の予定 ('+items.length+')');
      if(!items.length)add(p,'p','','予定はありません。');
      for(const item of items){const box=add(p,'div','ex-history');add(box,'small','',item.courseTitle+' / '+modes[item.mode]);add(box,'strong','',item.title);add(box,'p','',item.reason+' · '+new Date(item.due*86400000).toISOString().slice(0,10)+(item.pending?' · '+item.pending+'問':''));
        button(box,'ex-correct',item.pending?'解き直しへ':'テストへ',()=>{if(!guard())return;const c=bank.find(x=>x.id===item.course);show([c,...bank.filter(x=>x!==c)],true,item.unit,item.mode)});
      }
    }
    button(foot,'','閉じる',closeNow);
  }
  const portal=document.getElementById('coursePortal');
  if(portal&&bank.length){
    const line=portal.querySelector('p');
    if(line){line.classList.add('ex-entry');button(line,'ex-launch','テスト・習熟度',()=>show(bank));
      const review=button(line,'ex-launch','講座の復習',openReview);
      function refresh(){try{const r=window.ManakuruReview227.entries(localStorage,owner(),bank,M);const n=r.items.filter(x=>x.ready).length;review.textContent='講座の復習'+(n?' ('+n+')':'')}catch{review.textContent='講座の復習'}}
      refresh();window.addEventListener('focus',refresh);window.addEventListener('pageshow',refresh);window.addEventListener('storage',refresh);dlg.addEventListener('close',refresh);
      try{parent.addEventListener('manakuru-auth-state-changed',refresh)}catch{}
    }
  }
  window.ManakuruTests226=Object.freeze({
    official(){show(bank)},
    unit(course,unit){const c=bank.find(x=>x.id===course);if(!c?.units.some(u=>u.id===unit))throw Error("単元が見つかりません");show([c,...bank.filter(x=>x!==c)],true,unit);},
    draft(c,saved){
      const model=window.ManakuruCourse225;
      if(model.validate(c).length)throw Error('講座と選択問題の入力を確認してください。');
      show([M.fromDraft(c)],saved);
    }
  });
})();
