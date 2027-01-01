
/* v102: みんなの問題集の対象学年・単元・難易度・掲載区分フィルター。
   既存の共有ライブラリの読み込み・プレビュー・取り込み処理は変更せず、表示だけを絞り込みます。 */
(function initSharedLibraryV102Filters(){
  const grid = document.getElementById('sharedLibraryGrid');
  const count = document.getElementById('sharedLibraryAdvancedCount');
  const controls = {
    grade: document.getElementById('sharedLibraryGrade'),
    topic: document.getElementById('sharedLibraryTopic'),
    level: document.getElementById('sharedLibraryLevel'),
    reviewStatus: document.getElementById('sharedLibraryReview')
  };
  if (!grid || !count || Object.values(controls).some(el => !el)) return;

  const normalize = value => String(value ?? '').normalize('NFKC').trim().toLocaleLowerCase('ja');
  const setByTitle = new Map();
  let scheduled = false;
  let metadataReady = false;

  function uniqueValues(key) {
    const values = [...new Set([...setByTitle.values()].map(set => String(set[key] ?? '').trim()).filter(Boolean))];
    return values.sort((a,b) => a.localeCompare(b, 'ja', {numeric:true, sensitivity:'base'}));
  }
  function fillSelect(select, firstLabel, values) {
    const prior = select.value || 'all';
    while (select.options.length > 1) select.remove(1);
    for (const value of values) {
      const option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    }
    select.value = values.includes(prior) ? prior : 'all';
    select.options[0].textContent = firstLabel;
  }
  function selectedFilters() {
    return Object.fromEntries(Object.entries(controls).map(([key, el]) => [key, el.value || 'all']));
  }
  function fieldForCard(card, key, set) {
    if (set && set[key] != null) return String(set[key]);
    // JSONを取得できない環境でも、カードに表示されたラベルを使って可能な範囲で絞り込みます。
    return card.querySelector('.shared-set-meta')?.textContent || card.textContent || '';
  }
  function applyFilters() {
    scheduled = false;
    const cards = [...grid.querySelectorAll('.shared-set-card')];
    const filters = selectedFilters();
    const active = Object.values(filters).some(value => value !== 'all');
    let shown = 0;
    for (const card of cards) {
      const title = card.querySelector('h3')?.textContent?.trim() || '';
      const set = setByTitle.get(normalize(title));
      let visible = true;
      for (const [key, selected] of Object.entries(filters)) {
        if (selected === 'all') continue;
        const value = normalize(fieldForCard(card, key, set));
        if (set && set[key] != null) {
          visible = normalize(set[key]) === normalize(selected);
        } else {
          visible = value.includes(normalize(selected));
        }
        if (!visible) break;
      }
      card.style.display = visible ? '' : 'none';
      if (visible) shown++;
    }
    const extra=Object.values(filters).filter(v=>v!=='all').length+Number(document.getElementById('sharedLibraryFavoritesFilter').value!=='all');
    document.getElementById('filtersActive256').textContent=extra?' ・ '+extra+'条件':'';
    document.getElementById('sharedLibraryCount').hidden=active && !!cards.length;
    if (typeof updateSharedLibraryBulkBar==='function') updateSharedLibraryBulkBar();
    if (active && cards.length) {
      count.textContent = `${shown}件の問題集`;
      count.hidden = false;
    } else {
      count.textContent = '';
      count.hidden = true;
    }
  }
  function scheduleApply() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(applyFilters);
  }

  for (const select of Object.values(controls)) select.addEventListener('change', scheduleApply);
  document.getElementById('sharedLibraryFavoritesFilter').addEventListener('change', scheduleApply);
  const observer = new MutationObserver(scheduleApply);
  observer.observe(grid, {childList:true, subtree:true});

  // 同じ公開JSONを読み、利用可能な値だけを選択肢に出します。取得失敗時も既存機能を止めません。
  fetch('./shared-sets.json').then(response => {
    if (!response.ok) throw new Error('共有問題集データを取得できません');
    return response.json();
  }).then(data => {
    const sets = Array.isArray(data?.sets) ? data.sets : [];
    for (const set of sets) {
      if (!set || !set.title) continue;
      setByTitle.set(normalize(set.title), set);
    }
    fillSelect(controls.grade, 'すべての学年', uniqueValues('grade'));
    fillSelect(controls.topic, 'すべての単元', uniqueValues('topic'));
    fillSelect(controls.level, 'すべての難易度', uniqueValues('level'));
    fillSelect(controls.reviewStatus, 'すべての掲載区分', uniqueValues('reviewStatus'));
    metadataReady = true;
    scheduleApply();
  }).catch(() => {
    // オフラインなどでデータを取得できない場合は、既存の検索・教科フィルターをそのまま利用できます。
    count.textContent = '';
    count.hidden = true;
  });

  // 初回描画・ライブラリの非同期描画のどちらにも対応します。
  scheduleApply();
})();
