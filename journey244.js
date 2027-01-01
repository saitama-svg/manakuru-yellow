/* v244 一問一答の振り返り・観測所。採点、記録、報酬は既存の処理に任せる。 */
(() => {
  'use strict';
  const by = id => document.getElementById(id);
  const hub = by('mkGameHub'), panel = by('roundSummary');
  const companion = () => window.ManakuruCompanion?.overview244?.() || null;
  const permitted = new Set(['lumidra','lunaris','fleio','nebula','steral','noc']);
  const portrait = (id,stage) => {
    if(!permitted.has(id) || ![1,2,3].includes(stage)) return null;
    const img = new Image();
    img.alt = '';
    img.decoding = 'async';
    img.addEventListener('error', () => img.remove(), {once:true});
    img.src = './assets/companions/0'+stage+'/'+id+'-sm.webp';
    return img;
  };
  function openHub(dest) {
    if (!hub) return;
    if (!hub.open) by('mkGameOpen')?.click();
    if (hub.open && dest) hub.querySelector('[data-dest="'+dest+'"]')?.click();
  }
  const sky = '<svg class="map244" viewBox="0 0 160 106" fill="none" aria-hidden="true">'+
    '<path d="M15 79 45 30 93 49 136 14 127 70 78 88 45 30" stroke="#ffe596" stroke-opacity=".65" stroke-dasharray="3 3"/>'+
    '<g fill="#ffe99e"><circle cx="45" cy="30" r="3"/><circle cx="15" cy="79" r="3"/><circle cx="127" cy="70" r="3"/><circle cx="78" cy="88" r="2"/>'+
    '<path d="M93 35Q94 48 105 49Q94 50 93 62Q92 50 80 49Q92 48 93 35M136 6Q137 13 144 14Q137 15 136 23Q135 15 128 14Q135 13 136 6"/></g></svg>';

  function fillHero() {
    if(!hub || hub.dataset.page!=='home')return;
    const hero=hub.querySelector('.gh-hero');
    if(!hero)return;
    let card=hero.querySelector('.partner244');
    if(!card) {
      card=document.createElement('button');
      card.type='button';
      card.className='partner244';
      card.innerHTML='<span class="art244" aria-hidden="true"></span><span class="info244"><strong></strong><span></span></span>';
      card.onclick=()=>openHub('companion');
      hero.append(card);
    }
    const c=companion(), art=card.querySelector('.art244');
    const title=card.querySelector('strong'), caption=card.querySelector('.info244 span');
    art.innerHTML=sky;
    if(c?.active){
      const img=portrait(c.active,c.stage);
      if(img)art.append(img);
      title.textContent=c.name;
      caption.textContent=c.total ? (c.met===c.total ? '進化できます' : '進化条件 '+c.met+' / '+c.total) : '完全体 ・ '+c.xp+' 育成XP';
    }else{
      if(c)for(const id of ['lunaris','lumidra','fleio']){const img=portrait(id,1);if(img)art.append(img);}
      title.textContent=c?'最初の相棒':'相棒を見る';
      caption.textContent=c?'5体から選ぶ':'育成と記録';
    }
    card.setAttribute('aria-label',title.textContent+'　'+caption.textContent+'　相棒の画面を開く');
  }
  if(hub) {
    // Listen only to page changes. Switching accounts or closing clears the old label.
    new MutationObserver(()=>{
      if(hub.open && hub.dataset.page==='home')fillHero();
      else hub.querySelector('.partner244')?.remove();
    }).observe(hub,{attributes:true,attributeFilter:['open','data-page']});
  }
  function paintResultArt(){
    const art=by('endArt244');
    if(!art)return;
    art.innerHTML=sky;
    const c=companion();
    if(c?.active && document.body.dataset.userMascot!=='off'){
      const img=portrait(c.active,c.stage);
      if(img)art.append(img);
    }
  }
  for(const event of ['manakuru-auth-state-changed','manakuru-cloud-applied','manakuru-stars-changed','storage']){
    window.addEventListener(event,()=>{
      if(hub?.open)fillHero();
      if(panel?.classList.contains('visible'))paintResultArt();
    });
  }

  // Reuse existing button nodes (including the optional review-menu return).
  function setup(){
    const banner=document.createElement('div');
    banner.className='finish244';
    banner.innerHTML='<div class="headline244"><div id="score244" role="status"></div></div>'+
      '<div id="endArt244" aria-hidden="true"></div>';
    const title=by('summaryTitle');
    title.tabIndex=-1;
    banner.firstChild.prepend(title);
    const body=document.createElement('div');
    body.className='outcome244';
    body.innerHTML='<div class="marks244"><span>○ 自信あり <b></b></span><span>△ 自信なし <b></b></span><span>× 不正解 <b></b></span></div>'+
      '<div class="bar244" aria-hidden="true"><i></i><i></i><i></i></div>'+
      '<div class="next244"><button type="button" id="again244"></button><button type="button" id="sky244">観測所へ <span aria-hidden="true">›</span></button></div>'+
      '<div class="links244"></div><details id="other244"><summary>ほかの学習方法・累計</summary></details>';
    body.querySelector('.links244').append(by('wrongListToggle'));
    const back=by('rBack209');
    if(back) body.querySelector('.links244').prepend(back);
    const other=body.querySelector('details');
    other.before(by('wrongList'));
    other.append(panel.querySelector('.summary-actions'),by('summaryResult'));
    body.querySelector('.next244').after(by('xpRound'));
    panel.append(banner,body);
    panel.classList.add('journey244');
    by('sky244').onclick=()=>openHub();
    by('wrongListToggle').setAttribute('aria-controls','wrongList');
    by('wrongListToggle').addEventListener('click',()=>by('wrongListToggle').setAttribute('aria-expanded',String(by('wrongList').classList.contains('visible'))));
  }
  document.addEventListener('manakuru:summary209',()=>{
    if(!panel || !activeIndices.length)return;
    if(!panel.classList.contains('journey244'))setup();
    const source=activeIndices, deck=currentDeckId;
    const correct=roundCorrectIndices.length, unsure=roundUnsureIndices.length, wrong=roundWrongIndices.length;
    const counts=[correct-unsure,unsure,wrong];
    by('other244').open=false;
    by('summaryTitle').textContent=by('summaryTitle').textContent.replace(/^[^ぁ-んァ-ヶ一-龠0-9]+/u,'');
    by('score244').innerHTML='<b>'+correct+'</b> / '+source.length+' 問正解';
    panel.querySelectorAll('.marks244 b').forEach((b,i)=>b.textContent=counts[i]);
    panel.querySelectorAll('.bar244 i').forEach((bar,i)=>{
      bar.hidden=!counts[i];bar.style.flexGrow=counts[i];
    });
    const toggle=by('wrongListToggle');
    if(wrong && by('wrongList').classList.contains('visible'))toggle.click();
    else if(!wrong)by('wrongList').classList.remove('visible');
    toggle.hidden=!wrong;
    toggle.setAttribute('aria-expanded','false');
    const retry=[...new Set([...roundUnsureIndices,...roundWrongIndices])];
    const again=by('again244');
    again.textContent=retry.length ? (unsure && wrong?'△・×':unsure?'△':'×')+'を解き直す（'+retry.length+'問）' : '今日の復習へ';
    again.onclick=()=>{
      if(!roundComplete || source!==activeIndices || deck!==currentDeckId)return;
      if(!retry.length)switchView('spaced');
      else if(!unsure)by('retryWrongBtn').click();
      else beginRound(retry,'weakReview');
    };
    if(!retry.length)by('summaryTitle').textContent='全問正解！';
    paintResultArt();
    requestAnimationFrame(()=>{
      if(!panel.getClientRects().length || !roundComplete || source!==activeIndices || document.querySelector('dialog[open]'))return;
      by('summaryTitle').focus({preventScroll:true});
      const top=panel.getBoundingClientRect().top;
      if(top<0 || again.getBoundingClientRect().bottom>innerHeight-66)panel.scrollIntoView({block:'start',behavior:'instant'});
    });
  });

  // Keep the save control beside the fields it applies to, and open a
  // collapsed section before settings-navigation.js moves focus into it.
  const settings=by('settingsView');
  if(settings){
    const form=by('directionSettings187')?.closest('.study-settings');
    const row=by('saveSettingsBtn')?.closest('.row');
    if(form && row){
      form.append(row);
      row.classList.add('save244');
      by('saveSettingsBtn').textContent='出題設定を保存';
    }
    for(const id of ['navigationCustomizationSettings','keyboardShortcutSettings']){
      const section=by(id);
      if(!section)continue;
      const title=section.querySelector('.study-settings-title');
      const group=document.createElement('details'),summary=document.createElement('summary');
      group.className='prefs244';
      summary.textContent=id==='keyboardShortcutSettings'?'キーボードの割り当て':'上部メニューの配置';
      section.before(group);
      group.append(summary,section);
      if(title)title.remove();
      section.setAttribute('aria-label',summary.textContent);
    }
    settings.addEventListener('click',event=>{
      const key=event.target.closest('[data-setting-jump]')?.dataset.settingJump;
      if(!key)return;
      const group=by(key)?.closest('details.prefs244');
      if(group)group.open=true;
    },true);
    const account=by('settings2365Account');
    if(account)account.innerHTML='アカウント<wbr>・同期';
    const note=settings.querySelector('.update237-note');
    if(note){
      const details=document.createElement('details'),summary=document.createElement('summary');
      summary.textContent='iPhoneのアイコンが古いとき';
      details.className='apple244';
      note.before(details);details.append(summary,note);
    }
  }

  // Shortcuts use the app's own navigation, including its unsaved-work checks.
  const guide=by('usageView')?.querySelector('.g239');
  if(!guide)return;
  by('pv250Partner')?.addEventListener('click',()=>{
    by('pv250Player')?.pause();
    openHub('companion');
  });
  const flow=['libraryTab','inputCardTab','rouletteTab','spacedTab'];
  guide.querySelectorAll('.g239flow li').forEach((li,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.dataset.g239Target=flow[i];
    button.innerHTML='<b>0'+(i+1)+'</b><span></span>';
    button.lastChild.textContent=li.textContent;
    li.replaceChildren(button);
  });
  for(const item of guide.querySelectorAll('.g239item')){
    const first=item.querySelector('[data-g239-target]');
    if(!first)continue;
    const add=(label,action)=>{
      const btn=document.createElement('button');
      btn.type='button';btn.textContent=label;btn.onclick=action;
      item.append(btn);
    };
    if(first.dataset.g239Target==='inputCardTab'){
      first.textContent='カードを開く';
      add('一覧を開く',()=>by('inputListTab')?.click());
    }else if(first.dataset.g239Target==='libraryTab'){
      first.textContent='自分の問題集';
      add('公式問題集',()=>switchView('officialMaterials'));
      add('みんなの問題集',()=>switchView('sharedLibrary'));
    }else if(first.dataset.g239Target==='mkGameOpen'){
      first.textContent='観測所を開く';
      item.querySelector('p').textContent='学習の記録を星図で確認。相棒を選ぶと、進化条件の達成数が観測所に表示されます。';
      add('相棒を開く',()=>openHub('companion'));
      add('記憶の星図を開く',()=>openHub('stars'));
    }
  }
})();
