/* マナクル YELLOW：アップデート・新着問題集のお知らせ */
(() => {
  'use strict';

  const STORAGE_KEY = (() => {
    // GitHub Pagesでは同じドメイン上の別リポジトリ間でlocalStorageを共有するため、アプリのパスごとに分離します。
    const appPath = new URL('.', window.location.href).pathname.replace(/\/+$/, '') || '/';
    return `manakuru-yellow:notices:v1:${appPath}`;
  })();
  const MAX_HISTORY = 100;
  const SUMMARY_ID = "2026-12-28-v199.1-summary";
  const MIGRATION_DATE = "2026-12-28";
  let firstVisit = false;
  let manualLoaded = false;
  let ready = false;
  let currentDigest = null;
  let state = loadState();
  let manualAnnouncements = Array.isArray(state.manualCache) ? state.manualCache : [];
  let allNotices = [];
  let overlay = null;
  let lastFocus = null;

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      firstVisit = !raw || parsed.pendingFirstVisit === true;
      return {
        pendingFirstVisit: firstVisit,
        digestIds: Array.isArray(parsed.digestIds) ? parsed.digestIds : [],
        compactInitialized: parsed.compactInitialized === true,
        dismissedIds: Array.isArray(parsed.dismissedIds) ? parsed.dismissedIds.filter(v => typeof v === 'string') : [],
        lastSharedSetIds: Array.isArray(parsed.lastSharedSetIds) ? parsed.lastSharedSetIds.filter(v => typeof v === 'string') : null,
        autoAnnouncements: Array.isArray(parsed.autoAnnouncements) ? parsed.autoAnnouncements : [],
        manualCache: Array.isArray(parsed.manualCache) ? parsed.manualCache : [],
        launchCounts: parsed.launchCounts && typeof parsed.launchCounts === 'object' && !Array.isArray(parsed.launchCounts) ? parsed.launchCounts : {}
      };
    } catch (_) {
      return { pendingFirstVisit: true, dismissedIds: [], lastSharedSetIds: null, autoAnnouncements: [], manualCache: [], launchCounts: {} };
    }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
    catch (error) { console.warn('お知らせの既読状態を保存できませんでした。', error); }
  }

  async function fetchJson(path) {
    const response = await fetch(path, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${path} の取得に失敗しました (${response.status})`);
    return response.json();
  }

  function normalizeNotice(item) {
    if (!item || typeof item !== 'object' || !String(item.id || '').trim()) return null;
    const type = ['update', 'new-sets', 'important'].includes(item.type) ? item.type : 'update';
    return {
      id: String(item.id),
      type,
      date: String(item.date || '').slice(0, 10),
      title: String(item.title || 'お知らせ'),
      topic: String(item.topic || '').trim(),
      brief: String(item.brief || '').trim(),
      body: String(item.body || ''),
      items: Array.isArray(item.items) ? item.items.map(v => typeof v === 'string' ? { title: v } : v).filter(v => v && typeof v === 'object').map(v => ({
        title: String(v.title || v.name || ''),
        subject: String(v.subject || ''),
        grade: String(v.grade || ''),
        topic: String(v.topic || '')
      })).filter(v => v.title) : [],
      source: item.source || 'manual',
      promoteForLaunches: Math.max(0, Math.min(10, Math.floor(Number(item.promoteForLaunches) || 0))),
      style: String(item.style || ''),
      historyOnly: item.historyOnly === true,
      replaces: Array.isArray(item.replaces) ? item.replaces.map(String) : []
    };
  }

  function hashString(value) {
    let hash = 2166136261;
    for (let i = 0; i < value.length; i++) {
      hash ^= value.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return (hash >>> 0).toString(36);
  }

  async function loadManualNotices() {
    try {
      const [data, featuredData] = await Promise.all([
        fetchJson('./announcements.json'),
        fetchJson('./announcements-featured.json').catch(error => {
          console.warn('注目のお知らせを取得できませんでした。', error);
          return null;
        })
      ]);
      if (!Array.isArray(data?.announcements)) throw new Error('お知らせの形式を確認してください');
      const fetched = [
        ...(Array.isArray(data?.announcements) ? data.announcements : []),
        ...(Array.isArray(featuredData?.announcements) ? featuredData.announcements : [])
      ].map(normalizeNotice).filter(Boolean);
      const merged = new Map();
      // Keep historical entries in the local cache even if an older server file omits them.
      [...fetched, ...state.manualCache].forEach(item => {
        const normalized = normalizeNotice(item);
        if (normalized && !merged.has(normalized.id)) merged.set(normalized.id, normalized);
      });
      manualAnnouncements = [...merged.values()];
      manualLoaded = true;
      state.manualCache = manualAnnouncements;
      saveState();
    } catch (error) {
      console.warn('お知らせJSONを取得できませんでした。保存済みのお知らせを使用します。', error);
      manualAnnouncements = state.manualCache.map(normalizeNotice).filter(Boolean);
    }
  }

  async function detectNewSharedSets() {
    try {
      const data = await fetchJson('./shared-sets.json');
      if (!Array.isArray(data?.sets)) return;
      const sets = data.sets;
      const validSets = sets.filter(set => set && typeof set.id === 'string' && set.id && typeof set.title === 'string' && set.title.trim());
      const currentIds = [...new Set(validSets.map(set => set.id))].sort();

      // 初回訪問時は現存セットを基準として記録し、古いセットを一斉通知しません。
      if (!Array.isArray(state.lastSharedSetIds)) {
        state.lastSharedSetIds = currentIds;
        saveState();
        return;
      }

      const previousIds = new Set(state.lastSharedSetIds);
      const addedSets = validSets.filter(set => !previousIds.has(set.id));
      state.lastSharedSetIds = currentIds;
      if (!addedSets.length) {
        saveState();
        return;
      }

      const addedIds = addedSets.map(set => set.id).sort();
      const autoId = `auto-new-sets-${hashString(addedIds.join('|'))}`;
      if (!state.autoAnnouncements.some(item => item && item.id === autoId)) {
        state.autoAnnouncements.push({
          id: autoId,
          type: 'new-sets',
          date: new Date().toISOString().slice(0, 10),
          title: '新しい問題集が追加されました',
          body: `みんなの問題集に、新しく${addedSets.length}件の問題集が追加されました。`,
          items: addedSets.map(set => ({ title: set.title, subject: set.subject, grade: set.grade, topic: set.topic })),
          source: 'automatic'
        });
        state.autoAnnouncements = state.autoAnnouncements.slice(-MAX_HISTORY);
      }
      saveState();
    } catch (error) {
      // データ取得に失敗しても学習機能は停止させません。次回起動時に再確認します。
      console.warn('新着問題集を確認できませんでした。', error);
    }
  }

  function collectNotices() {
    const merged = new Map();
    [...manualAnnouncements, ...state.autoAnnouncements].forEach(item => {
      const notice = normalizeNotice(item);
      if (notice) merged.set(notice.id, notice);
    });
    // The feed is newest first within each date, including multiple releases on the same day.
    return [...merged.values()].sort((a,b) => b.date.localeCompare(a.date));
  }

  function typeLabel(type) {
    if (type === 'important') return '重要なお知らせ';
    if (type === 'new-sets') return '新着問題集';
    return 'アップデート';
  }

  function formatDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return value || '日付不明';
    const [y, m, d] = value.split('-');
    return `${y}/${m}/${d}`;
  }

  function makeElement(tag, className, text) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (text != null) el.textContent = text;
    return el;
  }

  function makeCountBadge(count) {
    const badge = makeElement('span', 'mky-notice-count', count > 99 ? '99+' : String(count));
    badge.hidden = count <= 0;
    badge.setAttribute('aria-label', count > 0 ? `未読${count}件` : '未読なし');
    return badge;
  }

  function importantCard(n) {
    const card=makeElement('article','mky-notice-card');
    card.append(makeElement('span','mky-notice-type',typeLabel(n.type)),
      makeElement('time','',formatDate(n.date)),makeElement('h3','mky-notice-card-title',n.title));
    appendContent(card,n);
    return card;
  }

  function appendContent(body,n) {
    if (n.body) body.append(makeElement('p','',n.body));
    if (n.items.length) {
      const list=makeElement('ul');
      for (const item of n.items) list.append(makeElement('li','',[item.title,item.subject,item.grade,item.topic].filter(Boolean).join(' ・ ')));
      body.append(list);
    }
  }

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = makeElement('div', 'mky-notice-overlay');
    overlay.hidden = true;
    overlay.innerHTML = `
      <section class="mky-notice-dialog" role="dialog" aria-modal="true" aria-labelledby="mkyNoticeDialogTitle" tabindex="-1">
        <header class="mky-notice-header">
          <div>
            <h2 class="mky-notice-dialog-title" id="mkyNoticeDialogTitle">お知らせ</h2>
          </div>
          <button class="mky-notice-close-x" type="button" aria-label="お知らせを閉じる">×</button>
        </header>
        <nav class="mky-notice-tabs" aria-label="お知らせの表示"><button type="button" data-mode="latest">まとめ</button><button type="button" data-mode="history">更新履歴</button></nav>
        <div class="mky-notice-list" id="mkyNoticeList" tabindex="0" role="region" aria-label="お知らせの内容"></div>
        <footer class="mky-notice-footer">
          <button class="mky-notice-confirm" type="button">閉じる</button>
        </footer>
      </section>
    `;
    document.body.appendChild(overlay);
    overlay.querySelectorAll("[data-mode]").forEach(b => b.addEventListener("click", () => showMode(b.dataset.mode)));
    const close = () => closeDialog();
    overlay.querySelector('.mky-notice-close-x').addEventListener('click', close);
    overlay.querySelector('.mky-notice-confirm').addEventListener('click', close);
    overlay.addEventListener('click', event => { if (event.target === overlay) close(); });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !overlay.hidden) { event.preventDefault(); close(); }
      if (event.key === 'Tab' && !overlay.hidden) trapFocus(event);
    });
    return overlay;
  }

  let activeMode = 'latest';
  function trapFocus(event) {
    const dialog = overlay?.querySelector('.mky-notice-dialog');
    if (!dialog) return;
    const focusable = [...dialog.querySelectorAll('summary,button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])')].filter(el=>el.getClientRects().length);
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  }

  function latestNotices() {
    return allNotices.filter(n => !n.historyOnly &&
      (!state.pendingFirstVisit || n.type==='important') &&
      (n.date >= MIGRATION_DATE || n.source === 'automatic' || n.id === SUMMARY_ID));
  }

  // One ordinary digest per visit. Important notices never share its read receipt.
  function noticePage() {
    const unread = unreadNotices();
    const urgent = unread.filter(n=>n.type==='important');
    const normal = unread.filter(n=>n.type!=='important');
    const previous = new Set(state.digestIds || []);
    const recent = latestNotices().filter(n=>n.type!=='important');
    const saved = recent.filter(n=>previous.has(n.id));
    const source = normal.length ? normal : saved.length ? saved : recent;
    const groups = new Map();
    for (const n of source) {
      const key = n.type==='new-sets' ? 'sets' : 'update:' + (n.topic || n.title);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(n);
    }
    const rows = [...groups.values()].map(group => {
      const n = group[0];
      if (n.type !== 'new-sets') return n;
      const items = group.flatMap(entry=>entry.items);
      return {...n, topic:'問題集', brief:items.length ? '新しい問題集を'+items.length+'冊追加' : n.title,
        body:items.length ? '' : n.body, items};
    });
    rows.sort((a,b)=>Number(b.type==='new-sets')-Number(a.type==='new-sets'));
    return {urgent, normal, shown:rows.slice(0,3), remaining:rows.slice(3)};
  }

  function entry(n, archive=false) {
    const row = makeElement('details','mky-brief');
    const head = makeElement('summary');
    const text = makeElement('span','mky-brief-text');
    if (!archive) text.append(makeElement('small','', n.topic || typeLabel(n.type)));
    text.append(makeElement('strong','',archive ? n.title : n.brief || n.title));
    head.append(text);
    row.append(head);
    row.addEventListener('toggle',()=>{
      if (!row.open || row.childElementCount>1) return;
      const body = makeElement('div','mky-brief-body');
      body.append(makeElement('time','',formatDate(n.date)));
      appendContent(body,n);
      row.append(body);
    });
    return row;
  }

  function showMode(mode) {
    activeMode = mode;
    const target = overlay.querySelector('#mkyNoticeList');
    overlay.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    target.replaceChildren();
    target.scrollTop=0;
    if (!ready) {
      target.append(makeElement('p','mky-notice-empty','読み込み中…'));
      return;
    }
    if (!manualLoaded) target.append(makeElement('p','mky-offline','最新情報を取得できません。次回の起動時に再確認します。'));
    if (!manualLoaded && !allNotices.length) return;
    if (mode==='history') {
      const days=new Map();
      for (const n of allNotices) {
        if (!days.has(n.date)) days.set(n.date,[]);
        days.get(n.date).push(n);
      }
      for (const [date,entries] of days) {
        const day=makeElement('details','mky-notice-history-day');
        day.append(makeElement('summary','',formatDate(date)+'　'+entries.length+'件'));
        day.addEventListener('toggle',()=>{
          if (day.open && day.childElementCount===1) for (const n of entries) day.append(entry(n,true));
        });
        target.append(day);
      }
      if (!days.size) target.append(makeElement('p','mky-notice-empty','更新履歴はありません'));
      return;
    }
    const digest = currentDigest ||= noticePage();
    const {normal,shown,remaining}=digest;
    for (const n of digest.urgent) {
      const box=makeElement('div','mky-important');
      box.append(importantCard(n));
      const confirm=makeElement('button','mky-ack','確認しました');
      confirm.type='button';
      confirm.addEventListener('click',()=>{
        markRead([n]);
        digest.urgent=digest.urgent.filter(item=>item.id!==n.id);
        box.remove();
        target.focus({preventScroll:true});
        if (!target.childElementCount) showMode('latest');
      });
      box.append(confirm);
      target.append(box);
    }
    if (!shown.length) {
      if (!digest.urgent.length) target.append(makeElement('p','mky-notice-empty','新着はありません'));
      return;
    }
    target.append(makeElement('h3','mky-digest-title',normal.length ? '前回からの主な変更' : '最近の主な変更'));
    for (const n of shown) target.append(entry(n));
    if (remaining.length) {
      const more=makeElement('details','mky-others');
      more.append(makeElement('summary','','ほかの話題を見る'));
      more.addEventListener('toggle',()=>{
        if (more.open && more.childElementCount===1) for (const n of remaining) more.append(entry(n));
      });
      target.append(more);
    }
    if (normal.length) {
      state.digestIds=normal.map(n=>n.id);
      markRead(normal);
    }
  }
  function markRead(notices) {
    state.dismissedIds = [...new Set([...state.dismissedIds, ...notices.map(n => n.id)])];
    saveState(); updateBadges();
  }
  function openDialog() {
    const el = ensureOverlay();
    lastFocus = document.activeElement?.shadowRoot?.activeElement || document.activeElement;
    currentDigest = null;
    showMode('latest');
    el.hidden = false;
    document.body.classList.add('mky-notice-open');
    window.requestAnimationFrame(() => el.querySelector('.mky-notice-dialog').focus());
  }
  function closeDialog() {
    if (!overlay || overlay.hidden) return;
    overlay.hidden = true;
    document.body.classList.remove('mky-notice-open');
    if (lastFocus?.isConnected) lastFocus.focus({ preventScroll: true });
  }

  function unreadNotices() {
    const dismissed = new Set(state.dismissedIds);
    return latestNotices().filter(item => !dismissed.has(item.id));
  }

  function updateBadges() {
    const fresh = unreadNotices();
    const count = Number(fresh.some(n=>n.type!=='important')) + fresh.filter(n=>n.type==='important').length;
    document.querySelectorAll('[data-mky-notice-badge]').forEach(old => old.remove());
    document.querySelectorAll('.mky-notice-open-btn').forEach(button => {
      button.appendChild(makeCountBadge(count)).setAttribute('data-mky-notice-badge', 'true');
    });
  }

  function openHistory() {
    allNotices = collectNotices();
    openDialog();
  }

  function makeOpenButton(className, iconText, label) {
    const button = makeElement('button', className, '');
    button.type = 'button';
    button.classList.add('mky-notice-open-btn');
    const icon = makeElement('span', '', iconText);
    const text = makeElement('span', '', label);
    button.append(icon, document.createTextNode(' '), text);
    button.addEventListener('click', openHistory);
    return button;
  }

  function installAccessPoints() {
    const desktopGroup = document.querySelector('.nav-common-group');
    if (desktopGroup && !document.getElementById('mkyNoticeDesktopButton')) {
      const button = makeOpenButton('mky-notice-nav-button', '🔔', 'お知らせ');
      button.id = 'mkyNoticeDesktopButton';
      desktopGroup.appendChild(button);
    }

    const settingsView = document.getElementById('settingsView');
    if (settingsView && !document.getElementById('mkyNoticeSettingsCard')) {
      const card = makeElement('div', 'mky-notice-settings-card');
      card.id = 'mkyNoticeSettingsCard';
      const copy = makeElement('strong', 'mky-notice-settings-copy', 'お知らせ');
      const button = makeOpenButton('mky-notice-settings-open', '', '更新履歴・新着');
      button.id = 'mkyNoticeSettingsButton';
      card.append(copy, button);
      const note = settingsView.querySelector('.update2365');
      if (note) note.insertAdjacentElement('afterend', card);
      else settingsView.insertBefore(card, settingsView.children[1] || null);
    }

    const mobileTop = document.querySelector('.mobile-appbar-top');
    if (mobileTop && !document.getElementById('mkyNoticeMobileDirect')) {
      const button = makeOpenButton('mky-notice-mobile-direct', '🔔', '');
      button.id = 'mkyNoticeMobileDirect';
      button.setAttribute('aria-label', 'お知らせ');
      button.title = 'お知らせ';
      mobileTop.insertBefore(button, mobileTop.querySelector('.mobile-save-state'));
    }

    const mobileContent = document.querySelector('.mobile-sheet-content');
    if (mobileContent && !document.getElementById('mkyNoticeMobileButton')) {
      const group = makeElement('section', 'mobile-menu-group');
      group.setAttribute('aria-label', 'お知らせ');
      group.appendChild(makeElement('h3', 'mobile-menu-group-title', 'お知らせ'));
      const grid = makeElement('div', 'mobile-menu-grid');
      const button = makeElement('button', 'mobile-menu-item mky-notice-open-btn', '');
      button.type = 'button';
      button.id = 'mkyNoticeMobileButton';
      button.append(makeElement('span', 'mobile-menu-emoji', '🔔'), makeElement('span', '', 'お知らせ・更新情報'));
      button.addEventListener('click', openHistory);
      grid.appendChild(button);
      group.appendChild(grid);
      mobileContent.appendChild(group);
    }
  }

  async function initialize() {
    installAccessPoints();
    await Promise.all([loadManualNotices(), detectNewSharedSets()]);
    allNotices = collectNotices();
    if (manualLoaded && !state.compactInitialized) {
      const summary = allNotices.find(n => n.id === SUMMARY_ID);
      const read = new Set(state.dismissedIds);
      if (state.pendingFirstVisit || firstVisit || (summary && summary.replaces.length && summary.replaces.every(id => read.has(id)))) read.add(SUMMARY_ID);
      for (const n of allNotices) {
        if (n.historyOnly || n.date < MIGRATION_DATE || ((state.pendingFirstVisit || firstVisit) && n.type !== 'important')) read.add(n.id);
      }
      state.dismissedIds = [...read];
      state.compactInitialized = true;
      state.pendingFirstVisit = false;
      saveState();
    }
    ready = true;
    updateBadges();
    if (overlay && !overlay.hidden) showMode(activeMode);
  }

  function start() {
    installAccessPoints();
    initialize().catch(error => console.warn('お知らせ機能を初期化できませんでした。', error));
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
