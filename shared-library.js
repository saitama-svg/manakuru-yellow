// v120: 共有問題集の並び替え（新しい順・古い順・教科ごと）。
// v91: 静的共有ライブラリ。公開サンプルと投稿問題集を区別し、個人データは送信しない。
let sharedLibrarySets = [];
let sharedLibraryLoaded = false;
let sharedLibraryLoadPromise = null;
let sharedLibrarySelectedSet = "";
let sharedLibrarySelectedSetIds = new Set();
let sharedLibraryEngagement = new Map();
let sharedLibraryCreatorProfiles = new Map();
let sharedLibraryUserId = null;
let sharedLibraryEngagementPromise = null;
let sharedLibraryActiveReportSetId = "";

function getSharedLibrarySupabaseClient(){
  try{return window.ManakuruAccountBridge?.getSupabaseClient?.()||null;}catch(error){console.warn("Shared library Supabase bridge unavailable:",error);return null;}
}

async function refreshSharedLibraryEngagement(force=false){
  if(sharedLibraryEngagementPromise){
    if(!force)return sharedLibraryEngagementPromise;
    try{await sharedLibraryEngagementPromise;}catch(_){}
  }
  const client=getSharedLibrarySupabaseClient();
  if(!client||!sharedLibrarySets.length)return sharedLibraryEngagement;
  sharedLibraryEngagementPromise=(async()=>{
    try{
      const {data:sessionData,error:sessionError}=await client.auth.getSession();
      if(sessionError)throw sessionError;
      sharedLibraryUserId=sessionData?.session?.user?.id||null;
      const ids=sharedLibrarySets.map(set=>set.id).filter(Boolean);
      const {data,error}=await client.rpc("manakuru_get_shared_set_engagement",{p_set_ids:ids});
      if(error)throw error;
      sharedLibraryEngagement=new Map((Array.isArray(data)?data:[]).map(row=>[String(row.set_id),{likeCount:Number(row.like_count)||0,userCount:Number(row.user_count)||0,isLiked:row.is_liked===true,isFavorite:row.is_favorite===true}]));
      try{
        const {data:creatorData,error:creatorError}=await client.rpc("manakuru_get_shared_set_creators",{p_set_ids:ids});
        if(creatorError)throw creatorError;
        sharedLibraryCreatorProfiles=new Map((Array.isArray(creatorData)?creatorData:[]).map(row=>[String(row.set_id),{publicId:String(row.public_id),displayName:String(row.display_name||"クリエイター")}]));
      }catch(creatorError){
        console.warn("Shared set creator attribution could not be loaded:",creatorError);
        sharedLibraryCreatorProfiles=new Map();
      }
      const status=document.getElementById("sharedLibraryEngagementStatus");
      if(status)status.textContent=sharedLibraryUserId?"いいね・お気に入り・利用者数を表示しています。":"いいね数・利用者数を表示しています。いいねやお気に入りにはログインが必要です。";
      renderSharedLibraryCards();
      return sharedLibraryEngagement;
    }catch(error){
      console.warn("Shared library engagement could not be loaded:",error);
      const status=document.getElementById("sharedLibraryEngagementStatus");
      if(status)status.textContent="評価情報を読み込めませんでした。SupabaseのSTEP 5-B SQL設定を確認してください。問題集の閲覧・追加は引き続き利用できます。";
      return sharedLibraryEngagement;
    }finally{sharedLibraryEngagementPromise=null;}
  })();
  return sharedLibraryEngagementPromise;
}

function openSharedLibraryLogin(){
  alert("いいね・お気に入り・報告にはマナクルへのログインが必要です。ログイン後にもう一度お試しください。");
  document.getElementById("accountOpenBtn")?.click();
}

async function requireSharedLibraryUser(){
  const client=getSharedLibrarySupabaseClient();
  if(!client){openSharedLibraryLogin();return null;}
  const {data,error}=await client.auth.getSession();
  if(error||!data?.session?.user?.id){openSharedLibraryLogin();return null;}
  sharedLibraryUserId=data.session.user.id;
  return {client,userId:sharedLibraryUserId};
}

async function recordSharedSetUsage(setIds){
  const ids=[...new Set((Array.isArray(setIds)?setIds:[setIds]).filter(Boolean))];
  if(!ids.length)return;
  try{
    const client=getSharedLibrarySupabaseClient();
    if(!client)return;
    const {data:sessionData,error:sessionError}=await client.auth.getSession();
    if(sessionError||!sessionData?.session)return;
    await Promise.all(ids.map(async setId=>{
      const {error}=await client.rpc("manakuru_record_shared_set_use",{p_set_id:setId});
      if(error)throw error;
    }));
    await refreshSharedLibraryEngagement(true);
  }catch(error){console.warn("Shared set usage could not be recorded:",error);}
}

async function handleSharedLibraryEngagementAction(button){
  const action=button.dataset.sharedEngagementAction;
  const setId=button.dataset.setId;
  if(!setId)return;
  if(action==="report"){
    const auth=await requireSharedLibraryUser();
    if(!auth)return;
    openSharedSetReport(setId);
    return;
  }
  const auth=await requireSharedLibraryUser();
  if(!auth)return;
  const current=sharedLibraryEngagement.get(setId)||{};
  const isLike=action==="like";
  const rpcName=isLike?"manakuru_set_shared_set_like":"manakuru_set_shared_set_favorite";
  const nextValue=!(isLike?current.isLiked:current.isFavorite);
  button.disabled=true;
  try{
    const {error}=await auth.client.rpc(rpcName,{p_set_id:setId,p_enabled:nextValue});
    if(error)throw error;
    await refreshSharedLibraryEngagement(true);
  }catch(error){
    console.error("Shared library action failed:",error);
    alert("保存できませんでした。通信状態とSupabaseの設定を確認してください。");
  }finally{button.disabled=false;}
}

function openSharedSetReport(setId){
  const set=sharedLibrarySets.find(item=>item.id===setId);
  if(!set)return;
  sharedLibraryActiveReportSetId=setId;
  const modal=document.getElementById("sharedSetReportModal");
  const target=document.getElementById("sharedSetReportTarget");
  const details=document.getElementById("sharedSetReportDetails");
  const status=document.getElementById("sharedSetReportStatus");
  if(target)target.textContent=`対象：${set.title}`;
  if(details)details.value="";
  if(status)status.textContent="";
  if(modal)modal.hidden=false;
  window.setTimeout(()=>details?.focus(),0);
}

function closeSharedSetReport(){
  const modal=document.getElementById("sharedSetReportModal");
  if(modal)modal.hidden=true;
  sharedLibraryActiveReportSetId="";
}

async function submitSharedSetReport(){
  const auth=await requireSharedLibraryUser();
  if(!auth)return;
  const category=document.getElementById("sharedSetReportCategory")?.value||"other";
  const details=String(document.getElementById("sharedSetReportDetails")?.value||"").trim();
  const status=document.getElementById("sharedSetReportStatus");
  const button=document.getElementById("sharedSetReportSubmit");
  if(details.length<10||details.length>1000){if(status)status.textContent="報告内容は10〜1000文字で入力してください。";return;}
  if(!sharedLibraryActiveReportSetId)return;
  if(button)button.disabled=true;
  if(status)status.textContent="送信しています…";
  try{
    const {error}=await auth.client.rpc("manakuru_submit_shared_set_report",{p_set_id:sharedLibraryActiveReportSetId,p_category:category,p_details:details});
    if(error)throw error;
    if(status)status.textContent="報告を受け付けました。運営者が内容を確認します。";
    window.setTimeout(closeSharedSetReport,1200);
  }catch(error){
    console.error("Shared set report failed:",error);
    if(status)status.textContent=String(error?.message||"").includes("report limit")?"報告回数の上限に達しました。時間をおいてください。":"送信できませんでした。通信状態を確認してください。";
  }finally{if(button)button.disabled=false;}
}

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
      if(status){status.classList.remove("error");status.textContent="";status.hidden=true;}
      document.getElementById("sharedLibraryControls").hidden=false;
      document.getElementById("sharedLibraryCount").hidden=false;
      const bulkBar=document.getElementById("sharedLibraryBulkBar");
      if(bulkBar)bulkBar.hidden=false;
      renderSharedLibraryCards();
      refreshSharedLibraryEngagement().catch(()=>{});
      return sharedLibrarySets;
    }catch(error){
      if(status){status.hidden=false;status.classList.add("error");status.textContent=`共有ライブラリを読み込めませんでした。インターネット接続を確認して、もう一度開いてください。${String(error?.message||"")}`;}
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
  const favoritesFilter=document.getElementById("sharedLibraryFavoritesFilter")?.value||"all";
  const grid=document.getElementById("sharedLibraryGrid");
  const count=document.getElementById("sharedLibraryCount");
  if(!grid||!count)return;
  const filtered=sharedLibrarySets.filter(set=>{
    if(subject!=="all"&&String(set.subject||"その他")!==subject)return false;
    if(favoritesFilter==="favorites"&&sharedLibraryEngagement.get(set.id)?.isFavorite!==true)return false;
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
    if(sortMode==="likes"||sortMode==="users"){
      const aStats=sharedLibraryEngagement.get(a.id)||{};
      const bStats=sharedLibraryEngagement.get(b.id)||{};
      const key=sortMode==="likes"?"likeCount":"userCount";
      const difference=(Number(bStats[key])||0)-(Number(aStats[key])||0);
      if(difference!==0)return difference;
      return compareRecency(a,b,"newest");
    }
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
  if(!sorted.length){
    const message=favoritesFilter==="favorites"&&!sharedLibraryUserId?"お気に入りを使うにはログインしてください。":"条件に合う問題集がありません。検索語や教科・お気に入りの条件を変更してください。";
    grid.innerHTML=`<div class="shared-library-status">${escapeHtml(message)}</div>`;updateSharedLibraryBulkBar();return;
  }
  const expanded = new Set([...grid.querySelectorAll(".setInfo256[open]")].map(el=>el.closest("article").dataset.sharedSet));
  grid.innerHTML=sorted.map(set=>{
    const isSelected=sharedLibrarySelectedSet===set.id;
    const isBulkSelected=sharedLibrarySelectedSetIds.has(set.id);
    const isInitialSample=String(set.reviewStatus||"").includes("初期サンプル");
    const badgeText=isInitialSample?"初期サンプル":"投稿問題集";
    const badgeClass=isInitialSample?"demo":"published";
    const preview=isSelected?`<div class="shared-set-preview" aria-label="問題・解答・ポイントのプレビュー">${set.questions.slice(0,5).map((q,i)=>`<div class="shared-preview-row"><div class="shared-preview-q"><span class="shared-preview-index">${i+1}.</span>${escapeHtml(q.question)}</div><div class="shared-preview-a">答え：${escapeHtml(q.answer)}</div>${q.point?`<div class="shared-preview-point"><strong>核となるポイント</strong><span>${escapeHtml(q.point)}</span></div>`:""}</div>`).join("")}${set.questions.length>5?`<p>ほか${set.questions.length-5}問あります。</p>`:""}<p class="shared-library-count">作成：${escapeHtml(set.author||"不明")} · ${escapeHtml(set.rightsNote||"")}</p></div>`:"";
    const stats=sharedLibraryEngagement.get(set.id)||{likeCount:0,userCount:0,isLiked:false,isFavorite:false};
    const actionHint=sharedLibraryUserId?"":"ログインが必要";
    const creator=sharedLibraryCreatorProfiles.get(set.id);
    const creatorMarkup=creator
      ? `<button class="shared-set-creator-link" type="button" data-shared-creator-public-id="${escapeHtml(creator.publicId)}">作者：${escapeHtml(creator.displayName)} ・プロフィールを見る</button>`
      : `<p class="shared-set-author">作成：${escapeHtml(set.author||"不明")}</p>`;
    const engagement=`<div class="shared-set-engagement"><div class="shared-set-engagement-metrics"><span>♥ <strong>${stats.likeCount}</strong> いいね</span><span>👤 <strong>${stats.userCount}</strong> 利用者</span></div><div class="shared-set-engagement-actions"><button class="shared-set-engagement-button" type="button" data-shared-engagement-action="like" data-set-id="${escapeHtml(set.id)}" aria-pressed="${stats.isLiked?"true":"false"}" title="${actionHint}">${stats.isLiked?"♥ いいね済み":"♡ いいね"}</button><button class="shared-set-engagement-button" type="button" data-shared-engagement-action="favorite" data-set-id="${escapeHtml(set.id)}" aria-pressed="${stats.isFavorite?"true":"false"}" title="${actionHint}">${stats.isFavorite?"★ 保存済み":"☆ お気に入り"}</button><button class="shared-set-engagement-button" type="button" data-shared-engagement-action="report" data-set-id="${escapeHtml(set.id)}" title="${actionHint}">⚑ 問題を報告</button></div></div>`;
    return `<article class="shared-set-card" data-shared-set="${escapeHtml(set.id)}"><div class="shared-set-select-row"><label class="shared-set-select"><input type="checkbox" data-shared-select data-set-id="${escapeHtml(set.id)}" ${isBulkSelected?"checked":""}>まとめて選択</label></div><div class="shared-set-meta"><span class="shared-set-chip">${escapeHtml(set.subject||"その他")}</span><span class="shared-set-chip">${escapeHtml(set.grade||"学年指定なし")}</span><span class="shared-set-chip">${set.questions.length}問</span><span class="shared-set-chip ${badgeClass}">${badgeText}</span></div><h3>${escapeHtml(set.title)}</h3>${creatorMarkup}<details class="setInfo256" ${expanded.has(set.id)?"open":""}><summary>説明・評価・報告</summary><p>${escapeHtml(set.description||"")}</p><p>単元：${escapeHtml(set.topic||"未分類")} · 難易度：${escapeHtml(set.level||"標準")}</p>${engagement}</details><div class="shared-set-actions"><button class="action sub" type="button" data-shared-action="preview" data-set-id="${escapeHtml(set.id)}">${isSelected?"閉じる":"内容を確認"}</button><button class="action main" type="button" data-shared-action="copy" data-set-id="${escapeHtml(set.id)}">１冊追加</button></div>${preview}</article>`;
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
  if(textEl)textEl.textContent="件選択中";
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

  void recordSharedSetUsage(selected.map(set=>set.id));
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
  void recordSharedSetUsage([setId]);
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
document.getElementById("sharedLibraryFavoritesFilter")?.addEventListener("change",renderSharedLibraryCards);
window.addEventListener("manakuru-auth-state-changed",()=>{refreshSharedLibraryEngagement(true).catch(()=>{});});
document.getElementById("sharedSetReportSubmit")?.addEventListener("click",submitSharedSetReport);
document.querySelectorAll("[data-shared-report-close]").forEach(button=>button.addEventListener("click",closeSharedSetReport));
document.addEventListener("keydown",event=>{if(event.key==="Escape"&&!document.getElementById("sharedSetReportModal")?.hidden)closeSharedSetReport();});
document.getElementById("sharedLibraryGrid")?.addEventListener("change",event=>{
  const checkbox=event.target.closest("input[data-shared-select]");
  if(!checkbox)return;
  const id=checkbox.dataset.setId;
  if(checkbox.checked)sharedLibrarySelectedSetIds.add(id);
  else sharedLibrarySelectedSetIds.delete(id);
  updateSharedLibraryBulkBar();
});
document.getElementById("sharedLibraryGrid")?.addEventListener("click",event=>{
  const creatorButton=event.target.closest("button[data-shared-creator-public-id]");
  if(creatorButton){window.ManakuruCreatorCommunity?.openProfile?.(creatorButton.dataset.sharedCreatorPublicId);return;}
  const engagementButton=event.target.closest("button[data-shared-engagement-action]");
  if(engagementButton){handleSharedLibraryEngagementAction(engagementButton);return;}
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


// STEP 5-C: a small, read-only bridge lets creator pages open an approved set preview
// without reaching into this file's internal variables from another script.
window.ManakuruSharedLibraryBridge = Object.freeze({
  ensureLoaded() {
    return loadSharedLibraryData();
  },
  getSets() {
    return sharedLibrarySets.slice();
  },
  async openSetPreview(setId) {
    await loadSharedLibraryData();
    const exists = sharedLibrarySets.some((set) => set.id === String(setId));
    if (!exists) return false;
    sharedLibrarySelectedSet = String(setId);
    const search = document.getElementById("sharedLibrarySearch");
    const favorites = document.getElementById("sharedLibraryFavoritesFilter");
    const subject = document.getElementById("sharedLibrarySubject");
    if (search) search.value = "";
    if (favorites) favorites.value = "all";
    if (subject) subject.value = "all";
    ["sharedLibraryGrade", "sharedLibraryTopic", "sharedLibraryLevel", "sharedLibraryReview"].forEach((id) => {
      const select = document.getElementById(id);
      if (select) select.value = "all";
    });
    renderSharedLibraryCards();
    return true;
  }
});
