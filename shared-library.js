// v120: 共有問題集の並び替え（新しい順・古い順・教科ごと）。
// v91: 静的共有ライブラリ。公開サンプルと投稿問題集を区別し、個人データは送信しない。
let sharedLibrarySets = [];
let sharedLibraryLoaded = false;
let sharedLibraryLoadPromise = null;
let sharedLibrarySelectedSet = "";
let sharedLibrarySelectedSetIds = new Set();

async function loadSharedLibraryData(){
  if(sharedLibraryLoaded) return sharedLibrarySets;
  if(sharedLibraryLoadPromise) return sharedLibraryLoadPromise;
  sharedLibraryLoadPromise=(async()=>{
    const status=document.getElementById("sharedLibraryStatus");
    try{
      const response=await fetch("./shared-sets.json",{cache:"no-store"});
      if(!response.ok) throw new Error(`共有ファイルを読み込めませんでした（HTTP ${response.status}）。`);
      const payload=await response.json();
      if(!payload||payload.format!=="manakuru-shared-library"||Number(payload.version)!==1||!Array.isArray(payload.sets)) throw new Error("共有ファイルの形式が正しくありません。");
      sharedLibrarySets=payload.sets.filter(set=>set&&typeof set.id==="string"&&typeof set.title==="string"&&Array.isArray(set.questions)&&set.questions.length>0&&set.questions.length<=MAX&&set.questions.every(q=>q&&typeof q.question==="string"&&typeof q.answer==="string"&&q.question.trim()&&q.answer.trim()));
      if(!sharedLibrarySets.length) throw new Error("共有データに有効な問題集がありません。shared-sets.json を確認してください。");
      sharedLibraryLoaded=true;
      const subjects=[...new Set(sharedLibrarySets.map(s=>String(s.subject||"その他")))].sort((a,b)=>a.localeCompare(b,"ja"));
      const select=document.getElementById("sharedLibrarySubject");
      if(select){const previous=select.value;select.innerHTML='<option value="all">すべての教科</option>'+subjects.map(s=>`<option value="${escapeHtml(s)}">${escapeHtml(s)}</option>`).join(""); if(subjects.includes(previous))select.value=previous;}
      if(status){status.classList.remove("error");status.textContent=`${sharedLibrarySets.length}種類の問題集を読み込みました。気になる問題集を開いて、内容を確認できます。`;}
      document.getElementById("sharedLibraryControls").hidden=false;
      document.getElementById("sharedLibraryCount").hidden=false;
      const bulkBar=document.getElementById("sharedLibraryBulkBar");
      if(bulkBar)bulkBar.hidden=false;
      renderSharedLibraryCards();
      return sharedLibrarySets;
    }catch(error){
      if(status){status.classList.add("error");status.textContent=`共有ライブラリを読み込めませんでした。インターネット接続を確認して、もう一度開いてください。${String(error?.message||"")}`;}
      document.getElementById("sharedLibraryGrid").innerHTML='<button class="action sub" type="button" id="sharedLibraryRetryBtn">もう一度読み込む</button>';
      document.getElementById("sharedLibraryRetryBtn")?.addEventListener("click",()=>{sharedLibraryLoaded=false;sharedLibraryLoadPromise=null;document.getElementById("sharedLibraryGrid").innerHTML="";renderSharedLibrary();});
      throw error;
    }finally{sharedLibraryLoadPromise=null;}
  })();
  return sharedLibraryLoadPromise;
}

function renderSharedLibrary(){
  if(!sharedLibraryLoaded){loadSharedLibraryData().catch(()=>{});return;}
  renderSharedLibraryCards();
}

function renderSharedLibraryCards(){
  const search=(document.getElementById("sharedLibrarySearch")?.value||"").trim().toLocaleLowerCase("ja");
  const subject=document.getElementById("sharedLibrarySubject")?.value||"all";
  const sortMode=document.getElementById("sharedLibrarySort")?.value||"newest";
  const grid=document.getElementById("sharedLibraryGrid");
  const count=document.getElementById("sharedLibraryCount");
  if(!grid||!count)return;
  const filtered=sharedLibrarySets.filter(set=>{
    if(subject!=="all"&&String(set.subject||"その他")!==subject)return false;
    const haystack=[set.title,set.subject,set.grade,set.topic,set.level,set.description,set.author].join(" ").toLocaleLowerCase("ja");
    return !search||haystack.includes(search);
  });
  // 共有JSONの登録日時が全件にある場合は日時を優先し、ない場合はJSONへの追加順を新旧の基準にします。
  // 現在の共有データには登録日時がないため、後から追加された項目ほど新しいものとして扱います。
  const sourceOrder=new Map(sharedLibrarySets.map((set,index)=>[set.id,index]));
  const getTimestamp=set=>{
    const candidates=[set.publishedAt,set.createdAt,set.submittedAt,set.addedAt,set.date,set.timestamp,set.updatedAt];
    for(const value of candidates){
      if(value===null||value===undefined||value==="")continue;
      if(typeof value==="number"||(typeof value==="string"&&/^\d{10,13}$/.test(value.trim()))){
        const number=Number(value);
        if(Number.isFinite(number)&&number>0)return number<1e12?number*1000:number;
      }
      const parsed=Date.parse(String(value));
      if(Number.isFinite(parsed))return parsed;
    }
    return null;
  };
  const hasCompleteDates=filtered.length>0&&filtered.every(set=>getTimestamp(set)!==null);
  const compareRecency=(a,b,direction="newest")=>{
    if(hasCompleteDates){
      const difference=getTimestamp(a)-getTimestamp(b);
      if(difference!==0)return direction==="oldest"?difference:-difference;
    }
    const difference=(sourceOrder.get(a.id)??0)-(sourceOrder.get(b.id)??0);
    return direction==="oldest"?difference:-difference;
  };
  const sorted=filtered.slice().sort((a,b)=>{
    if(sortMode==="subject"){
      const aSubject=String(a.subject||"その他").trim()||"その他";
      const bSubject=String(b.subject||"その他").trim()||"その他";
      const subjectDifference=aSubject.localeCompare(bSubject,"ja",{numeric:true,sensitivity:"base"});
      if(subjectDifference!==0)return subjectDifference;
      return compareRecency(a,b,"newest");
    }
    return compareRecency(a,b,sortMode==="oldest"?"oldest":"newest");
  });
  count.textContent=`${filtered.length}件の問題集`;
  if(!sorted.length){grid.innerHTML='<div class="shared-library-status">条件に合う問題集がありません。検索語や教科を変更してください。</div>';updateSharedLibraryBulkBar();return;}
  grid.innerHTML=sorted.map(set=>{
    const isSelected=sharedLibrarySelectedSet===set.id;
    const isBulkSelected=sharedLibrarySelectedSetIds.has(set.id);
    const isInitialSample=String(set.reviewStatus||"").includes("初期サンプル");
    const badgeText=isInitialSample?"初期サンプル":"投稿問題集";
    const badgeClass=isInitialSample?"demo":"published";
    const preview=isSelected?`<div class="shared-set-preview" aria-label="問題・解答・ポイントのプレビュー">${set.questions.slice(0,5).map((q,i)=>`<div class="shared-preview-row"><div class="shared-preview-q"><span class="shared-preview-index">${i+1}.</span>${escapeHtml(q.question)}</div><div class="shared-preview-a">答え：${escapeHtml(q.answer)}</div>${q.point?`<div class="shared-preview-point"><strong>核となるポイント</strong><span>${escapeHtml(q.point)}</span></div>`:""}</div>`).join("")}${set.questions.length>5?`<p>ほか${set.questions.length-5}問あります。</p>`:""}<p class="shared-library-count">作成：${escapeHtml(set.author||"不明")} · ${escapeHtml(set.rightsNote||"")}</p></div>`:"";
    return `<article class="shared-set-card" data-shared-set="${escapeHtml(set.id)}"><div class="shared-set-select-row"><label class="shared-set-select"><input type="checkbox" data-shared-select data-set-id="${escapeHtml(set.id)}" ${isBulkSelected?"checked":""}>この問題集を選択</label></div><div class="shared-set-meta"><span class="shared-set-chip">${escapeHtml(set.subject||"その他")}</span><span class="shared-set-chip">${escapeHtml(set.grade||"学年指定なし")}</span><span class="shared-set-chip">${set.questions.length}問</span><span class="shared-set-chip ${badgeClass}">${badgeText}</span></div><h3>${escapeHtml(set.title)}</h3><p>${escapeHtml(set.description||"")}</p><p>単元：${escapeHtml(set.topic||"未分類")} · 難易度：${escapeHtml(set.level||"標準")}</p><div class="shared-set-actions"><button class="action sub" type="button" data-shared-action="preview" data-set-id="${escapeHtml(set.id)}">${isSelected?"プレビューを閉じる":"内容を確認"}</button><button class="action main" type="button" data-shared-action="copy" data-set-id="${escapeHtml(set.id)}">この問題集だけ追加</button></div>${preview}</article>`;
  }).join("");
  updateSharedLibraryBulkBar();
}

function updateSharedLibraryBulkBar(){
  const bar=document.getElementById("sharedLibraryBulkBar");
  if(!bar)return;
  const count=sharedLibrarySelectedSetIds.size;
  const countEl=document.getElementById("sharedLibrarySelectedCount");
  const textEl=document.getElementById("sharedLibrarySelectedText");
  const copyBtn=bar.querySelector('[data-shared-bulk-action="copy"]');
  const clearBtn=bar.querySelector('[data-shared-bulk-action="clear"]');
  const selectVisibleBtn=bar.querySelector('[data-shared-bulk-action="select-visible"]');
  if(countEl)countEl.textContent=String(count);
  if(textEl)textEl.textContent=count===1?"件の問題集を選択中":"件の問題集を選択中";
  if(copyBtn){copyBtn.disabled=count===0;copyBtn.textContent=count?`選択した${count}件をまとめて追加`:"選択した問題集をまとめて追加";}
  if(clearBtn)clearBtn.disabled=count===0;
  if(selectVisibleBtn){
    const grid=document.getElementById("sharedLibraryGrid");
    const visibleCount=grid?[...grid.querySelectorAll(".shared-set-card")].filter(card=>card.style.display!=="none").length:0;
    selectVisibleBtn.disabled=visibleCount===0;
  }
}

function getSharedSetQuestionsAsLines(shared){
  const answerPoints={};
  const validLines=shared.questions.slice(0,MAX).map(q=>{
    const question=String(q.question).replace(/[\r\n\t]+/g," ").trim();
    const answer=String(q.answer).replace(/\r\n|\r|\n/g,"　→　").replace(/\t+/g," ").trim();
    const point=String(q.point||"").trim().slice(0,3000);
    if(question&&answer&&point)answerPoints[`${question}\u0000${answer}`]=point;
    return question&&answer?`${question}\t${answer}`:"";
  }).filter(Boolean);
  return {words:validLines.join("\n"),answerPoints,questionCount:validLines.length};
}

function createDeckFromSharedSet(shared,title){
  const converted=getSharedSetQuestionsAsLines(shared);
  if(!converted.words)return null;
  const now=Date.now();
  return {deck:{id:makeDeckId(),title:safeDeckTitle(title),words:converted.words,direction:"forward",questionCount:"all",testDate:"",spacedReviewEnabled:true,spacedReviewPausedAt:0,hints:{},answerPoints:converted.answerPoints,redParts:{},redSheetPrintEdits:{},folder:"",archived:false,sortOrder:getNewDeckSortOrder(""),createdAt:now,updatedAt:now},questionCount:converted.questionCount};
}

function getUniqueSharedCopyTitle(sharedTitle,reservedTitles){
  const base=safeDeckTitle(`${String(sharedTitle||"無題の問題集").trim()}（共有コピー）`);
  const normalize=value=>String(value||"").normalize("NFKC").trim().toLocaleLowerCase("ja");
  const used=new Set([...deckLibrary.map(deck=>deck.title),...reservedTitles].map(normalize));
  if(!used.has(normalize(base)))return base;
  for(let number=2;number<10000;number++){
    const candidate=`${base}（${number}）`;
    if(!used.has(normalize(candidate)))return candidate;
  }
  return `${base}（${Date.now()}）`;
}

function copySelectedSharedSetsToPersonalLibrary(){
  const selected=[...sharedLibrarySelectedSetIds].map(id=>sharedLibrarySets.find(set=>set.id===id)).filter(Boolean);
  if(!selected.length){alert("先に追加したい問題集を選択してください。");return;}
  const previews=selected.map((set,index)=>`${index+1}. ${set.title}（${set.questions.length}問）`);
  const totalQuestions=selected.reduce((sum,set)=>sum+set.questions.length,0);
  const confirmation=`次の${selected.length}種類の問題集を、自分の問題集にまとめて追加します。\n\n${previews.join("\n")}\n\n合計：${totalQuestions}問\n\n既存の問題集と共有元のデータは変更されません。続けますか？`;
  if(!confirm(confirmation))return;

  const created=[];
  const reservedTitles=[];
  const firstSortOrder=getNewDeckSortOrder("");
  for(const shared of selected){
    const title=getUniqueSharedCopyTitle(shared.title,reservedTitles);
    const built=createDeckFromSharedSet(shared,title);
    if(!built){
      alert(`「${shared.title}」には取り込める問題がありません。処理を中止しました。`);
      return;
    }
    // 手動順では値が小さいほど上に表示されるため、選択順のまま既存セットより前へ並べる。
    built.deck.sortOrder=firstSortOrder-(selected.length-1)+created.length;
    created.push(built.deck);
    reservedTitles.push(title);
  }

  const previousDecks=deckLibrary.slice();
  deckLibrary.push(...created);
  if(!saveDeckLibrary()){
    deckLibrary=previousDecks;
    const rollbackOk=saveDeckLibrary();
    alert(`問題集を保存できませんでした。\n\n追加は取り消しました。${rollbackOk?"保存前の問題集一覧に戻しました。":"保存領域の状態を確認できません。すぐに上書き操作をせず、バックアップを確認してください。"}\n端末の保存容量やブラウザの保存設定を確認してください。`);
    return;
  }

  sharedLibrarySelectedSetIds.clear();
  renderSharedLibraryCards();
  renderLibrary();
  if(typeof renderDataManagement==="function")renderDataManagement();
  switchView("library");
  const addedSummary=created.map(deck=>`・${deck.title}`).join("\n");
  alert(`${created.length}種類の問題集を追加しました。\n\n${addedSummary}\n\n合計${totalQuestions}問を自分の問題集に保存しました。\n現在の学習中の問題集は変更していません。`);
}

function copySharedSetToPersonalLibrary(setId){
  const shared=sharedLibrarySets.find(set=>set.id===setId);
  if(!shared)return;
  if(!Array.isArray(deckLibrary)){alert("問題集一覧を読み込めません。データ管理からバックアップを確認してください。");return;}
  const proposedTitle=safeDeckTitle(shared.title+"（共有コピー）");
  const name=prompt("自分の問題集に追加します。名前を確認してください。",proposedTitle);
  if(name===null)return;
  const title=safeDeckTitle(name);
  if(!title){alert("問題集名を入力してください。");return;}
  const built=createDeckFromSharedSet(shared,title);
  if(!built){alert("取り込める問題がありません。");return;}
  const deck=built.deck;
  deckLibrary.push(deck);
  if(!saveDeckLibrary()){
    deckLibrary=deckLibrary.filter(item=>item.id!==deck.id);
    alert("問題集を保存できませんでした。端末の保存領域を確認してください。共有元は変更されていません。");
    return;
  }
  if(!setActiveDeckId(deck.id)){
    alert("問題集は追加しましたが、現在の問題集として設定できませんでした。問題集一覧から開いてください。");
    renderLibrary();
    return;
  }
  // openDeckが新しい問題数に合わせてタグ配列を初期化する。既存セットのタグ状態を誤って流用しない。
  openDeck(deck,false);
  renderLibrary();
  if(typeof renderDataManagement==="function")renderDataManagement();
  switchView("roulette");
  alert(`「${deck.title}」を自分の問題集にコピーしました。\n\n共有ライブラリの元データは変更されません。`);
}

document.getElementById("sharedLibrarySearch")?.addEventListener("input",renderSharedLibraryCards);
document.getElementById("sharedLibrarySubject")?.addEventListener("change",renderSharedLibraryCards);
document.getElementById("sharedLibrarySort")?.addEventListener("change",renderSharedLibraryCards);
document.getElementById("sharedLibraryGrid")?.addEventListener("change",event=>{
  const checkbox=event.target.closest("input[data-shared-select]");
  if(!checkbox)return;
  const id=checkbox.dataset.setId;
  if(checkbox.checked)sharedLibrarySelectedSetIds.add(id);
  else sharedLibrarySelectedSetIds.delete(id);
  updateSharedLibraryBulkBar();
});
document.getElementById("sharedLibraryGrid")?.addEventListener("click",event=>{
  const button=event.target.closest("button[data-shared-action]");
  if(!button)return;
  const id=button.dataset.setId;
  if(button.dataset.sharedAction==="preview"){
    sharedLibrarySelectedSet=sharedLibrarySelectedSet===id?"":id;
    renderSharedLibraryCards();
  }else if(button.dataset.sharedAction==="copy")copySharedSetToPersonalLibrary(id);
});
document.getElementById("sharedLibraryBulkBar")?.addEventListener("click",event=>{
  const button=event.target.closest("button[data-shared-bulk-action]");
  if(!button||button.disabled)return;
  const action=button.dataset.sharedBulkAction;
  if(action==="clear"){
    sharedLibrarySelectedSetIds.clear();
    renderSharedLibraryCards();
  }else if(action==="select-visible"){
    const grid=document.getElementById("sharedLibraryGrid");
    [...(grid?.querySelectorAll(".shared-set-card")||[])].forEach(card=>{
      if(card.style.display!=="none")sharedLibrarySelectedSetIds.add(card.dataset.sharedSet);
    });
    renderSharedLibraryCards();
  }else if(action==="copy")copySelectedSharedSetsToPersonalLibrary();
});

