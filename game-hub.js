// マナクル YELLOW – 観測所
(() => {
  'use strict';
  const pages = [
    ['stars','記憶の星図','覚えた知識を星空に描く','M4 7l8-3 8 9-9 7z M4 7l16 6 M2 7h4M12 2v4M18 13h4M11 18v4'],
    ['profile','プロフィール','称号・バッジ・着せ替え','M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 8 0 0 1 16 0'],
    ['achievements','実績','150の実績と獲得した報酬','M7 3h10v6a5 5 0 1 1-10 0z M7 5H3q0 6 4 6 M17 5h4q0 6-4 6 M12 14v6M8 21h8'],
    ['missions','ミッション','今日の目標と星空切手','M9 5H5v16h14V5h-4 M9 3h6v4H9z M8 14l3 3 5-6'],
    ['shop','ショップ・図鑑','星空の商店街で試着','M4 11v10h16V11M5 3h14l3 6a3 3 0 0 1-5 2 3 3 0 0 1-5 0 3 3 0 0 1-5 0 3 3 0 0 1-5-2z M10 21v-6h4v6'],
    ['seasons','シーズン','毎月のテーマとマナパス','M4 5h16v16H4z M4 9h16 M8 3v4 M16 3v4'],
    ['friends','フレンド','招待・承認・公開設定','M8 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8M1 21v-3a7 7 0 0 1 14 0v3M17 5a3 3 0 0 1 0 6M17 14a5 5 0 0 1 6 5v2'],
    ['companion','相棒','学びを共にする仲間','M3 21l14-14M6 18Q4 4 21 3q0 7-3 10l-6 1 4 2q-3 3-10 2']
  ];
  const get = id => document.getElementById(id);
  const d = get('mkGameHub'), launch = get('mkGameOpen');
  const main = d.querySelector('.gh-main'), heading = d.querySelector('h2'), back = d.querySelector('.gh-back');
  let dispose, lastPage;
  function render(id,options) {
    dispose?.();
    dispose = null;
    d.dataset.page = id;
    d.scrollTop = 0;
    heading.textContent = id === 'home' ? '知識の観測所' : pages.find(p => p[0] === id)[1];
    back.hidden = id === 'home';
    main.replaceChildren();
    if (id === 'home') {
      const grid = document.createElement('div');
      grid.className = 'gh-grid';
      for (const [key,title,desc,path] of pages) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'gh-tile';
        b.dataset.dest = key;
        // Fixed menu artwork and captions. No user content.
        b.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg><strong>${title}</strong><small>${desc}</small>`;
        b.onclick = () => render(key);
        grid.append(b);
      }
      main.append(grid);
    } else {
      lastPage = id;
      if (id === 'stars' && window.ManakuruStars) {
        dispose = window.ManakuruStars.render(main);
      } else if (id === 'achievements' && window.ManakuruAchievements) {
        dispose = window.ManakuruAchievements.render(main,options,selection=>render('profile',selection));
      } else if (id === 'shop' && window.ManakuruShop) {
        dispose = window.ManakuruShop.render(main);
      } else if (id === 'missions' && window.ManakuruMissions) {
        dispose = window.ManakuruMissions.render(main,options);
      } else if (id === 'seasons' && window.ManakuruSeasons) {
        dispose = window.ManakuruSeasons.render(main);
      } else if (id === 'friends' && window.ManakuruPublicProfile) {
        dispose = window.ManakuruPublicProfile.render(main,options);
      } else if (id === 'profile' && window.ManakuruGameProfile) {
        dispose = window.ManakuruGameProfile.render(main,options,()=>render('friends'));
      } else {
        const p = document.createElement('p');
        p.className = 'gh-pending';
        p.textContent = id === 'profile' ? 'プロフィールを読み込めません。ページを再読み込みしてください。' : 'この機能は今後の更新で追加予定です。';
        main.append(p);
      }
      back.focus({preventScroll:true});
    }
  }
  function update() {
    d.querySelector('.gh-level').textContent = get('xpMini')?.textContent || 'Lv. —';
    const signed = window.ManakuruWallet?.signed();
    d.querySelector('.gh-coins').textContent = get(signed ? 'mcAmount' : 'mcProfile')?.textContent || 'MC 確認中';
  }
  const quick = get('mkGameMobile');
  function openObservatory() {
    if (d.open) return;
    render('home');
    update();
    d.showModal();
  }
  function openInvite(){
    if(!window.ManakuruPublicProfile?.inviteFromHash())return;
    render('friends',{invite:true});update();if(!d.open)d.showModal();
  }
  window.addEventListener('hashchange',openInvite);
  if(window.ManakuruPublicProfile?.inviteFromHash())setTimeout(openInvite,0);
  launch.addEventListener('click',openObservatory);
  quick?.addEventListener('click',openObservatory);
  document.addEventListener('click', e=>{
    const trigger=e.target.closest?.('[data-ga-summary],[data-mission-award]');
    if(!trigger||d.open)return;
    if(trigger.hasAttribute('data-mission-award'))render('missions',{album:true});
    else render('achievements',{recent:true});
    update();
    d.showModal();
    back.focus({preventScroll:true});
  });
  back.onclick = () => {
    render('home');
    main.querySelector('[data-dest="'+lastPage+'"]')?.focus({preventScroll:true});
  };
  d.querySelector('.gh-close').onclick = () => d.close();
  d.addEventListener('close', () => {
    if (d.open) return;
    dispose?.();
    dispose = null;
    main.replaceChildren();
    (launch.getClientRects().length ? launch : quick?.getClientRects().length ? quick : get('mobileMenuToggle'))?.focus({preventScroll:true});
  });
  d.addEventListener('keydown', e => e.stopPropagation());
  const observer = new MutationObserver(() => { if (d.open) update(); });
  for (const id of ['xpMini','mcAmount','mcProfile']) {
    const n = get(id);
    if (n) observer.observe(n, {childList:true,subtree:true,characterData:true});
  }
  window.addEventListener('manakuru-auth-state-changed', () => { if (d.open) update(); });
})();
