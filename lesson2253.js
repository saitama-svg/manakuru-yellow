/* マナクル YELLOW v225.4 — course player. No draft, grade, or reward writes. */
(() => {
  'use strict';
  const media = window.ManakuruCourseMedia2252;
  const model = window.ManakuruCourse225;
  const names = {lumidra:'ルミドラ', lunaris:'ルナリス', fleio:'フレイオ', nebula:'ネビュラ', steral:'ステラル', noc:'ノク'};
  const types = {heading:'見出し', text:'解説', point:'ポイント', dialogue:'会話', math:'数式',
    diagram:'図解', image:'画像', video:'動画', choice:'確認問題'};
  const node = (parent, tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text !== undefined) n.textContent = text;
    parent.append(n);
    return n;
  };
  const btn = (parent, cls, text, action) => {
    const n = node(parent, 'button', cls, text);
    n.type = 'button';
    n.onclick = action;
    return n;
  };
  const pad = n => String(n).padStart(2, '0');
  const copy = value => JSON.parse(JSON.stringify(value));
  const icons = {
    left:'M15 5l-7 7 7 7', right:'M9 5l7 7-7 7', close:'M6 6l12 12M18 6L6 18',
    star:'M12 2l2.8 7.2L22 12l-7.2 2.8L12 22l-2.8-7.2L2 12l7.2-2.8Z',
    list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
    check:'M4 12l5 5L20 6', repeat:'M4 5v6h6M4 11a8 8 0 1 1 1 6'
  };
  function icon(p, key) {
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    svg.setAttribute('class','lp-icon');
    const path = document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',icons[key]);
    svg.append(path);
    p.append(svg);
  }

  // The sample uses the same blocks as the editor. Only this local sample
  // receives the geometry controls, never a script or SVG from a draft.
  const choice = (id, prompt, options, correctId) => ({
    type:'choice', id, data:{prompt, options:options.map((text,i)=>({id:String(i),text})), correctId:String(correctId)}
  });
  const sample = {schemaVersion:1,revision:1,id:'demo-sin2253',title:'三角比のひみつ',subject:'数学Ⅰ',
    chapters:[{id:'chapter',title:'三角比',units:[{id:'first',title:'三角比のひみつ',blocks:[
      choice('predict','各辺を2倍にすると、\n高さ ÷ 斜辺はどうなる？',['半分になる','変わらない','2倍になる'],1),
      {id:'discover',type:'math',data:{text:'\\sin\\theta=\\frac{3}{5}=\\frac{6}{10}=0.6'}},
      choice('apply','角 θ の sin はいくつ？',['5 / 12','12 / 13','5 / 13','13 / 5'],2),
      choice('reverse','sin θ ＝ 0.6、斜辺が20。\n高さは？',['12','15','16'],0)
    ]}]}]};
  const slides = [
    {label:'予想', title:'比べてみよう', guide:'1倍と2倍を比べよう。斜辺は直角の向かいにある一番長い辺だよ。',
     reason:'高さは3から6、斜辺は5から10。どちらも2倍なので、割り算の答えは変わりません。'},
    {label:'発見', title:'同じ角度なら、比は同じ', guide:'角 θ（シータ）の向かいが「対辺」。この図では高さだよ。',
     caption:'sin（サイン）は「対辺 ÷ 斜辺」',note:'倍率を変えてみよう。角 θ が同じ直角三角形は相似だから、比はいつも同じです。'},
    {label:'確認', title:'違う角度でも試そう',guide:'今度は形が違うよ。左下の角 θ から見て、どの辺が対辺かな？',
     reason:'角 θ の向かいの辺が5、斜辺が13。底辺の12は使わないので、sin θ は 5 / 13 です。'},
    {label:'応用',title:'長さを逆算しよう', guide:'最初の三角形と角 θ が同じだよ。斜辺の長さと比から、高さを求めてみよう。',
     reason:'高さ ÷ 20 ＝ 0.6 なので、高さは 20 × 0.6 ＝ 12 です。'}
  ];
  // Authored responses, keyed by question ID and option ID. Never infer a
  // learner's thought process from the option's position or from free text.
  const explanations = new Map([
    ['predict', new Map([
      ['0',{focus:'高さも2倍',edge:'height',title:'高さの変化も見てみよう',line:'3 ÷ 5 ＝ 6 ÷ 10',
        text:'斜辺だけが2倍なら、比は半分。でも高さも3から6になるので、比は変わらないよ。'}],
      ['2',{focus:'斜辺も2倍',edge:'hyp',title:'割る数も2倍になるよ',line:'3 ÷ 5 ＝ 6 ÷ 10',
        text:'高さだけが2倍なら、比は2倍。斜辺も5から10になるので、比は変わらないよ。'}]
    ])],
    ['apply',new Map([
      ['0',{focus:'斜辺は13',edge:'hyp',title:'分母に入る辺を確認しよう',line:'sin θ ＝ 5 / 13',
        text:'高さの5は合っているよ。12は底辺。直角の向かいにある斜辺の13で割ろう。'}],
      ['1',{focus:'対辺は5',edge:'height',title:'角 θ の向かいはどこ？',line:'sin θ ＝ 5 / 13',
        text:'斜辺の13は合っているよ。12は角 θ に接する底辺。向かいにある高さの5を分子にしよう。'}],
      ['3',{focus:'対辺 ÷ 斜辺',edge:'ratio',title:'分子と分母の順を確認しよう',line:'13 ÷ 5 ＝ 2.6 ＞ 1',
        text:'斜辺は一番長い辺。対辺の5を斜辺の13で割ると、答えは1より小さくなるよ。'}]
    ])],
    ['reverse',new Map([
      ['1',{focus:'斜辺20が基準',edge:'hyp',title:'15を代入して確かめよう',line:'15 ÷ 20 ＝ 0.75 ≠ 0.6',
        text:'求める高さは斜辺の60％。20を10等分したうちの6つ分だから、2 × 6 ＝ 12 だよ。'}],
      ['2',{focus:'16は底辺',edge:'base',title:'底辺と高さを見分けよう',line:'20 × 0.6 ＝ 12',
        text:'16は角 θ に接する底辺の長さ。sin θ で求められるのは、角 θ の向かいにある高さだよ。'}]
    ])]
  ]);
  function hintFor(b,reply){
    if(!session.demo||!reply||reply.ok)return null;
    return explanations.get(b.id)?.get(reply.id);
  }

  function draw(parent, pos, scale, revealed, hint) {
    const [w,h,l] = pos===2 ? [12,5,13] : pos===3 ? [16,12,20] : [4*scale,3*scale,5*scale];
    const width=pos===2?260:pos===3?228:76*scale, x=pos===2?46:66, y=207;
    const a=x+width, height=width*h/w, top=y-height;
    const angle=Math.atan2(height,width), r=32;
    const opposite=pos===3&&!revealed?'?':String(h);
    const ns='http://www.w3.org/2000/svg';
    const shape=(p,tag,attrs,txt)=>{
      const n=document.createElementNS(ns,tag);
      for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
      if(txt!==undefined)n.textContent=txt;
      p.append(n);return n;
    };
    parent.replaceChildren();
    const svg=shape(parent,'svg',{viewBox:'0 0 392 254',role:'img',
      'aria-label':'左下に角θ、右下に直角。斜辺 '+l+'、高さ '+opposite+(pos===3?'、sin θ は 0.6':'、底辺 '+w)});
    const label=(tx,ty,t,fill='#254671',size=18)=>shape(svg,'text',{x:tx,y:ty,'text-anchor':'middle',fill,'font-size':size,'font-weight':750},t);
    if(pos<2){
      for(const k of [3,2,1])if(k!==scale)shape(svg,'path',{d:'M66 207l'+(76*k)+' -'+(57*k)+'v'+(57*k)+'Z',fill:'none',stroke:'#9ab6d6','stroke-width':1.5,'stroke-dasharray':'4 5'});
    }
    shape(svg,'path',{d:'M'+x+' '+y+'H'+a+'V'+top+'Z',fill:'#c7e3ff','fill-opacity':.63,stroke:'#386ce0','stroke-width':3.5,'stroke-linejoin':'round'});
    shape(svg,'path',{d:'M'+a+' '+top+'V'+y,stroke:'#d75439','stroke-width':4,'stroke-linecap':'round'});
    if(hint){
      const start=hint.edge==='height'?a:x, end=hint.edge==='base'?y:top;
      const path='M'+start+' '+y+'L'+a+' '+end+(hint.edge==='ratio'?'V'+y:'');
      shape(svg,'path',{d:path,fill:'none','stroke-linejoin':'round',stroke:'#ffce24','stroke-width':15,opacity:.63,'stroke-linecap':'round'});
      shape(svg,'path',{d:path,fill:'none','stroke-linejoin':'round',stroke:'#172f54','stroke-width':4,'stroke-linecap':'round'});
    }
    shape(svg,'path',{d:'M'+(a-13)+' '+y+'v-13h13',fill:'none',stroke:'#4673a3','stroke-width':1.7});
    shape(svg,'path',{d:'M'+x+' '+y+'h'+r+'A32 32 0 0 0 '+(x+r*Math.cos(angle))+' '+(y-r*Math.sin(angle))+'Z',fill:'#ffda43',stroke:'#ac7800','stroke-width':1.3});
    const radius=pos===2?78:scale===1&&pos<2?48:62;
    label(x+radius*Math.cos(angle/2),y-radius*Math.sin(angle/2)+6,'θ','#233e67',20);
    const mx=x+width/2, my=y-height/2;
    label(mx-25,my-16,'斜辺 '+l,'#2654bb',20);
    label(a+45,my+6,'高さ '+opposite,'#b84227',20);
    if(pos!==3||revealed)label(mx,y+26,String(w),'#476387',19);
    for(const [cx,cy] of [[x,y],[a,y],[a,top]])shape(svg,'circle',{cx,cy,r:4.3,fill:'#183f7e'});
  }
  function figure(p,pos,s,answered){
    const left=node(p,'div','lp-board');
    node(left,'span','lp-board-tag',pos<2?'相似な直角三角形':pos===2?'直角三角形':'sin θ ＝ 0.6');
    const hint=hintFor(s.pages[pos].b,s.replies.get(s.pages[pos].b.id));
    const picture=node(left,'div','lp-figure');
    const controls=node(left,'div','lp-controls');
    const scaleBtns=[];
    const redraw=()=>{
      draw(picture,pos,hint&&pos===0?2:s.scale,answered,hint);
      if(hint)picture.firstChild.setAttribute('aria-label',picture.firstChild.getAttribute('aria-label')+'。'+hint.focus);
      scaleBtns.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===s.scale)));
    };
    if(pos<2&&!hint){
      controls.setAttribute('role','group');controls.setAttribute('aria-label','三角形の倍率');
      for(let k=1;k<=3;k++)scaleBtns.push(btn(controls,'',k+'倍',()=>{s.scale=k;redraw();if(pos===1)updateRatio(p,k);}));
    }else node(controls,'span','lp-legend',hint?hint.focus:pos===2?'左下の角 θ に注目':'角 θ は最初と同じ');
    redraw();
  }
  function updateRatio(layout,k){
    const box=layout.querySelector('.lp-ratio');
    const text='\\sin\\theta=\\frac{'+3*k+'}{'+5*k+'}=0.6';
    box.replaceChildren(media.math(text,document));
    box.firstChild.setAttribute('aria-label','サイン シータ は '+3*k+' 割る '+5*k+' で 0.6');
  }
  function guideIdentity(){
    const fallback={id:'lumidra',stage:1,name:'ルミドラ'};
    try{
      const owner=parent.ManakuruStars?.owner();
      const c=parent.ManakuruCompanion?.summary();
      if(owner && c?.owner===owner && Object.hasOwn(names,c.active) && [1,2,3].includes(c.stage)){
        return {id:c.active,stage:c.stage,name:String(c.name||names[c.active]).slice(0,40)};
      }
    }catch{}
    return fallback;
  }
  const portrait = c => './assets/companions/'+pad(c.stage)+'/'+c.id+'-sm.webp';
  function setPortrait(img,c){
    img.alt='';
    img.onerror=()=>{img.hidden=true;};
    img.hidden=false;
    img.src=portrait(c);
  }
  const dlg=node(document.body,'dialog','lp');
  dlg.setAttribute('aria-label','対話型授業');
  const topBar=node(dlg,'div','lp-top');
  const brand=node(topBar,'div','lp-brand');icon(brand,'star');
  const lessonTitle=node(topBar,'strong','lp-title');
  const options=btn(topBar,'lp-mode','',()=>{mode=(mode+1)%3;applyMode();});
  const indexBtn=btn(topBar,'lp-index-btn','',()=>{if(session.list)paint();else showList()});
  icon(indexBtn,'list');indexBtn.setAttribute('aria-label','授業の目次');
  const close=btn(topBar,'lp-close','',()=>dlg.close());icon(close,'close');close.setAttribute('aria-label','授業を閉じる');
  const meter=node(dlg,'div','lp-meter');
  const scroll=node(dlg,'div','lp-scroll');
  const foot=node(dlg,'div','lp-foot');
  let mode=0,session=null,paused=null;
  function applyMode(){
    options.textContent=['相棒あり','要点のみ','相棒なし'][mode];
    options.setAttribute('aria-label','相棒の表示を切り替え　現在は'+options.textContent);
    dlg.dataset.guide=mode;
  }
  applyMode();
  function syncGuide(){
    const c=guideIdentity();
    document.querySelectorAll('.lp-buddy,.lp-banner img').forEach(img=>setPortrait(img,c));
    dlg.querySelectorAll('.lp-name').forEach(n=>n.textContent=c.name);
  }
  function talk(p,t,essential=false){
    const box=node(p,'div','lp-talk'+(essential?' lp-essential':''));
    const c=guideIdentity();
    setPortrait(node(box,'img','lp-buddy'),c);
    const text=node(box,'div','lp-bubble');
    node(text,'strong','lp-name',c.name);
    node(text,'p','',t);
  }
  function progress(){
    const {pages,pos,waiting}=session;
    meter.replaceChildren();
    meter.setAttribute('role','progressbar');
    meter.setAttribute('aria-label','授業の進み具合');
    meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',pages.length);
    if(waiting){
      meter.removeAttribute('aria-valuenow');
      meter.setAttribute('aria-valuetext','ステップ '+(pos+1)+'。回答によって続きが変わります');
      node(meter,'div','lp-undecided');
      return;
    }
    meter.removeAttribute('aria-valuetext');
    meter.setAttribute('aria-valuenow',Math.min(pos+1,pages.length));
    node(meter,'div').style.width=(100*Math.min(1,(pos+1)/pages.length))+'%';
  }
  function to(i){
    session.pos=i;
    paint();
  }
  function previous(){
    const b=btn(foot,'lp-prev','',()=>to(session.pos-1));icon(b,'left');node(b,'span','','戻る');
    b.disabled=session.pos===0;
  }
  function action(text,fn,which='right'){
    const b=btn(foot,'lp-main',text,fn);icon(b,which);return b;
  }
  function enter(title) {
    scroll.scrollTop=0;
    title.tabIndex=-1;
    title.focus({preventScroll:true});
  }
  function resetScreen(){
    scroll.replaceChildren();foot.replaceChildren();
    session.list=false;
    indexBtn.setAttribute('aria-expanded','false');
    progress();
    return node(scroll,'div','lp-page');
  }
  function showList(){
    const {pages,pos,replies}=session;
    const p=resetScreen();
    session.list=true;
    indexBtn.setAttribute('aria-expanded','true');
    const h=node(p,'h2','','授業の目次');
    let prev;
    for(const [i,{unit,ch,b}] of pages.entries()){
      if(prev!==unit){
        node(p,'h3','',ch.title+'　／　'+unit.title);
        prev=unit;
      }
      const r=btn(p,'lp-row','',()=>to(i));
      if(i===pos)r.setAttribute('aria-current','step');
      node(r,'span','lp-num',pad(i+1));
      const label=session.demo?slides[i].title:b.data.prompt||b.data.text||b.data.alt||b.data.caption||types[b.type];
      node(r,'span','',String(label).slice(0,60));
      if(replies.has(b.id))node(r,'small','','回答済み');
      icon(r,'right');
    }
    if(session.waiting)node(p,'p','lp-muted','この先は回答に合わせて表示します。');
    action('授業に戻る',()=>paint());
    enter(h);
  }
  // Separate practice evidence: never changes original answers or rewards.
  const practice2255={
    predict:{hint:'対応する辺を同じ倍率で伸ばすと、分子と分母の倍率は約分できます。',q:'高さ8、斜辺10の三角形を3倍にすると、高さ÷斜辺は？',options:['24/30','8/30','24/10'],correct:0,why:'高さ24、斜辺30。24/30 = 8/10 です。'},
    apply:{hint:'角の向かいが対辺、直角の向かいが斜辺です。sinは対辺÷斜辺。',q:'対辺7、底辺24、斜辺25の直角三角形。sin θ は？',options:['24/25','7/25','25/7'],correct:1,why:'対辺7を斜辺25で割ります。'},
    reverse:{hint:'高さ÷斜辺＝sin θ。両辺に斜辺を掛けます。',q:'sin θ＝0.8、斜辺15のとき、高さは？',options:['9','18.75','12'],correct:2,why:'15×0.8＝12 です。'}
  };
  function practicePanel(parent,b){
    const s=session, official=!!s.onFinish;
    const q=official?b.data.practice:practice2255[b.id];
    if(!q||(!official&&(!s.demo||s.first.get(b.id)?.ok!==false)))return;
    const label=official?'もう1問　ヒント付き練習':'補習・別の問題で確認';
    const state=s.practice.get(b.id)||{hint:false,attempts:0,answer:null};
    s.practice.set(b.id,state);
    const panel=node(parent,'details','lp-practice');
    if(official)panel.classList.add('rn-extra');
    panel.open=state.open===true;
    panel.ontoggle=()=>{
      state.open=panel.open;
      if(official&&panel.open&&panel.isConnected)panel.scrollIntoView({block:'nearest'});
    };
    const summary=node(panel,'summary','',label+(state.answer===q.correct?'（確認済み）':''));
    const area=node(panel,'div','lp-practice-body');
    function render(){
      area.replaceChildren();
      node(area,'p','',official?'自由参加です。受講記録・得点・育成XPには影響しません。':'元の問題とは別の問題です。まず自力で考えてみよう。');
      node(area,'strong','',q.q);
      const done=state.answer===q.correct;
      summary.textContent=label+(done?'（確認済み）':'');
      if(state.hint)node(area,'p','lp-proof',q.hint);
      else if(!done)btn(area,'lp-practiceHint','ヒントを見る',()=>{state.hint=true;render();if(official)area.querySelector('.lp-practiceOption')?.focus()});
      q.options.forEach((text,i)=>{
        const button=btn(area,'lp-practiceOption',text,()=>{state.answer=i;state.attempts++;render();
          if(official){
            const result=area.querySelector('[role=status]');
            result.tabIndex=-1;result.focus({preventScroll:true});result.scrollIntoView({block:'nearest'});
          }});
        button.disabled=state.answer===q.correct;
        button.setAttribute('aria-pressed',String(state.answer===i));
      });
      const result=node(area,'p','');result.setAttribute('role','status');
      if(state.answer===q.correct)result.textContent=(state.hint?'ヒントを使って正解！ ':state.attempts>1?'解き直して正解！ ':'初回・ヒントなしで正解！ ')+q.why;
      else if(state.answer!==null)result.textContent=official&&state.hint?'ヒントをもとに、もう一度考えてみよう。':'もう一度考えてみよう。必要ならヒントを使えます。';
    }
    render();
  }
  function choices(p,b){
    const s=session, data=b.data, id=b.id, reply=s.replies.get(id);
    if(reply){
      const selected=data.options.find(o=>o.id===reply.id);
      const correct=data.options.find(o=>o.id===data.correctId);
      const hint=hintFor(b,reply);
      const box=node(p,'div','lp-feedback'+(reply.ok?'':' lp-miss'));
      box.setAttribute('role','status');
      const message=node(box,'strong','lp-verdict',reply.ok?'正解！':'もう一歩');
      const answers=node(box,'div','lp-answers');
      if(!reply.ok)node(answers,'span','is-wrong','選択　'+selected.text);
      node(answers,'span','is-right','正解　'+correct.text);
      if(hint){
        node(box,'h3','lp-insight',hint.title);
        node(box,'div','lp-proof',hint.line);
        talk(box,hint.text,true);
      }else{
        const why=s.demo?slides[s.pos].reason:selected.feedback?.trim();
        if(why)node(box,'p','lp-explain',why);
      }
      if(!reply.ok)btn(foot,'lp-retry','解き直す',()=>{
        s.replies.delete(id);
        s.pending.delete(id);
        Object.assign(s,model.route(s.course,s.replies));
        paint();
      });
      practicePanel(p,b);
      return message;
    }
    const row=node(p,'div','lp-choices');
    row.setAttribute('role','group');row.setAttribute('aria-label','答えを選択');
    const buttons=data.options.map((o,k)=>{
      const n=btn(row,'lp-option','',()=>{
        if(s.replies.has(id))return;
        s.pending.set(id,o.id);
        buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(k===j)));
        submit.disabled=false;
      });
      node(n,'span','lp-letter',String.fromCharCode(65+k));node(n,'span','',o.text);
      n.setAttribute('aria-pressed',String(s.pending.get(id)===o.id));
      return n;
    });
    const submit=action('答え合わせ',()=>{
      const value=s.pending.get(id);
      if(value==null||s.replies.has(id))return;
      const result={id:value,ok:value===data.correctId};
      s.replies.set(id,result);
      if(!s.first.has(id))s.first.set(id,result);
      if(b.branches)Object.assign(s,model.route(s.course,s.replies));
      paint(true);
    },'check');
    submit.disabled=!s.pending.has(id);
    return null;
  }
  function finish(p){
    const s=session, total=s.pages.filter(x=>x.b.type==='choice').length;
    const initial=s.pages.filter(({b})=>s.first.has(b.id));
    const box=node(p,'div','lp-result');
    const seal=node(box,'div','lp-seal');icon(seal,'star');
    const title=node(box,'h2','',initial.length<total?'授業の振り返り':'おつかれさま！');
    if(s.demo){
      node(box,'p','lp-rule','sin θ ＝ 対辺 ÷ 斜辺');
      node(box,'p','','角 θ が同じなら、三角形の大きさを変えても比は変わりません。');
    }
    if(total){
      const independent=initial.filter(({b})=>s.first.get(b.id).ok).length;
      const fixed=initial.filter(({b})=>!s.first.get(b.id).ok&&s.replies.get(b.id)?.ok).length;
      node(box,'p','lp-muted','初回正解率 '+Math.floor(independent*100/total)+'%　解き直し正解 '+fixed+'問');
      node(box,'h3','','初回正解 '+initial.filter(({b})=>s.first.get(b.id).ok).length+' / '+total+' 問');
      s.pages.forEach(({b},i)=>{
        if(b.type!=='choice')return;
        const r=btn(box,'lp-row','',()=>to(i));
        const first=s.first.get(b.id), last=s.replies.get(b.id);
        const practice=s.practice.get(b.id);
        if(practice&&(s.demo||practice.attempts))node(box,'p','lp-muted','類題　'+(practice.answer===(s.demo?practice2255[b.id]:b.data.practice)?.correct?(practice.hint?'ヒントを使って正解':practice.attempts>1?'解き直して正解':'初回・ヒントなし正解'):'未確認'));
        const tag=!first?'未回答':first.ok?'正解':last?.ok?'解き直し○':'見直す';
        node(r,'small','',tag);
        node(r,'span','',b.data.prompt);icon(r,'right');
        if(first&&!first.ok&&first.id!==last?.id){
          const option=b.data.options.find(o=>o.id===first.id);
          const hint=hintFor(b,first);
          const why=hint?.text||option.feedback?.trim();
          const details=node(box,'details','lp-original');
          node(details,'summary','','初回の回答　'+option.text);
          if(why)node(details,'p','',why);
          node(details,'p','','正解　'+b.data.options.find(o=>o.id===b.data.correctId).text);
        }
      });
    }
    const answered=total>0 && initial.length===total && initial.every(({b})=>s.replies.has(b.id));
    const link=s.onFinish&&window.ManakuruRenewal22804?.resolve(s.course.id,s.pages[0].unit.id,window.ManakuruBank226||[]);
    if(s.onFinish && s.owner===currentOwner() && answered){
      try{s.onFinish(s.owner);node(box,'p','lp-muted','新形式の受講記録を保存しました。合格・報酬は単元テストで確認してください。');}catch{node(box,'p','lp-muted','受講記録を保存できませんでした。');}
    }else node(box,'p','lp-muted',s.onFinish?'受講記録を保存していません。すべての問題に答え、同じ利用者で完了してください。':'成績・修了記録・報酬には反映されません。');
    if(link&&answered&&s.owner===currentOwner()){
      btn(box,'rn-test','単元テストへ　→',()=>{
        if(s.owner!==currentOwner()){dlg.close();return}
        dlg.close();window.ManakuruTests226.unit(link.course,link.unit);
      });
    }
    btn(foot,'lp-prev','もう一度',()=>start(s.course,s.demo,s.onFinish));
    action('授業を閉じる',()=>dlg.close(),'check');
    enter(title);
  }
  function foldNote(host,title,text){
    const item=node(host,'details','rn-note229');
    node(item,'summary','',title);
    node(item,'p','',text);
    item.ontoggle=()=>{if(item.open&&item.isConnected)item.scrollIntoView({block:'nearest'})};
  }
  function paint(justGraded=false){
    const s=session,p=resetScreen(),i=s.pos;
    lessonTitle.textContent=s.course.title;
    if(i===s.pages.length){finish(p);return;}
    const {ch,unit,b}=s.pages[i], sl=s.demo?slides[i]:null;
    if(s.demo)p.classList.add('lp-demo');
    if(s.onFinish)p.classList.add('rn-lesson');
    const count=(i+1)+' / '+(s.waiting?'…':s.pages.length);
    if(s.replies.has(b.id))p.classList.add('lp-graded');
    if(s.demo&&i===2)p.classList.add('lp-four');
    const label=node(p,'div','lp-label');
    node(label,'b','',pad(i+1)+' / '+(s.waiting?'…':pad(s.pages.length)));
    node(label,'span','',s.demo?sl.label+'　·　'+sl.title:ch.title+'　／　'+unit.title+'　·　'+types[b.type]);
    const split=node(p,'div','lp-layout');
    const intro=s.onFinish&&b.type==='dialogue'&&b.id.endsWith('-intro')&&b.data.text.includes('\n');
    if(intro){
      const board=node(split,'div','rn-board');
      node(board,'strong','','考え方のメモ');
      window.ManakuruVisual2282?.(board,s.course.id,unit.id);
      for(const line of b.data.text.split('\n').slice(1))node(board,'p','',line);
      split.classList.add('rn-intro');
    }else if(s.demo)figure(split,i,s,s.replies.has(b.id));
    else split.classList.add('lp-simple');
    const body=node(split,'div','lp-content');
    const h=node(body,'h2','',b.type==='choice'?b.data.prompt:sl?.caption|| (b.type==='heading'?b.data.text:unit.title));
    if(s.demo&&!s.replies.has(b.id))talk(body,sl.guide,i===1);
    else if(b.type==='dialogue')talk(body,intro?b.data.text.split('\n')[0]:b.data.text,true);
    if(s.onFinish&&b.type==='point'){h.textContent='もう一度、ここに注目';body.classList.add('rn-review')}
    if(intro && b.data.example)foldNote(body,'例題を見る',b.data.example);
    if(s.onFinish && b.type==='choice' && !s.replies.has(b.id)){
      const first=unit.blocks[0];
      if(first?.data.example){
        const prior=unit.blocks.find(x=>x.type==='choice');
        const lines=first.data.text.split('\n');
        if(prior&&prior.id!==b.id)lines.push('前の問題　'+prior.data.prompt);
        foldNote(body,'条件を確認',lines.join('\n'));
      }
    }
    previous();
    node(foot,'span','lp-count',count);
    let feedback;
    if(b.type==='choice')feedback=choices(body,b);
    else if(b.type!=='heading' && b.type!=='dialogue'){
      if(s.demo && i===1){
        node(body,'div','lp-ratio').setAttribute('aria-live','polite');
        updateRatio(split,s.scale);
      }else if(!media.render(body,b))node(body,'p',b.type==='point'?'lp-rule':'lp-text',b.data.text);
      if(sl?.note)node(body,'p','lp-text',sl.note);
    }
    if(b.type!=='choice'||feedback)action(i===s.pages.length-1?'振り返る':intro?'解いてみる':s.onFinish&&s.pages[i+1]?.b.type==='point'?'考え方を確認':'次へ',()=>to(i+1));
    enter(h);
    if(justGraded && feedback){
      feedback.tabIndex=-1;
      feedback.focus({preventScroll:true});
      const box=feedback.closest('.lp-feedback');
      if(box.getBoundingClientRect().bottom>scroll.getBoundingClientRect().bottom){
        const offset=box.getBoundingClientRect().top-scroll.getBoundingClientRect().top;
        scroll.scrollTop=Math.max(0,Math.min(offset-8,scroll.scrollHeight-scroll.clientHeight));
      }
    }
  }
  function start(course,demo=false,onFinish=null){
    if(!model||!media)throw Error('授業用のファイルを読み込めません。ページを更新してください。');
    const errors=model.validate(course);
    if(errors.length)throw Error('講座名・章・単元・教材の内容と、選択問題の正解を確認してください。');
    for(const ch of course.chapters)for(const unit of ch.units)for(const b of unit.blocks){
      if(!Object.hasOwn(types,b.type))throw Error('この教材形式は、まだ授業表示に対応していません。');
      if(b.type==='math')media.math(b.data.text,document);
      if(b.type==='choice'&&!b.data.prompt?.trim())throw Error('選択問題の問題文を入力してください。');
      if(b.type==='image'&&(!b.data.alt?.trim()||!media.url(b.data.url)))throw Error('画像のURLと説明を確認してください。');
      if(b.type==='video'&&!media.url(b.data.url))throw Error('動画のURLを確認してください。');
      if(b.type==='diagram'){
        const count=b.data.text?.split('\n').filter(x=>x.trim()).length;
        if(!count||count>12)throw Error('図解は1〜12行で入力してください。');
      }

    }
    if(!model.route)throw Error('講座用ファイルを更新してから、もう一度開いてください。');
    session={course,demo,onFinish,owner:currentOwner(),...model.route(course,new Map()),pos:0,replies:new Map(),pending:new Map(),first:new Map(),practice:new Map(),scale:2};
    if(!dlg.open)dlg.showModal();
    paint();
  }
  function openDemo(){
    if(lastOwner!==currentOwner())clearSession();
    lastOwner=currentOwner();
    if(!paused){start(sample,true);return;}
    session=paused;paused=null;
    dlg.showModal();paint();
  }
  dlg.addEventListener('close',()=>{
    if(dlg.open)return;
    paused=session?.demo&&session.pos<session.pages.length?session:null;
    session=null;
    scroll.replaceChildren();foot.replaceChildren();lessonTitle.textContent='';
    for(const x of document.querySelectorAll('.lp-launch'))x.textContent=paused?'続きから':'授業を体験';
  });
  dlg.addEventListener('keydown',e=>{e.stopPropagation()});
  function currentOwner(){
    try{return parent.ManakuruStars?parent.ManakuruStars.owner():parent===window?'guest':null}catch{return null}
  }
  let lastOwner=currentOwner();
  function onAuth(e){
    const next=e.detail?.userId?'user:'+e.detail.userId:'guest';
    if(lastOwner!==next)clearSession();
    lastOwner=next;
    syncGuide();
  }
  function clearSession(){
    paused=null;session=null;mode=0;applyMode();
    if(dlg.open)dlg.close();
    syncGuide();
    for(const x of document.querySelectorAll('.lp-launch'))x.textContent='授業を体験';
  }
  window.addEventListener('pagehide',clearSession);
  window.addEventListener('pageshow',syncGuide);
  window.addEventListener('storage',syncGuide);
  window.addEventListener('focus',syncGuide);
  window.addEventListener('pageshow',bindParent);
  function bindParent(){
    try{
      parent.addEventListener('manakuru-auth-state-changed',onAuth);
      parent.addEventListener('manakuru-stars-changed',syncGuide);
    }catch{}
  }
  bindParent();
  window.addEventListener('pagehide',()=>{
    try{
      parent.removeEventListener('manakuru-auth-state-changed',onAuth);
      parent.removeEventListener('manakuru-stars-changed',syncGuide);
    }catch{}
  });
  window.ManakuruLesson2253=Object.freeze({tryCourse:course=>start(copy(course)),official:(course,onFinish)=>start(copy(course),false,onFinish)});
  const portal=document.querySelector('#coursePortal .portal-hero');
  if(portal && model && media){
    const banner=document.createElement('div');banner.className='lp-banner';
    setPortrait(node(banner,'img'),guideIdentity());
    const title=node(banner,'div');
    node(title,'small','','対話型ミニ授業　·　数学Ⅰ');
    node(title,'strong','','三角比のひみつ');
    btn(banner,'lp-launch','授業を体験',openDemo);
    portal.replaceWith(banner);
    title.lastChild.id='portalTitle';
    const trig=document.querySelector('#library .lesson-card');
    if(trig)btn(trig,'lp-launch','授業を体験',openDemo).setAttribute('aria-label','三角比のひみつの対話型授業を体験');
  }
})();
