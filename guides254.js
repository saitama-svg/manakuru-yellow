(() => {
  'use strict';
  const films = {
  "basic": {
    "name": "基本操作編",
    "pet": "lumidra",
    "cta": "問題集を開く",
    "btn": "libraryTab",
    "duration": 174,
    "chapters": [
      [
        0,
        "ホーム画面"
      ],
      [
        11,
        "教材を選ぶ"
      ],
      [
        20,
        "問題集作成・問題登録"
      ],
      [
        38,
        "問題管理・分野・タグ"
      ],
      [
        46,
        "カード・一覧学習"
      ],
      [
        55,
        "一問一答"
      ],
      [
        70,
        "入力学習・手書き"
      ],
      [
        79,
        "今日の復習・苦手克服"
      ],
      [
        91,
        "模擬テスト"
      ],
      [
        99,
        "白紙勉強法"
      ],
      [
        106,
        "まとめて勉強"
      ],
      [
        113,
        "タイムアタック"
      ],
      [
        120,
        "成績・弱点"
      ],
      [
        127,
        "共有・追加・印刷"
      ],
      [
        140,
        "星結びCPU・オンライン対戦"
      ],
      [
        149,
        "学習・デザイン設定"
      ],
      [
        157,
        "アカウント・同期・データ管理"
      ],
      [
        165,
        "更新・ヘルプ"
      ]
    ]
  },
  "observatory": {
    "name": "知識の観測所編",
    "pet": "lunaris",
    "cta": "観測所を開く",
    "btn": "mkGameOpen",
    "duration": 116,
    "chapters": [
      [
        0,
        "観測所の開き方"
      ],
      [
        6,
        "記憶の星図"
      ],
      [
        20,
        "プロフィール"
      ],
      [
        31,
        "実績"
      ],
      [
        40,
        "ミッションと切手帳"
      ],
      [
        51,
        "ショップ・図鑑"
      ],
      [
        62,
        "シーズンとマナパス"
      ],
      [
        74,
        "フレンド・仲間"
      ],
      [
        91,
        "相棒の選択と育成"
      ],
      [
        113,
        "学習に戻る"
      ]
    ]
  },
  "course": {
    "name": "公式講座編",
    "pet": "fleio",
    "cta": "講座を開く",
    "btn": "courseTab",
    "duration": 96,
    "chapters": [
      [
        0,
        "講座を探す"
      ],
      [
        19,
        "章・単元を選ぶ"
      ],
      [
        29,
        "対話型授業"
      ],
      [
        40,
        "確認問題"
      ],
      [
        59,
        "ヒント付き練習"
      ],
      [
        65,
        "振り返り"
      ],
      [
        76,
        "単元テスト"
      ],
      [
        87,
        "進捗と再開"
      ]
    ]
  }
};
  const by = id => document.getElementById(id+'254');
  const cards=by('guideCards'), viewer=by('viewer'), player=by('film'), menu=by('chapters');
  const trailer=by('trailer'), pv=document.getElementById('pv250Player');
  const clock=t=>Math.floor(t/60)+':'+String(t%60).padStart(2,'0');
  let current='', serial=0, pending=null;
  for(const [id,item] of Object.entries(films)){
    const card=document.createElement('button');
    card.type='button';
    card.dataset.film=id;
    card.setAttribute('aria-controls','viewer254');
    card.setAttribute('aria-expanded','false');
    card.innerHTML='<img alt="" loading="lazy" src="./assets/companions/01/'+item.pet+'-sm.webp">'+
      '<span><strong>'+item.name+'</strong><small>'+clock(item.duration)+'　·　全'+item.chapters.length+'章</small></span>'+
      '<svg aria-hidden="true" viewBox="0 0 36 36"><circle cx="18" cy="18" r="18" fill="currentColor"/><path fill="var(--play)" d="M14 11L26 18L14 25Z"/></svg>';
    card.addEventListener('click',()=>open(id));
    cards.append(card);
  }
  function pause(){player.pause();pv.pause()}
  function close(focus=false){
    serial++;
    pause();
    const button=cards.querySelector('[aria-expanded="true"]');
    button?.setAttribute('aria-expanded','false');
    current='';pending=null;viewer.hidden=true;
    player.removeAttribute('src');player.load();
    if(focus)button?.focus();
  }
  function failure(){
    if(!current)return;
    const code=player.error?.code;
    by('message').textContent=code===3?'動画のデコードに失敗しました。MP4を直接開いてください。':code===4?'動画が見つからないか、形式に対応していません。再試行してください。':'動画を読み込めませんでした。通信を確認して再試行してください。';
    const ticket=serial, url=by('link').href;
    fetch(url,{method:'HEAD',cache:'no-store'}).then(r=>{
      if(ticket!==serial||!current)return;
      if(r.status===404)by('message').textContent='動画ファイルが公開されていません（404）。管理者にお知らせください。';
      else if(!r.ok)by('message').textContent='動画の取得に失敗しました（HTTP '+r.status+'）。';
      else if(!/^(video\/mp4|application\/octet-stream)/i.test(r.headers.get('content-type')||''))by('message').textContent='動画の配信形式が正しくありません。管理者にお知らせください。';
    }).catch(()=>{});
    by('retry').hidden=false;
  }
  function seek(){
    if(pending===null||player.readyState<1)return;
    player.currentTime=pending;
    pending=null;
  }
  function play(index){
    const request=++serial;
    by('message').textContent='';
    by('retry').hidden=true;
    menu.selectedIndex=index;
    pending=films[current].chapters[index][0];
    seek();
    player.play()?.catch(err=>{
      if(request!==serial||err.name==='AbortError')return;
      if(err.name==='NotAllowedError')by('message').textContent='動画の再生ボタンを押してください。';
      else failure();
    });
  }
  function open(id,index=0){
    if(!Object.hasOwn(films,id)||!films[id].chapters[index])return;
    serial++;
    pending=null;
    if(!document.getElementById('usageView').getClientRects().length && !switchView('usage'))return;
    pause();trailer.open=false;
    const item=films[id];
    current=id;
    for(const card of cards.children)card.setAttribute('aria-expanded',String(card.dataset.film===id));
    by('title').textContent=item.name;
    by('go').textContent=item.cta+' →';
    const url=new URL('./media/'+id+'254.mp4',document.baseURI);
    url.searchParams.set('v','256.1.2');
    by('link').href=url.href;
    menu.replaceChildren(...item.chapters.map(([t,label],i)=>new Option(clock(t)+'　'+label,i)));
    viewer.hidden=false;
    player.removeAttribute('src');
    player.load();
    player.src=by('link').href;
    player.load();
    play(index);
    const ticket=serial;
    setTimeout(()=>{
      if(ticket!==serial||viewer.hidden)return;
      viewer.scrollIntoView({block:'nearest'});
      by('close').focus({preventScroll:true});
    },140);
  }
  player.addEventListener('loadedmetadata',seek);
  player.addEventListener('error',()=>{if(player.error)failure()});
  player.addEventListener('timeupdate',()=>{
    if(!current||pending!==null||player.seeking||!player.readyState)return;
    const list=films[current].chapters;
    let n=0;
    while(n+1<list.length&&player.currentTime>=list[n+1][0])n++;
    if(menu.selectedIndex!==n)menu.selectedIndex=n;
  });
  menu.onchange=()=>{if(current && menu.selectedIndex>=0)play(menu.selectedIndex)};
  by('go').onclick=()=>{if(!current)return;pause();document.getElementById(films[current].btn)?.click()};
  by('close').onclick=()=>close(true);
  by('retry').onclick=()=>{if(current)open(current,Math.max(0,menu.selectedIndex))};
  pv.addEventListener('play',()=>player.pause());
  player.addEventListener('play',()=>pv.pause());
  trailer.addEventListener('toggle',()=>{
    if(!trailer.open){pv.pause();return}
    if(current)close();
    if(!pv.poster)pv.poster=pv.dataset.poster;
  });
  document.addEventListener('manakuru:view205',e=>{if(e.detail!=='usage' && current)close()});
  window.addEventListener('pagehide',pause);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  window.ManaGuides254={open,pause};
})();
