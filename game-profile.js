// v168 retains all v167 item ids and the per-account, local-only storage format.
(() => {
  'use strict';
  const catalog = {
    icon: [['star','導きの星'],['moon','月のゆりかご'],['book','知識の書']],
    frame: [['gold','黄金の翼'],['silver','銀の月桂樹'],['blue','蒼の結晶']],
    background: [['night','星降る天文台'],['dawn','黎明の空'],['forest','月明かりの森']]
  };
  const defaults = {icon:'star',frame:'gold',background:'night'};
  const prefix = 'manakuru.game.profile.v1.';
  function normalize(raw) {
    const out = {...defaults};
    for (const k of Object.keys(catalog)) {
      if (catalog[k].some(([id]) => id === raw?.[k])) out[k] = raw[k];
    }
    return out;
  }

  // One definition per gradient per panel. All SVG fragments are internal constants.
  const colors = {
    gold:['#ffffe1','#ffdc65','#bb6418','#ffe899'],
    silver:['#ffffff','#d7eaff','#7893cd','#fff'],
    blue:['#d1fffc','#38deff','#3164dd','#8df4ff'],
    ink:['#203f74','#112551','#061333','#132555']
  };
  const defs = '<svg class="gp-defs" aria-hidden="true"><defs>'+Object.entries(colors).map(([name,stops]) =>
    '<linearGradient id="gp-'+name+'" x2="25%" y2="100%">'+stops.map((color,i) =>
      '<stop offset="'+(i/3)+'" stop-color="'+color+'"/>').join('')+'</linearGradient>').join('')+'</defs></svg>';
  function spark(x,y,s) {
    return `<path transform="translate(${x} ${y}) scale(${s})" fill="#fff6b4" d="M0-10Q1-1 7 0Q1 1 0 10Q-1 1-7 0Q-1-1 0-10"/>`;
  }
  const icons = {
    star:`<g transform="rotate(15)" fill="url(#gp-gold)" stroke="#fff1ae" stroke-width=".7">
      <path d="M0-31L6-7 21-21 8-5 29 0 8 5 20 20 5 8 0 31-5 8-20 20-8 5-29 0-8-5-20-20-6-7Z"/>
      <path d="M0-28V0L-6-6ZM27 0H0L6-5ZM0 29V0L6 6ZM-27 0H0L-6 6Z" fill="#fffbd8" stroke="none"/></g>
      <ellipse transform="rotate(-31)" rx="34" ry="10" fill="none" stroke="#ffd761" stroke-width="1.4"/>
      <circle cx="26" cy="-20" r="3" fill="#fffacf"/>`+spark(-22,-17,.5)+spark(22,15,.7),
    moon:`<path d="M8-26A27 27 0 1 0 26 10A23 23 0 0 1 8-26Z" fill="url(#gp-gold)" stroke="#fff4b3"/>
      <path d="M-19-14Q-32 19 7 24Q-25 14-19-14" fill="#fff5bf"/>`+spark(11,-9,1.25)+spark(25,-17,.5)+spark(-1,3,.5)+spark(-26,-23,.4),
    book:`<path d="M-29-10L0-2 29-10V19Q12 16 0 24Q-11 17-29 19Z" fill="#3688ce" stroke="#fbca48" stroke-width="2"/>
      <path d="M-25-15Q-10-15 0-6Q12-15 25-15V13Q10 12 0 20Q-11 12-25 13Z" fill="url(#gp-gold)"/>
      <path d="M0-6V19M-20-8l14 5M-20-2l14 5M-20 4l14 5M20-8L6-3M20-2L6 3M20 4L6 9" fill="none" stroke="#ab622a" stroke-width="1.6"/>
      <path d="M10 3l5-2v19l-3-2-2 4" fill="#c04631"/>`+spark(-2,-22,1.1)+spark(13,-24,.45)+spark(-16,-18,.38)
  };
  function trim(frame) {
    const motif = {
      gold:'<path d="M-8 42Q-35 48-55 13Q-44 22-35 22L-46 10Q-36 16-32 16Q-24 32-8 42"/><path stroke="#955116" d="M-43 23L-25 34M-38 32L-23 37"/>',
      silver:Array.from({length:7},(_,i)=>`<path transform="rotate(${i*17+12})" d="M0 42Q5 48 12 44Q7 40 0 42M0 42Q-6 47-9 52Q-2 51 0 42"/>`).join(''),
      blue:'<path d="M-32 25L-52 5-48 29-36 33-41 40-16 38-30 30-43 17Z"/><path fill="#b8ffff" d="M-52 5L-41 30-48 29ZM-41 40L-29 34-16 38Z"/>'
    }[frame];
    return `<g fill="url(#gp-${frame})" stroke="#fff" stroke-opacity=".5" stroke-width=".55">${motif}<g transform="scale(-1 1)">${motif}</g>
      <path d="M0-53L5-45 15-42 6-40 0-34-6-40-15-42-5-45ZM0 35L7 42 0 52-7 42Z"/><path fill="#fff" d="M0-49L2-43 0-39-2-43Z"/></g>`;
  }
  function medal(icon,frame) {
    return `<svg class="gp-medal" viewBox="-56 -56 112 112" aria-hidden="true">
      <circle r="42" fill="url(#gp-ink)" stroke="url(#gp-${frame})" stroke-width="4"/>
      <circle r="37" fill="none" stroke="url(#gp-${frame})" stroke-width=".85" stroke-dasharray="1 3"/>
      ${trim(frame)}${icons[icon]}</svg>`;
  }

  // Only identifiers enter the saved profile. Labels and SVGs always come from the catalog.
  function outfit(raw,items){
    const byId=new Map(items.map(d=>[d.id,d]));
    const title=Array.isArray(raw?.title)&&raw.title.length===2&&byId.has(raw.title[0])&&byId.has(raw.title[1])?[...raw.title]:['',''];
    const badges=['','',''];
    if(Array.isArray(raw?.badges))raw.badges.slice(0,3).forEach((id,i)=>{
      if(byId.has(id)&&!badges.includes(id))badges[i]=id;
    });
    return {title,badges};
  }
  function place(slots,i,id){
    const old=slots.indexOf(id);
    if(id&&old>=0)slots[old]=slots[i];
    slots[i]=id;
  }
  function suggest(current,d){
    current.title=[d.id,d.id];
    const slot=current.badges.indexOf('');
    if(slot>=0&&!current.badges.includes(d.id))current.badges[slot]=d.id;
    return current;
  }
  function render(root,selection=null,openFriends=null) {
    let draft=null,original=null;
    const rewards=()=>window.ManakuruAchievements.earned(owner.slice(prefix.length));
    const version=s=>JSON.stringify([s.title,s.badges]);
    function discard(){draft=original=null;}
    let starPage=0; let tab = 'icon', owner = null, generation = 0, failed = false;
    const panel = document.createElement('section');
    panel.className = 'gp-panel';
    panel.innerHTML = defs+`
      <div class="gp-card">
        <div class="gp-identity">
          <div class="gp-crest"></div>
          <div class="gp-info">
            <small class="gp-owner"></small>
            <div class="gp-rank"></div>
            <div class="gp-bar" aria-hidden="true"><i></i></div>
            <div class="gp-next"></div>
          </div>
        </div>
        <span class="gp-caption"></span><div class="gp-star-display"></div>
      </div>
      <button type="button" class="gp-display" aria-label="称号とバッジを編集">
        <span class="gp-nameplate"><small>✦　称号</small><strong></strong></span>
        <span class="gp-slots"></span><span class="gp-edit">編集</span>
      </button>
      <div class="gp-editor" hidden>
        <div class="gp-parts"></div>
        <div class="gp-pins"></div>
        <div class="gp-actions">
          <button type="button" class="gp-cancel">キャンセル</button>
          <button type="button" class="gp-save">保存する</button>
        </div>
      </div>
      <div class="gp-tabs" role="group" aria-label="変更する装備">
        <button type="button" data-tab="icon">アイコン</button>
        <button type="button" data-tab="frame">フレーム</button>
        <button type="button" data-tab="background">背景</button><button type="button" data-tab="stars">星図</button>
      </div>
      <div class="gp-options" role="group" aria-label="無料の初期装備"></div>
      <div class="gp-note"><span class="gp-status" role="status"></span><button type="button" class="gp-retry" hidden>再試行</button></div>`;
    root.append(panel);
    if(openFriends){const button=document.createElement('button');button.type='button';button.className='mf-profile-link';button.textContent='フレンド・公開設定';button.onclick=openFriends;panel.append(button);}
    const $ = selector => panel.querySelector(selector);
    const status = $('.gp-status'), retry = $('.gp-retry');
    const get = id => document.getElementById(id);
    function progress() {
      $('.gp-rank').textContent = get('xpRank')?.textContent || '観測者';
      $('.gp-next').textContent = get('xpLeft')?.textContent || 'XP 確認中';
      $('.gp-bar i').style.width = get('xpProfile')?.style.getPropertyValue('--xp-fill') || '0%';
    }
    function message(text, error=false) {
      status.textContent = text;
      retry.hidden = !error;
      panel.classList.toggle('gp-error',error);
    }
    function read() {
      const value = localStorage.getItem(owner);
      if (value === null) return {...defaults};
      const raw = JSON.parse(value);
      if (!raw || typeof raw !== 'object' || Array.isArray(raw)) throw Error('invalid profile');
      return {...raw,...normalize(raw)};
    }
    function showOutfit(state,items){
      const byId=id=>items.find(d=>d.id===id);
      const [a,b]=state.title.map(byId);
      const title=a&&b?a.prefix+b.suffix:'称号を選ぶ';
      $('.gp-nameplate strong').textContent=title;
      const slots=$('.gp-slots');
      slots.innerHTML=state.badges.map((id,i)=>byId(id)?window.ManakuruAchievements.badge(byId(id),true,'Pin'+i):'<span>＋</span>').join('');
      const names=state.badges.map(byId).filter(Boolean).map(d=>d.name);
      $('.gp-display').setAttribute('aria-label',[title,...names,'称号とバッジを編集'].join('、'));
      $('.gp-edit').textContent=draft?'試着中':'編集';
    }
    function controls(items){
      const part=$('.gp-parts'),pins=$('.gp-pins');
      part.replaceChildren();pins.replaceChildren();
      function control(parent,labelText,key,index,field){
        const label=document.createElement('label'),select=document.createElement('select');
        select.dataset.field=key+index;
        label.textContent=labelText;
        select.add(new Option(field?'なし':'空き', ''));
        const seen=new Map();
        for(const d of items){
          const text=field?d[field]:d.name;
          if(seen.has(text))continue;
          seen.set(text,d.id);
          select.add(new Option(text,d.id));
        }
        const value=draft[key][index];
        select.value=field&&value?seen.get(items.find(d=>d.id===value)[field]):value;
        select.onchange=()=>{
          const id=select.value;
          if(!draft)return;
          if(field){
            if(!id)draft.title=['',''];
            else if(!draft.title[0])draft.title=[id,id];
            else draft.title[index]=id;
          }else place(draft.badges,index,id);
          showOutfit(draft,items);
          controls(items);
          panel.querySelector('[data-field="'+key+index+'"]').focus({preventScroll:true});
          message('試着中 · 「保存する」で決定');
        };
        label.append(select);parent.append(label);
      }
      control(part,'称号の前半','title',0,'prefix');
      control(part,'称号の後半','title',1,'suffix');
      for(let i=0;i<3;i++)control(pins,'バッジ '+(i+1),'badges',i);
    }
    $('.gp-display').onclick=()=>{
      if(!owner||draft)return;
      try{
        const state=read(),items=rewards();
        if(!items.length){message('実績を獲得すると、称号とバッジを選べます');return;}
        draft=outfit(state,items);original=version(state);
        draw();$('[data-field="title0"]')?.focus({preventScroll:true});
      }catch{message('装備を確認できません。',true);}
    };
    $('.gp-cancel').onclick=()=>{discard();draw();$('.gp-display').focus({preventScroll:true});};
    $('.gp-save').onclick=()=>{
      if(!draft||!owner)return;
      try{
        const state=read(),next=outfit(draft,rewards());
        if(original!==version(state)||version(next)!==version(draft)){
          discard();draw('記録が変わりました。もう一度選んでください。');return;
        }
        localStorage.setItem(owner,JSON.stringify({...state,...next}));
      }catch{message('保存できません。空き容量をご確認ください。');return;}
      discard();draw('✓ 称号とバッジを保存しました');$('.gp-display').focus({preventScroll:true});
    };
    function draw(note='') {
      let state = defaults, editable = !!owner;
      try {
        if (owner) state = read();
      } catch {
        editable = false;
      }
      $('.gp-owner').textContent = !owner ? 'プロフィール' : owner === prefix+'guest' ? 'ゲスト' : 'マイプロフィール';
      $('.gp-card').dataset.scene = state.background;
      $('.gp-caption').textContent = '✦  '+catalog.background.find(([id])=>id===state.background)[1];
      const shop=window.ManakuruShop?.profileArt(state,owner?.slice(prefix.length));
      $('.gp-crest').innerHTML = shop?.crest||medal(state.icon,state.frame);
      if(shop?.background){$('.gp-caption').textContent='✦  '+shop.name;$('.gp-crest').insertAdjacentHTML('afterbegin',shop.background);}
      progress();
      panel.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-pressed',String(tab===b.dataset.tab)));
      let stars=[];
      try { if(owner) stars=window.ManakuruStars.completed(owner===prefix+'guest'?null:owner.slice((prefix+'user:').length)); } catch {}
      const equipped=stars.find(x=>x.id===state.stars);
      $('.gp-star-display').innerHTML=equipped?window.ManakuruStars.emblem(equipped.shape)+'<span>'+equipped.label+'</span>':'';
      let items=[],available=editable;
      if(available)try{items=rewards();}catch{available=false;}
      if(!available)discard();
      if(selection&&owner){
        const target=items.find(d=>d.id===selection.id);
        if(available&&target&&prefix+selection.owner===owner){
          draft=suggest(outfit(state,items),target);original=version(state);
          if(!draft.badges.includes(target.id))note='バッジは満杯です。入れ替える枠を選んでください。';
          items=[target,...items.filter(d=>d!==target)];
        }
        selection=null;
      }
      if(draft&&version(outfit(draft,items))!==version(draft))discard();
      panel.classList.toggle('gp-editing',!!draft);
      $('.gp-display').disabled=!available||!!draft;
      showOutfit(draft||outfit(state,items),items);
      if(!draft&&shop?.title) $('.gp-nameplate strong').textContent=shop.title;
      $('.gp-editor').hidden=!draft;
      $('.gp-tabs').hidden=$('.gp-options').hidden=!!draft;
      if(draft){
        controls(items);
        message(note||'試着中 · 「保存する」で決定');
        return;
      }
      $('.gp-parts').replaceChildren();$('.gp-pins').replaceChildren();
      if(editable&&!available)note='実績を読み込めません。獲得記録は保持しています。';
      else if(editable&&!items.length&&!note)note='実績を獲得すると、称号とバッジを選べます';
      const options = $('.gp-options');
      options.replaceChildren();
      const entries=tab==='stars'?[['none','飾らない'],...stars.map(x=>[x.id,x.label])]:catalog[tab];
      starPage=Math.min(starPage,Math.max(0,Math.ceil(entries.length/3)-1));
      for (const [id,label] of tab==='stars'?entries.slice(starPage*3,starPage*3+3):entries) {
        const b = document.createElement('button');
        b.type = 'button';
        b.dataset.item = id;
        b.disabled = !editable;
        b.setAttribute('aria-pressed',String(editable && (tab==='stars'?(equipped?.id||'none'):state[tab])===id));
        const sample = tab==='stars'?(id==='none'?'☆':window.ManakuruStars.emblem(stars.find(x=>x.id===id).shape)):tab==='background' ? `<span class="gp-land" data-scene="${id}"></span>`
          : medal(tab==='icon' ? id : state.icon,tab==='frame' ? id : state.frame);
        b.innerHTML = sample+'<span class="gp-label">'+label+'</span>';
        options.append(b);
      }
      if(tab==='stars'&&entries.length>3){const nav=document.createElement('div');nav.className='gp-star-nav';for(const [d,label] of [[-1,'前へ'],[1,'次へ']]){const b=document.createElement('button');b.textContent=label;b.disabled=starPage+d<0||starPage+d>=Math.ceil(entries.length/3);b.onclick=()=>{starPage+=d;draw();};nav.append(b);}options.append(nav);}
      if (!owner) message(failed?'アカウントを確認できません。':'アカウントを確認中…',failed);
      else if (!editable) message('装備を読み込めません。元の記録は保持しています。',true);
      else message(note || '無料の初期装備 · この端末に自動保存');
    }
    function select(uid) {
      discard();
      ++generation;
      owner = prefix+(uid?'user:'+uid:'guest');
      failed = false;
      draw();
    }
    async function resolve() {
      const request = ++generation;
      discard();
      owner = null;
      failed = false;
      draw();
      try {
        const uid = await window.ManakuruAccountBridge.getCurrentUserId();
        if (generation===request) select(uid);
      } catch {
        if (generation===request) { failed = true; draw(); }
      }
    }
    retry.onclick = resolve;
    $('.gp-tabs').onclick = e => {
      const button = e.target.closest('[data-tab]');
      if (!button) return;
      tab = button.dataset.tab; starPage=0;
      draw();
    };
    $('.gp-options').onclick = e => {
      const b = e.target.closest('[data-item]');
      if (!owner || !b || b.disabled) return;
      const id = b.dataset.item;
      if(tab==='stars'){try{if(id!=='none'&&!window.ManakuruStars.completed(owner===prefix+'guest'?null:owner.slice((prefix+'user:').length)).some(x=>x.id===id))return;}catch{return;}}else if (!catalog[tab].some(([value])=>id===value)) return;
      try {
        const state = read();
        const next={...state,[tab]:id};if(next.shopGear&&tab!=='stars'){next.shopGear={...next.shopGear};delete next.shopGear[tab];}localStorage.setItem(owner,JSON.stringify(next));
      } catch {
        message('保存できません。空き容量や保存設定をご確認ください。',true);
        return;
      }
      const keyboard = e.detail===0;
      draw('✓ この端末に保存しました');
      if (keyboard) $('[data-item="'+id+'"]').focus({preventScroll:true});
    };
    function onAuth(e) { selection=null;select(e.detail.userId); }
    function sync(e) { if (e.key===owner || e.key===null || e.key.startsWith('manakuru.game.achievements.')){
        const changed=!!draft;
        discard();draw(changed?'別の画面で記録が更新されました。':'');
      } }
    const xp = new MutationObserver(progress);
    if (get('xpProfile')) xp.observe(get('xpProfile'),{subtree:true,childList:true,characterData:true,attributes:true});
    window.addEventListener('manakuru-auth-state-changed',onAuth);
    window.addEventListener('storage',sync); const refreshStars=()=>draw();window.addEventListener('manakuru-stars-changed',refreshStars);
    resolve();
    return () => {
      generation++;
      xp.disconnect();
      window.removeEventListener('manakuru-auth-state-changed',onAuth);
      window.removeEventListener('storage',sync);window.removeEventListener('manakuru-stars-changed',refreshStars);
    };
  }
  if(typeof module!=='undefined')module.exports={outfit,place,suggest};
  if(typeof window!=='undefined')window.ManakuruGameProfile = Object.freeze({render,normalize,defs,icons:Object.freeze(icons),rim:frame=>`<circle r="42" fill="url(#gp-ink)" stroke="url(#gp-${frame})" stroke-width="4"/><circle r="37" fill="none" stroke="url(#gp-${frame})" stroke-width=".85" stroke-dasharray="1 3"/>`+trim(frame)});
})();
