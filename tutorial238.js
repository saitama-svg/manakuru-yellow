/* v255 | The trial reads a sample only. No deck, score or wallet API is called. */
(() => {
  'use strict';
  const key='manakuru.tutorial238.seen';
  const by=id=>document.getElementById(id);
  const dialog=document.createElement('dialog');
  dialog.id='tutorial238';
  dialog.setAttribute('aria-labelledby','tutorial238Title');
  document.body.append(dialog);
  const sample=window.MANAKURU_OFFICIAL_GEOGRAPHY_DATA?.entries?.[55];
  const example=typeof sample?.question==='string' && sample.question.trim() && typeof sample?.answer==='string' && sample.answer.trim()?sample:null;
  const feedback={
    yes:['○　自信あり','思い出せたら ○。少し日をあけて「今日の復習」で、もう一度確かめよう。'],
    unsure:['△　正解だけど迷った','△も正解に数えます。結果画面から、迷った問題と間違えた問題だけを解き直せます。'],
    no:['×　まだ覚えていない','一問一答の結果画面で、×を付けた問題にもう一度挑戦できます。']
  };
  const movies={
    start:['basic',0],create:['basic',2],quiz:['basic',5],review:['basic',7],
    partner:['observatory',8],lesson:['course',2]
  };
  let cancelled=false;
  function mark(){
    try{localStorage.setItem(key,'1')}catch{}
  }
  function dismiss(){mark();dialog.close()}
  function button(id,text,cls=''){
    return '<button type="button" class="'+cls+'" data-act="'+id+'">'+text+'</button>';
  }
  function route(id,text,number){
    return button(id,'<span>'+number+'</span><strong>'+text+'</strong><b aria-hidden="true">→</b>','route255');
  }
  function screen(step){
    let title,copy,body,pet='lumidra',line,back='home',extra='';
    if(step==='home'){
      line='はじめての使い方';title='何から始める？';
      copy='１問試すか、教材を選びましょう。';
      body=button('trial','１問だけ試す　→','start255')+
        '<div class="caption255">お試しは記録に残りません</div>'+
        route('official','公式問題集から選ぶ','01')+route('register','自分で問題を作る','02')+
        route('course','公式講座を探す','03')+button('movies','▶　動画で使い方を見る','quiet255');
    }else if(step==='movies'){
      line='使い方ガイド';title='見たい場面から再生';copy='字幕・音楽付き。通信が必要です。';pet='lunaris';
      body=[['start','基本操作を最初から'],['create','問題集を作る'],['quiz','一問一答で解く'],['review','苦手な問題を復習する'],['partner','相棒を迎える'],['lesson','対話型授業を受ける']]
       .map(([id,text])=>route(id,text,'▶')).join('');
    }else if(step==='trial'||step==='reveal'){
      const revealed=step==='reveal';
      line='お試し学習　／　中学地理';title=revealed?'思い出せた？':'答えを考えてみよう';
      copy='記録には残りません。';pet='fleio';
      body='<div class="question255"><strong></strong>'+(revealed?'<div>答え　<b></b></div>':'')+'</div>'+
        (revealed?'<div class="rates255">'+button('yes','○<small>自信あり</small>')+button('unsure','△<small>迷った</small>')+button('no','×<small>わからない</small>')+'</div>':button('reveal','答えを見る','start255'));
    }else if(Object.hasOwn(feedback,step)){
      line='お試し完了';[title,copy]=feedback[step];pet='fleio';
      body='<div class="caption255">お試しは記録に残りません</div>'+
        button(example?'geo':'official',example?'地理の問題集を見る　→':'公式問題集を開く　→','start255')+
        button(step==='yes'?'quiz':'review',step==='yes'?'▶　一問一答の使い方を見る':'▶　復習のやり方を見る','quiet255');
    }else return;
    if(step!=='home')extra=button(back,'←　最初に戻る','back255');
    dialog.innerHTML='<div class="top255"><span>'+line+'</span>'+button('skip','閉じる ×','skip255')+'</div>'+
      '<div class="hero255"><img alt="" src="./assets/companions/01/'+pet+'-sm.webp"><h2 tabindex="-1" id="tutorial238Title">'+title+'</h2><p>'+copy+'</p></div>'+
      '<div class="body255">'+body+extra+'</div>';
    const card=dialog.querySelector('.question255');
    if(card){
      card.querySelector('strong').textContent=example?.question?.replace(/^【.+?】/,'')||'日本でいちばん高い山は？';
      if(card.querySelector('b'))card.querySelector('b').textContent=example?.answer||'富士山';
    }
    if(dialog.open){by('tutorial238Title').focus({preventScroll:true});dialog.scrollTop=0}
  }
  function open(step='home'){
    if(dialog.open||document.querySelector('dialog[open]')||typeof dialog.showModal!=='function')return;
    if(!by('manakuruAccountModal')?.hidden)return;
    cancelled=true;
    window.ManaGuides254?.pause();
    screen(['trial','movies'].includes(step)?step:'home');
    dialog.showModal();
    by('tutorial238Title').focus({preventScroll:true});
  }
  dialog.addEventListener('cancel',mark);
  dialog.addEventListener('keydown',e=>e.stopPropagation());
  dialog.addEventListener('click',e=>{
    const action=e.target.closest('button')?.dataset.act;
    if(!action)return;
    if(['home','trial','reveal','movies'].includes(action)||Object.hasOwn(feedback,action))return screen(action);
    dismiss();
    if(Object.hasOwn(movies,action))return window.ManaGuides254?.open(...movies[action]);
    if(action==='course'||action==='register')by(action+'Tab')?.click();
    if(action==='official'||action==='geo'){
      if(!switchView('officialMaterials')||action!=='geo')return;
      const group=by('officialGeographyGroup');
      if(group){group.open=true;setTimeout(()=>{if(group.getClientRects().length)group.scrollIntoView({block:'start'})},130)}
    }
  });
  window.ManakuruTutorial238={open};
  by('tutorial238Replay')?.addEventListener('click',()=>open());
  // Do not interrupt a visitor who has already begun using the app.
  const events=['pointerdown','keydown','wheel','touchstart'];
  function stop(){cancelled=true;for(const name of events)window.removeEventListener(name,stop,true)}
  for(const name of events)window.addEventListener(name,stop,{once:true,capture:true,passive:true});
  function maybe(){
    if(cancelled||document.hidden||location.search||location.hash||by('startupSplash'))return;
    const board=by('mky205')?.shadowRoot;
    if(!document.body.classList.contains('board205')||!board?.querySelector('main.home')||
       board.querySelector('dialog[open]')||!by('manakuruAccountModal')?.hidden||
       document.querySelector('dialog[open],.mky-notice-overlay:not([hidden])'))return;
    try{
      if(localStorage.getItem(key)==='1'||localStorage.getItem('manakuru-yellow-auth')||
         window.ManakuruWallet?.signed()||!libraryInitialized||storageRecoveryRequired||deckLibrary.length)return;
    }catch{return}
    open();
  }
  window.addEventListener('load',()=>{
    setTimeout(maybe,1600);
    setTimeout(()=>{maybe();stop()},3800);
  },{once:true});
})();
