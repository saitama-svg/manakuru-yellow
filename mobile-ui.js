/* マナクル YELLOW - smartphone-only navigation shell */
(() => {
  'use strict';

  const app = document.querySelector('.app');
  if (!app || app.dataset.mobileUiInitialized === 'true') return;
  app.dataset.mobileUiInitialized = 'true';

  const originalInputMode = document.getElementById('inputModeSwitch');
  const originalOutputMode = document.getElementById('outputModeSwitch');
  const originalNav = app.querySelector('.nav.nav-simplified');
  const originalSaveState = document.getElementById('autosaveIndicator');

  const appbar = document.createElement('header');
  appbar.className = 'mobile-appbar';
  appbar.setAttribute('aria-label', 'スマホ用メニュー');
  appbar.innerHTML = `
    <div class="mobile-appbar-top">
      <button class="mobile-menu-toggle" id="mobileMenuToggle" type="button"
        aria-label="メニューを開く" aria-controls="mobileDrawerRoot" aria-expanded="false">☰</button>
      <div class="mobile-brand" aria-label="マナクル YELLOW">
        <strong>マナクル YELLOW</strong>
        <span>STUDY SPACE</span>
      </div>
      
      <span class="mobile-save-state" id="mobileSaveState" role="img" aria-label="自動保存状態"></span>
      <button type="button" id="mkGameMobile" class="gh-launch" aria-label="知識の観測所を開く" aria-describedby="mcMobile" aria-haspopup="dialog" aria-controls="mkGameHub" title="知識の観測所（星図・実績・ショップ）"><svg aria-hidden="true" viewBox="0 0 32 32" width="28" height="28" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"><path d="M9 28l6-12 6 12m-6-12v10M3 15l6-3 2 4-6 3zm5-5 14-7 5 10-14 7z" fill="#273750"/><path d="m10 11 4 7m6-13 4 8" stroke="#ffd83d"/><path d="M25 19v6m-3-3h6M5 3v5M2.5 5.5h5" stroke-width="1.8"/></svg><span class="gh-launch-text"><b>観測所</b><span id="mcMobile" class="mc-balance"></span></span></button>
    </div>
    <div class="mobile-mode-switcher" role="group" aria-label="学習モードの切り替え">
      <button class="mobile-mode-option" type="button" data-mode="input" aria-pressed="false">📘 インプット</button>
      <button class="mobile-mode-option" type="button" data-mode="output" aria-pressed="true">🎯 アウトプット</button>
    </div>
  `;

  const drawer = document.createElement('div');
  drawer.className = 'mobile-drawer-root';
  drawer.id = 'mobileDrawerRoot';
  drawer.hidden = true;
  drawer.innerHTML = `
    <button class="mobile-drawer-backdrop" type="button" aria-label="メニューを閉じる" tabindex="-1"></button>
    <aside class="mobile-drawer-panel" role="dialog" aria-modal="true" aria-labelledby="mobileDrawerTitle">
      <div class="mobile-drawer-head">
        <div>
          <strong id="mobileDrawerTitle">メニュー</strong>
          <small>MANAKURU YELLOW</small>
        </div>
        <button class="mobile-drawer-close" type="button" aria-label="メニューを閉じる">×</button>
      </div>
      <nav class="mobile-drawer-content" aria-label="機能一覧"></nav>
    </aside>
  `;

  const firstAppChild = app.querySelector('.mode-switcher-shell') || app.firstElementChild;
  app.insertBefore(appbar, firstAppChild || null);
  app.insertBefore(drawer, appbar.nextSibling);

  const menuToggle = appbar.querySelector('#mobileMenuToggle');
  const inputModeButton = appbar.querySelector('[data-mode="input"]');
  const outputModeButton = appbar.querySelector('[data-mode="output"]');
  const saveDot = appbar.querySelector('#mobileSaveState');
  const backdrop = drawer.querySelector('.mobile-drawer-backdrop');
  const panel = drawer.querySelector('.mobile-drawer-panel');
  const drawerClose = drawer.querySelector('.mobile-drawer-close');
  const drawerContent = drawer.querySelector('.mobile-drawer-content');
  let closeTimer = null;
  let lastFocusedElement = null;

  function syncModeButtons() {
    const inputActive = originalInputMode?.getAttribute('aria-pressed') === 'true'
      || originalInputMode?.classList.contains('active');
    inputModeButton.setAttribute('aria-pressed', String(!!inputActive));
    outputModeButton.setAttribute('aria-pressed', String(!inputActive));
  }

  function syncSaveState() {
    if (!originalSaveState || !saveDot) return;
    const state = originalSaveState.dataset.state || 'saved';
    const summary = (originalSaveState.textContent || '').replace(/\s+/g, ' ').trim();
    saveDot.dataset.state = state;
    saveDot.title = `${originalSaveState.title || '自動保存'} ${summary}`.trim();
    saveDot.setAttribute('aria-label', saveDot.title);
  }

  function buildMenuSection(title, source) {
    if (!source) return null;
    // Account is an action button (not a data-view navigation button),
    // so include it explicitly in the smartphone drawer as well.
    const buttons = [...source.querySelectorAll(':scope > button[data-view], :scope > #accountOpenBtn, :scope > #mkGameOpen')]
      .filter(button => !button.hidden && button.dataset.view !== 'whiteRecall');
    if (!buttons.length) return null;

    const section = document.createElement('section');
    section.className = 'mobile-drawer-section';
    const heading = document.createElement('h3');
    heading.className = 'mobile-drawer-section-title';
    heading.textContent = title;
    const links = document.createElement('div');
    links.className = 'mobile-drawer-links';

    buttons.forEach(originalButton => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'mobile-drawer-link';
      button.dataset.targetId = originalButton.id;
      button.textContent = originalButton.id==='mkGameOpen' ? '知識の観測所' : (originalButton.textContent || '').replace(/\s+/g, ' ').trim();
      button.title = originalButton.title || button.textContent;
      button.setAttribute('aria-label', button.textContent);
      if (originalButton.classList.contains('active') || originalButton.getAttribute('aria-current') === 'page') {
        button.setAttribute('aria-current', 'page');
      }
      button.addEventListener('click', () => {
        const target = document.getElementById(button.dataset.targetId);
        if (target && !target.disabled) target.click();
        closeDrawer();
      });
      links.appendChild(button);
    });

    section.append(heading, links);
    return section;
  }

  function rebuildDrawer() {
    if (!drawerContent || !originalNav) return;
    drawerContent.replaceChildren();

    const groups = [
      ['星図・実績・着せ替え', document.getElementById('mkGameOpen')?.parentElement],
      ['インプット', document.getElementById('inputNavGroup')],
      ['アウトプット', document.getElementById('outputNavGroup')],
      ['よく使う機能', originalNav.querySelector('.nav-common-group')],
      ['学習・記録', document.getElementById('utilityLearningSection')],
      ['問題集・共有', document.getElementById('utilityLibrarySection')],
      ['問題の作成・管理', document.getElementById('utilityCreateSection')],
      ['設定・データ', document.getElementById('utilitySettingsSection')]
    ];

    groups.forEach(([title, source]) => {
      const section = buildMenuSection(title, source);
      if (section) drawerContent.appendChild(section);
    });

    if (!drawerContent.children.length) {
      const empty = document.createElement('p');
      empty.className = 'mobile-drawer-empty';
      empty.textContent = '表示できるメニューがありません。';
      drawerContent.appendChild(empty);
    }
  }

  function openDrawer() {
    if (closeTimer) {
      window.clearTimeout(closeTimer);
      closeTimer = null;
    }
    rebuildDrawer();
    lastFocusedElement = document.activeElement;
    drawer.hidden = false;
    menuToggle.setAttribute('aria-expanded', 'true');
    menuToggle.setAttribute('aria-label', 'メニューを閉じる');
    document.body.classList.add('mobile-drawer-open');
    requestAnimationFrame(() => {
      drawer.classList.add('is-open');
      drawerClose.focus({ preventScroll: true });
    });
  }

  function closeDrawer() {
    if (drawer.hidden) return;
    drawer.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'メニューを開く');
    document.body.classList.remove('mobile-drawer-open');
    if (closeTimer) window.clearTimeout(closeTimer);
    closeTimer = window.setTimeout(() => {
      drawer.hidden = true;
      closeTimer = null;
      if (!document.getElementById('mkGameHub')?.open && lastFocusedElement && typeof lastFocusedElement.focus === 'function') {
        lastFocusedElement.focus({ preventScroll: true });
      }
    }, 240);
  }

  menuToggle.addEventListener('click', () => {
    if (drawer.hidden) openDrawer();
    else closeDrawer();
  });
  backdrop.addEventListener('click', closeDrawer);
  drawerClose.addEventListener('click', closeDrawer);
  inputModeButton.addEventListener('click', () => originalInputMode?.click());
  outputModeButton.addEventListener('click', () => originalOutputMode?.click());

  function getDrawerFocusableElements() {
    return [...panel.querySelectorAll(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    )].filter(element => !element.hidden && element.getClientRects().length > 0);
  }

  document.addEventListener('keydown', event => {
    if (drawer.hidden || !drawer.classList.contains('is-open')) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      closeDrawer();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusable = getDrawerFocusableElements();
    if (!focusable.length) {
      event.preventDefault();
      drawerClose.focus({ preventScroll: true });
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || !panel.contains(document.activeElement))) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && (document.activeElement === last || !panel.contains(document.activeElement))) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  });

  if (originalInputMode && originalOutputMode) {
    const modeObserver = new MutationObserver(syncModeButtons);
    modeObserver.observe(originalInputMode, { attributes: true, attributeFilter: ['class', 'aria-pressed'] });
    modeObserver.observe(originalOutputMode, { attributes: true, attributeFilter: ['class', 'aria-pressed'] });
  }

  if (originalSaveState) {
    const saveObserver = new MutationObserver(syncSaveState);
    saveObserver.observe(originalSaveState, { attributes: true, childList: true, characterData: true, subtree: true });
  }

  // Phase 2: mark only the active learning views so their compact layout can
  // be applied on touch smartphones. Other screens retain the Phase 1 scroll
  // behavior, and desktop/narrow desktop windows never receive this attribute.
  const mobileLearningQuery = window.matchMedia('(max-width: 900px) and (hover: none) and (pointer: coarse)');
  const mobileLearningViews = [
    ['roulette', 'rouletteView'],
    ['inputCard', 'inputCardView'],
    ['timeAttack', 'timeAttackView'],
    ['multiStudy', 'multiStudyView'],
    ['blankStudy', 'blankStudyView']
  ];

  function isViewInlineVisible(view) {
    if (!view || view.hidden) return false;
    // switchView() writes display:none on inactive views. Read that inline
    // state rather than getComputedStyle(): our active-view CSS deliberately
    // sets display:flex!important, which otherwise makes an old screen look
    // visible forever and prevents the mobile layout from following navigation.
    const inlineDisplay = String(view.style?.display || '').trim().toLowerCase();
    if (inlineDisplay) return inlineDisplay !== 'none';
    return getComputedStyle(view).display !== 'none';
  }

  function resetMainScrollWhenChanged(attribute, value, targetViewId = '') {
    const current = document.body.getAttribute(attribute) || '';
    if (current === (value || '')) return;
    if (value) document.body.setAttribute(attribute, value);
    else document.body.removeAttribute(attribute);
    // The main element, not window, owns scrolling on touch phones. Reset the
    // newly selected inner panel as well, so each section opens from its top.
    requestAnimationFrame(() => {
      const main = app.querySelector(':scope > main');
      if (main) main.scrollTop = 0;
      if (targetViewId) {
        const target = document.getElementById(targetViewId);
        if (target) target.scrollTop = 0;
      }
    });
  }

  function syncMobileLearningView() {
    if (!mobileLearningQuery.matches) {
      resetMainScrollWhenChanged('data-mobile-view', '');
      return;
    }
    const active = mobileLearningViews.find(([, id]) => isViewInlineVisible(document.getElementById(id)));
    resetMainScrollWhenChanged('data-mobile-view', active ? active[0] : '', active ? active[1] : '');
  }

  // Library pages share one three-way selector. Keep that selector fixed while
  // the selected library panel scrolls inside the remaining viewport.
  const mobileLibraryViews = [
    ['library', 'libraryView'],
    ['sharedLibrary', 'sharedLibraryView'],
    ['officialMaterials', 'officialMaterialsView']
  ];

  function syncMobileLibraryView() {
    if (!mobileLearningQuery.matches) {
      resetMainScrollWhenChanged('data-mobile-library', '');
      return;
    }
    const active = mobileLibraryViews.find(([, id]) => isViewInlineVisible(document.getElementById(id)));
    resetMainScrollWhenChanged('data-mobile-library', active ? active[0] : '', active ? active[1] : '');
  }

  // switchView() changes the inline display of all main sections. Observe all
  // of them (not only the five learning views) so a long settings/library page
  // can never leave the next screen halfway down after navigation.
  const mobileMain = app.querySelector(':scope > main');
  const mainSectionViews = mobileMain
    ? Array.from(mobileMain.querySelectorAll(':scope > section[id]'))
    : [];
  let lastMainSectionId = mainSectionViews.find(isViewInlineVisible)?.id || '';
  function syncMainSectionScroll() {
    const active = mainSectionViews.find(isViewInlineVisible);
    const nextId = active?.id || '';
    // This observer also runs on desktop because the original navigation is
    // shared. Do not alter desktop scroll position or behavior in that mode.
    if (!mobileLearningQuery.matches) {
      lastMainSectionId = nextId;
      return;
    }
    if (!nextId || nextId === lastMainSectionId) return;
    lastMainSectionId = nextId;
    requestAnimationFrame(() => {
      if (mobileMain) mobileMain.scrollTop = 0;
      const activePanel = document.getElementById(nextId);
      if (activePanel && activePanel.matches('#libraryView, #sharedLibraryView, #officialMaterialsView')) {
        activePanel.scrollTop = 0;
      }
    });
  }

  const mobileViewObserver = new MutationObserver(() => {
    syncMobileLearningView();
    syncMobileLibraryView();
    syncMainSectionScroll();
  });
  [...mobileLearningViews, ...mobileLibraryViews].forEach(([, id]) => {
    const view = document.getElementById(id);
    if (view) mobileViewObserver.observe(view, { attributes: true, attributeFilter: ['style', 'hidden'] });
  });
  mainSectionViews.forEach(view => {
    mobileViewObserver.observe(view, { attributes: true, attributeFilter: ['style', 'hidden'] });
  });
  window.addEventListener('resize', () => {
    syncMobileLearningView();
    syncMobileLibraryView();
  }, { passive: true });
  if (typeof mobileLearningQuery.addEventListener === 'function') {
    mobileLearningQuery.addEventListener('change', () => {
      syncMobileLearningView();
      syncMobileLibraryView();
    });
  } else if (typeof mobileLearningQuery.addListener === 'function') {
    mobileLearningQuery.addListener(() => {
      syncMobileLearningView();
      syncMobileLibraryView();
    });
  }

  // Phase 4: classify the visible question by its actual text length.
  // Short prompts use their natural height; the freed space is given to the
  // handwriting canvas instead of leaving a large empty question card.
  const mobileOutputQuestion = document.getElementById('screen');
  const mobileOutputHandwriting = document.getElementById('outputHandwritingDetails');
  let mobileQuestionSyncQueued = false;
  function syncMobileOutputQuestionSize() {
    if (!mobileOutputQuestion) return;
    if (!mobileLearningQuery.matches || document.body.getAttribute('data-mobile-view') !== 'roulette') {
      delete mobileOutputQuestion.dataset.mobileQuestionSize;
      return;
    }
    const text = String(mobileOutputQuestion.innerText || mobileOutputQuestion.textContent || '')
      .replace(/\s+/g, ' ').trim();
    const length = Array.from(text).length;
    const size = length <= 26 ? 'short' : length <= 82 ? 'medium' : 'long';
    if (mobileOutputQuestion.dataset.mobileQuestionSize !== size) {
      mobileOutputQuestion.dataset.mobileQuestionSize = size;
    }
  }
  function queueMobileOutputQuestionSync() {
    if (mobileQuestionSyncQueued) return;
    mobileQuestionSyncQueued = true;
    requestAnimationFrame(() => {
      mobileQuestionSyncQueued = false;
      syncMobileOutputQuestionSize();
    });
  }
  if (mobileOutputQuestion) {
    const questionObserver = new MutationObserver(queueMobileOutputQuestionSync);
    questionObserver.observe(mobileOutputQuestion, {
      childList: true, characterData: true, subtree: true,
      attributes: true, attributeFilter: ['class', 'style']
    });
  }
  if (mobileOutputHandwriting) {
    mobileOutputHandwriting.addEventListener('toggle', queueMobileOutputQuestionSync);
  }
  window.addEventListener('resize', queueMobileOutputQuestionSync, { passive: true });

  syncModeButtons();
  syncSaveState();
  syncMobileLearningView();
  syncMobileLibraryView();
  syncMainSectionScroll();
  queueMobileOutputQuestionSync();
})();

// v161: leave the original nodes, event handlers and form data in place.
(() => {
  const phone = matchMedia('(max-width: 900px) and (hover: none) and (pointer: coarse)');
  function install() {
    if (!phone.matches) return;
    const overview = document.querySelector('#statsOverview');
    const history = document.querySelector('#statsView .history-title');
    if (overview && history) {
      for (const [id, text, after, target] of [
        ['phoneHistoryJump','学習履歴へ ↓',overview,history],
        ['phoneStatsJump','成績の先頭へ ↑',history,document.querySelector('#statsView h2')]
      ]) {
        let link = document.getElementById(id);
        if (!link) {
          link = document.createElement('button');
          link.type = 'button';
          link.id = id;
          link.className = 'mk-phone-jump';
          link.textContent = text;
          after.after(link);
        }
        link.onclick = () => {
          target.tabIndex = -1;
          target.focus({preventScroll:true});
          target.scrollIntoView({block:'start'});
        };
      }
    }
    for (const [selector, id, title] of [
      ['#registerView .import-box', 'phoneImport', 'AIで作った問題を貼り付け'],
      ['#libraryView .library-submission-callout','phoneSubmit','みんなの問題集への投稿申請'],
      ['#libraryView .library-panel-intro','phoneLibraryHelp','問題集の管理方法'],
      ['#statsView .stats-panel-intro','phoneStatsHelp','正答率の見方']
    ]) {
      const panel = document.querySelector(selector);
      if (!panel) continue;
      panel.id ||= id;
      let btn = panel.previousElementSibling;
      if (!btn?.classList.contains('mk-phone-fold')) {
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mk-phone-fold';
        btn.hidden = false;
        btn.textContent = title;
        btn.setAttribute('aria-controls', panel.id);
        btn.setAttribute('aria-expanded', String(!!panel.querySelector('textarea')?.value));
        panel.before(btn);
      }
      btn.onclick = () => btn.setAttribute('aria-expanded', String(btn.getAttribute('aria-expanded') !== 'true'));
    }
  }
  install();
  if (phone.addEventListener) phone.addEventListener('change', install);
  else phone.addListener(install);
})();
