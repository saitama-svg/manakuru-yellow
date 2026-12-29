(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const root = () => $("battleView");
  if (!root()) return;

  const state = {
    client:null, roomId:null, roomCode:null, channel:null, pollTimer:null, tickTimer:null,
    snapshot:null, busy:false, refreshing:false, answered:false, lastRenderedKey:"",
    rankByQuestionIndex:new Map()
  };
  const ROOM_STORAGE_KEY = "manakuru-yellow-battle-room";
  const BATTLE_HISTORY_SUFFIX = ":battleHistory:v1";
  const BATTLE_REVIEW_DECK_ID_PREFIX = "manakuru-battle-review-v2-";
  const BATTLE_HISTORY_LIMIT = 40;
  const BATTLE_REVIEW_DECK_LIMIT = 500;
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const status = (message, kind="info") => {
    let el=$("battleStatus");
    if(!el && root()) {
      el=$("battleActionStatus");
      if(!el) {
        el=document.createElement("p");
        el.id="battleActionStatus";
        el.className="battle-status";
        el.setAttribute("role","status");
        el.setAttribute("aria-live","polite");
        root().appendChild(el);
      }
    }
    if(!el)return;
    el.textContent=message;
    el.dataset.kind=kind;
  };
  function playerNickname(user){
    // The canonical display name is profiles.nickname. Auth metadata is only a fallback.
    return String(user?.user_metadata?.nickname || "プレイヤー").normalize("NFC").trim().slice(0,24) || "プレイヤー";
  }
  function battleHistoryKey(){
    try { return `${STORAGE_PREFIX}${BATTLE_HISTORY_SUFFIX}`; }
    catch (_) { return `manakuru-yellow:${BATTLE_HISTORY_SUFFIX}`; }
  }
  function loadBattleHistory(userId=""){
    try{
      const raw=localStorage.getItem(battleHistoryKey());
      const parsed=raw?JSON.parse(raw):[];
      if(!Array.isArray(parsed))return [];
      return parsed.filter(item=>item&&typeof item==="object"&&(!userId||item.userId===userId)).slice(0,BATTLE_HISTORY_LIMIT);
    }catch(error){
      console.warn("Battle history could not be read:",error);
      return [];
    }
  }
  function saveBattleHistory(data){
    try{
      if(!data?.room?.roomId||!data.userId)return false;
      const current=loadBattleHistory();
      if(current.some(item=>item.roomId===data.room.roomId&&item.userId===data.userId))return true;
      const results=orderedPlayers(data.results||data.players||[]);
      const meIndex=results.findIndex(player=>player.user_id===data.userId);
      const mistakes=Array.isArray(data.myMistakes)?data.myMistakes:[];
      const summary=Array.isArray(data.mySummary)?data.mySummary:[];
      const record={
        roomId:String(data.room.roomId), userId:String(data.userId), finishedAt:Date.now(),
        subject:String(data.room.subject||"mixed"), difficulty:String(data.room.difficulty||"all"),
        questionCount:Number(data.room.questionCount||summary.length||0),
        timeLimitSeconds:Number(data.room.timeLimitSeconds||20),
        myRank:meIndex>=0?meIndex+1:null,
        playerCount:results.length,
        myScore:Number(results[meIndex]?.score||0),
        myCorrectCount:summary.filter(answer=>answer?.is_correct===true||answer?.isCorrect===true).length,
        myMistakes:mistakes.map(item=>({
          questionIndex:Number(item.questionIndex)||0, subject:String(item.subject||""),
          sectionTitle:String(item.sectionTitle||""), category:String(item.category||""),
          difficulty:String(item.difficulty||""), questionText:String(item.questionText||""),
          status:item.status==="unanswered"?"unanswered":"incorrect",
          selectedText:String(item.selectedText||""), correctText:String(item.correctText||""),
          explanation:String(item.explanation||"")
        })),
        players:results.map(player=>({
          nickname:String(player.nickname||"プレイヤー").slice(0,24),
          score:Number(player.score||0), correctCount:Number(player.correct_count||0)
        }))
      };
      const own=[record,...current.filter(item=>item.userId===data.userId)].slice(0,BATTLE_HISTORY_LIMIT);
      const others=current.filter(item=>item.userId!==data.userId);
      // Keep a bounded history for several accounts on a shared device.
      const next=[...own,...others].slice(0,BATTLE_HISTORY_LIMIT*5);
      localStorage.setItem(battleHistoryKey(),JSON.stringify(next));
      return true;
    }catch(error){
      console.warn("Battle history could not be saved:",error);
      return false;
    }
  }
  function sanitizeReviewLine(value){
    return String(value??"").replace(/[\t\r\n]+/g," ").replace(/\s{2,}/g," ").trim().slice(0,2000);
  }
  function getBattleReviewDeckId(userId){
    const safeUserId=String(userId||"").replace(/[^a-zA-Z0-9_-]/g,"");
    if(!safeUserId)throw new Error("アカウントを確認できません。もう一度ログインしてください。");
    return `${BATTLE_REVIEW_DECK_ID_PREFIX}${safeUserId}`;
  }
  function addMistakesToReviewDeck(mistakes,userId){
    if(typeof deckLibrary==="undefined"||typeof saveDeckLibrary!=="function"){
      throw new Error("今日の復習と連携する機能を読み込めませんでした。マナクルを再読み込みしてください。");
    }
    const valid=(Array.isArray(mistakes)?mistakes:[]).map(item=>({
      question:sanitizeReviewLine(item?.questionText),
      answer:sanitizeReviewLine(item?.correctText),
      explanation:String(item?.explanation||"").trim().slice(0,3000),
      subject:String(item?.subject||""),
      section:String(item?.sectionTitle||item?.category||"")
    })).filter(item=>item.question&&item.answer);
    if(!valid.length)throw new Error("復習に追加できる問題がありません。");

    const deckId=getBattleReviewDeckId(userId);
    const originalDecks=deckLibrary.slice();
    const existing=deckLibrary.find(deck=>deck.id===deckId)||null;
    const now=Date.now();
    const deck=existing||{
      id:deckId, title:"オンライン対戦の復習", words:"", direction:"forward",
      questionCount:"all", testDate:"", spacedReviewEnabled:true, spacedReviewPausedAt:0,
      hints:{}, answerPoints:{}, redParts:{}, redSheetPrintEdits:{}, folder:"",
      archived:false, sortOrder:typeof getNewDeckSortOrder==="function"?getNewDeckSortOrder(""):-now,
      createdAt:now, updatedAt:now
    };
    const existingPairs=String(deck.words||"").split(/\r?\n/).filter(line=>line.trim()).map(line=>{
      const tab=line.indexOf("\t");return tab<0?[line.trim(),""]:[line.slice(0,tab).trim(),line.slice(tab+1).trim()];
    }).filter(pair=>pair[0]&&pair[1]);
    const seen=new Set(existingPairs.map(pair=>`${pair[0]}\u0000${pair[1]}`));
    const answerPoints={...(deck.answerPoints||{})};
    const spacedItems={};
    let added=0,refreshed=0;
    for(const item of valid){
      const key=`${item.question}\u0000${item.answer}`;
      if(!seen.has(key)){
        if(existingPairs.length>=BATTLE_REVIEW_DECK_LIMIT)continue;
        existingPairs.push([item.question,item.answer]);seen.add(key);added++;
      }else refreshed++;
      if(item.explanation)answerPoints[key]=item.explanation;
      spacedItems[key]={stage:0,nextReviewAt:now,lastReviewedAt:now,lastResult:false};
    }
    if(!added&&!refreshed)throw new Error("今日の復習に追加できる新しい問題がありません。");
    deck.words=existingPairs.map(pair=>`${pair[0]}\t${pair[1]}`).join("\n");
    deck.answerPoints=answerPoints;deck.updatedAt=now;
    if(!existing){deckLibrary.push(deck);}

    const spacedKey=`${SPACED_KEY_PREFIX}${deck.id}`;
    let previousSpaced=null;
    try{previousSpaced=localStorage.getItem(spacedKey);}catch(_e){}
    try{
      if(!saveDeckLibrary())throw new Error("問題集の保存に失敗しました。端末の保存容量を確認してください。");
      const previousItems={};
      try{
        const parsed=previousSpaced?JSON.parse(previousSpaced):null;
        if(parsed?.items&&typeof parsed.items==="object")Object.assign(previousItems,parsed.items);
      }catch(_e){}
      Object.assign(previousItems,spacedItems);
      localStorage.setItem(spacedKey,JSON.stringify({version:1,items:previousItems,savedAt:now}));
      if(typeof renderLibrary==="function")renderLibrary();
      return {deck,added,refreshed,total:existingPairs.length};
    }catch(error){
      deckLibrary.splice(0,deckLibrary.length,...originalDecks);
      try{localStorage.setItem(`${STORAGE_PREFIX}:decks`,JSON.stringify(originalDecks));if(previousSpaced===null)localStorage.removeItem(spacedKey);else localStorage.setItem(spacedKey,previousSpaced);}catch(_rollbackError){console.error("Battle review rollback failed:",_rollbackError);}
      throw error;
    }
  }
  function openBattleReviewDeck(userId){
    const deckId=getBattleReviewDeckId(userId);
    const deck=deckLibrary.find(item=>item.id===deckId);
    if(!deck)throw new Error("オンライン対戦の復習問題集が見つかりません。");
    if(typeof openDeck!=="function"||typeof switchView!=="function")throw new Error("「今日の復習」を開けませんでした。再読み込みしてください。");
    openDeck(deck,false);
    const due=typeof getSpacedDueIndices==="function"?getSpacedDueIndices():[];
    if(due.length&&typeof beginRound==="function"){
      switchView("roulette");
      beginRound(due,"spacedReview");
    }else{
      renderSpacedReviewPage?.();
      switchView("spaced");
    }
  }
  function resultRenderKey(data){
    const room=data?.room||{};
    const players=(data?.players||[]).map(p=>[p.user_id,p.nickname,p.score,p.correct_count,p.is_ready,p.is_active]);
    const q=data?.question||{};
    const my=data?.myAnswer||null;
    const results=data?.results||[];
    return JSON.stringify({status:room.status,index:room.currentQuestionIndex,players,q:[q.questionId,q.reveal,q.answeredCount,q.activeCount],my,results,roomId:room.roomId});
  }
  function orderedPlayers(players){
    return [...(players||[])].sort((a,b)=>
      Number(b.score||0)-Number(a.score||0) ||
      Number(b.correct_count||0)-Number(a.correct_count||0) ||
      new Date(a.joined_at||0)-new Date(b.joined_at||0)
    );
  }
  function questionLeaderboardMarkup(data){
    const ranked=orderedPlayers(data.players);
    const mineIndex=ranked.findIndex(p=>p.user_id===data.userId);
    const mine=mineIndex>=0?ranked[mineIndex]:null;
    const top=ranked.slice(0,5);
    const mineOutside=mine && mineIndex>=5;
    const myAnswer=data.myAnswer;
    const earned=Number(myAnswer?.points||0);
    const resultLabel=myAnswer ? (myAnswer.isCorrect?`正解 +${earned.toLocaleString("ja-JP")}点`:`不正解 +0点`) : "未回答・時間切れ +0点";
    const questionIndex=Number(data.room.currentQuestionIndex||0);
    const previousRank=state.rankByQuestionIndex.get(questionIndex-1);
    if(!state.rankByQuestionIndex.has(questionIndex))state.rankByQuestionIndex.set(questionIndex,mine?mineIndex+1:null);
    let movement="";
    if(mine&&Number.isFinite(previousRank)&&previousRank>0){
      const delta=previousRank-(mineIndex+1);
      movement=delta>0?`<span class="battle-rank-movement is-up">↑ ${delta} UP</span>`:delta<0?`<span class="battle-rank-movement is-down">↓ ${Math.abs(delta)} DOWN</span>`:`<span class="battle-rank-movement is-same">順位キープ</span>`;
    }
    const row=(p,index)=>`<li class="battle-mini-rank-row ${p.user_id===data.userId?'is-me':''}"><span class="battle-mini-rank-number">${index+1}</span><strong>${esc(p.nickname||"プレイヤー")}${p.user_id===data.userId?'<small>あなた</small>':''}</strong><span>${Number(p.correct_count||0)}問正解</span><b>${Number(p.score||0).toLocaleString("ja-JP")}点</b></li>`;
    return `<section class="battle-card battle-question-rank-card battle-animate-in"><div class="battle-section-head"><div><span class="battle-kicker">QUESTION ${questionIndex+1} RESULT</span><h3>途中ランキング TOP ${Math.min(5,ranked.length)}</h3></div><div class="battle-rank-summary"><span class="battle-my-rank">${mine?`${mineIndex+1}位`:"順位なし"}</span>${movement}</div></div><div class="battle-my-score-strip"><div><small>あなたの今回の得点</small><strong>${esc(resultLabel)}</strong></div><div><small>現在の合計得点</small><strong>${Number(mine?.score||0).toLocaleString("ja-JP")}点</strong></div></div><ol class="battle-mini-rank-list">${top.map(row).join("")}</ol>${mineOutside?`<div class="battle-outside-rank-note">…</div><ol class="battle-mini-rank-list">${row(mine,mineIndex)}</ol>`:''}</section>`;
  }
  function supabaseClient(){
    if (typeof window.MANAKURU_GET_SUPABASE_CLIENT === "function") return window.MANAKURU_GET_SUPABASE_CLIENT();
    return null;
  }
  async function requireUser(){
    state.client=supabaseClient();
    if(!state.client) throw new Error("アカウントにログインしてからオンライン対戦を利用してください。");
    const {data,error}=await state.client.auth.getSession();
    if(error)throw error;
    if(!data?.session?.user)throw new Error("オンライン対戦にはマナクルアカウントへのログインが必要です。");
    return data.session.user;
  }
  async function invoke(action,payload={}){
    await requireUser();
    const {data,error}=await state.client.functions.invoke("battle-room",{body:{action,...payload}});
    if(error) {
      let msg=error.message||"通信に失敗しました。";
      try{const body=error.context?.body;if(body){const parsed=typeof body==='string'?JSON.parse(body):body;msg=parsed.error||msg;}}catch(_e){}
      throw new Error(msg);
    }
    if(!data?.success)throw new Error(data?.error||"対戦処理に失敗しました。");
    return data.data;
  }
  function renderHome(){
    root().innerHTML = `
      <div class="battle-shell">
        <header class="battle-hero">
          <div class="battle-hero-mark">M</div>
          <div class="battle-hero-copy"><span>MANAKURU YELLOW / LIVE BATTLE</span><h2>オンライン対戦</h2><p>公式の歴史・地理問題で、友達と同時にチャレンジ。</p></div>
        </header>
        <div class="battle-home-grid">
          <section class="battle-card battle-create-card">
            <div class="battle-card-icon">＋</div><h3>ルームを作る</h3><p>問題・難易度・時間を選んで、対戦ルームを作成します。</p>
            <label>教科<select id="battleSubject"><option value="history">中学歴史</option><option value="geography">中学地理</option><option value="mixed">歴史＋地理</option></select></label>
            <label>難易度<select id="battleDifficulty"><option value="all">すべて</option><option value="基本">基本</option><option value="標準">標準</option><option value="入試">入試</option></select></label>
            <div class="battle-form-row"><label>問題数<select id="battleQuestionCount"><option>5</option><option selected>10</option><option>15</option><option>20</option></select></label><label>制限時間<select id="battleTimeLimit"><option value="15">15秒</option><option value="20" selected>20秒</option><option value="30">30秒</option></select></label></div><p id="battleQuestionAvailability" class="battle-hint" aria-live="polite"></p>
            <label>最大人数<select id="battleMaxPlayers"><option value="2">2人</option><option value="4">4人</option><option value="6">6人</option><option value="8" selected>8人</option></select></label>
            <button class="battle-primary" id="battleCreateBtn" type="button">ルームを作成</button>
          </section>
          <section class="battle-card battle-join-card">
            <div class="battle-card-icon">↗</div><h3>ルームに参加</h3><p>ホストから受け取った6文字のコードを入力します。</p>
            <label>ルームコード<input id="battleJoinCode" inputmode="text" autocomplete="off" placeholder="例：A2B3C4"></label>
            <button class="battle-secondary" id="battleJoinBtn" type="button">ルームに参加</button>
          </section>
        </div>
        <div class="battle-home-tools">
          <button class="battle-history-open" id="battleAnalyticsOpenBtn" type="button"><span aria-hidden="true">🏆</span><span><strong>対戦成績・ランキング</strong><small>レーティング、勝率、最近の対戦を確認</small></span><b aria-hidden="true">›</b></button>
          <button class="battle-history-open" id="battleHistoryOpenBtn" type="button"><span aria-hidden="true">↺</span><span><strong>対戦履歴を見る</strong><small>過去の結果と復習問題を確認</small></span><b aria-hidden="true">›</b></button>
        </div>
        <section class="battle-howto"><h3>対戦の流れ</h3><div class="battle-steps"><span><b>1</b> ルーム作成</span><span><b>2</b> コード共有</span><span><b>3</b> 同時に4択</span><span><b>4</b> 結果発表</span></div></section>
        <div class="battle-note"><strong>参加条件</strong><p>オンライン対戦にはログインが必要です。初期版は2〜8人の招待コード式個人戦です。ゲスト利用や通常の学習機能には影響しません。</p></div>
        <p id="battleStatus" class="battle-status" role="status" aria-live="polite">対戦する教科と設定を選んでください。</p>
      </div>`;
    state.lastRenderedKey="";
    $("battleCreateBtn").addEventListener("click",createRoom);
    $("battleJoinBtn").addEventListener("click",joinRoom);
    $("battleHistoryOpenBtn")?.addEventListener("click",renderHistory);
    $("battleAnalyticsOpenBtn")?.addEventListener("click",renderAnalytics);
    $("battleJoinCode").addEventListener("input",e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6));
    $("battleSubject").addEventListener("change",updateQuestionCountOptions);
    $("battleDifficulty").addEventListener("change",updateQuestionCountOptions);
    updateQuestionCountOptions();
  }
  async function renderHistory(){
    if(state.busy)return;
    try{
      const user=await requireUser();
      const localHistory=loadBattleHistory(user.id);
      let remoteHistory=[];
      try{
        const analytics=await invoke("analytics");
        remoteHistory=(analytics.recentMatches||[]).map(item=>({
          roomId:String(item.roomId),userId:user.id,finishedAt:new Date(item.finishedAt||Date.now()).getTime(),
          subject:String(item.subject||"mixed"),difficulty:String(item.difficulty||"all"),
          questionCount:Number(item.questionCount||0),myRank:Number(item.myRank||0),
          playerCount:Number(item.playerCount||0),myScore:Number(item.myScore||0),
          myCorrectCount:Number(item.myCorrectCount||0),ratingDelta:Number(item.ratingDelta||0),
          myMistakes:Array.isArray(item.myMistakes)?item.myMistakes:[],
          players:Array.isArray(item.opponents)?item.opponents:[]
        }));
      }catch(remoteError){
        console.warn("Server battle history is unavailable; showing device history.",remoteError);
      }
      const byRoom=new Map();
      [...remoteHistory,...localHistory].forEach(item=>{
        if(item?.roomId && !byRoom.has(item.roomId))byRoom.set(item.roomId,item);
      });
      const history=[...byRoom.values()].sort((a,b)=>Number(b.finishedAt||0)-Number(a.finishedAt||0)).slice(0,BATTLE_HISTORY_LIMIT);
      root().innerHTML=`<div class="battle-shell"><header class="battle-subhead"><button class="battle-back" id="battleHistoryBack" type="button">← 対戦メニュー</button><span class="battle-kicker">BATTLE HISTORY</span><h2>対戦履歴</h2><p>アカウントに保存された過去の対戦結果と、間違えた問題を「今日の復習」に追加できます。</p></header>${history.length?`<section class="battle-history-list">${history.map((item,index)=>`<article class="battle-card battle-history-card"><div class="battle-history-head"><div><span class="battle-kicker">${new Date(item.finishedAt||Date.now()).toLocaleDateString("ja-JP")}</span><h3>${item.subject==="history"?"中学歴史":item.subject==="geography"?"中学地理":"歴史＋地理"}・${Number(item.questionCount||0)}問</h3></div><strong>${Number(item.myRank||0)>0?`${item.myRank}位`:"順位なし"}</strong></div><div class="battle-history-stats"><span><b>${Number(item.myScore||0).toLocaleString("ja-JP")}</b><small>得点</small></span><span><b>${Number(item.myCorrectCount||0)}</b><small>正解</small></span><span><b>${(item.myMistakes||[]).length}</b><small>復習問題</small></span><span><b>${Number(item.playerCount||0)}</b><small>参加者</small></span></div>${Number.isFinite(Number(item.ratingDelta))?`<p class="battle-history-rating-delta">レーティング変動：<strong class="${Number(item.ratingDelta)>=0?'is-positive':'is-negative'}">${Number(item.ratingDelta)>0?'+':''}${Number(item.ratingDelta)} RP</strong></p>`:''}${item.myMistakes?.length?`<button class="battle-secondary" type="button" data-history-review="${index}">今日の復習に追加</button>`:`<p class="battle-history-perfect">全問正解しました。</p>`}</article>`).join("")}</section>`:`<section class="battle-card battle-history-empty"><div class="battle-empty-icon">↺</div><h3>対戦履歴はまだありません</h3><p>対戦を最後まで完了すると、アカウントに結果が保存されます。</p></section>`}<p id="battleStatus" class="battle-status" role="status" aria-live="polite"></p></div>`;
      $("battleHistoryBack")?.addEventListener("click",renderHome);
      root().querySelectorAll("[data-history-review]").forEach(button=>button.addEventListener("click",()=>{
        const item=history[Number(button.dataset.historyReview)];
        if(!item?.myMistakes?.length)return;
        try{
          const added=addMistakesToReviewDeck(item.myMistakes,user.id);
          status(`${added.added}問を「今日の復習」に追加しました。問題集「オンライン対戦の復習」に保存されています。`,"success");
          button.textContent="今日の復習に追加済み";button.disabled=true;
        }catch(error){status(error.message,"error");}
      }));
    }catch(error){
      renderHome();status(error.message||"対戦履歴を表示できませんでした。","error");
    }
  }

  async function renderAnalytics(){
    if(state.busy)return;
    state.busy=true;
    try{
      const data=await invoke("analytics");
      const s=data.stats||{};
      const matches=Number(s.matches_played||0);
      const wins=Number(s.wins||0),draws=Number(s.draws||0),losses=Number(s.losses||0);
      const answered=Number(s.total_answered||0),correct=Number(s.total_correct||0);
      const winRate=matches?Math.round(wins/matches*1000)/10:0;
      const accuracy=answered?Math.round(correct/answered*1000)/10:0;
      const averageScore=matches?Math.round(Number(s.total_score||0)/matches):0;
      const leaderboard=data.leaderboard||[];
      const rows=leaderboard.length?leaderboard.map(item=>`<li class="battle-analytics-rank-row ${item.userId===data.currentUserId?'is-me':''}"><span class="battle-analytics-rank-number">${item.rank}</span><strong>${esc(item.nickname)}${item.userId===data.currentUserId?'<small>あなた</small>':''}</strong><span>${item.matchesPlayed}試合</span><b>${Number(item.rating).toLocaleString('ja-JP')}</b></li>`).join(""):'<div class="battle-analytics-empty">ランキング参加者の対戦記録はまだありません。</div>';
      const recent=data.recentMatches||[];
      const recentMarkup=recent.length?recent.slice(0,10).map(item=>{
        const delta=Number(item.ratingDelta||0);
        const deltaLabel=delta>0?`+${delta}`:String(delta);
        const outcomeLabel=item.outcome==='win'?'勝利':item.outcome==='draw'?'引き分け':'敗北';
        const subjectLabel=item.subject==='history'?'歴史':item.subject==='geography'?'地理':'歴史＋地理';
        return `<article class="battle-analytics-match"><div class="battle-analytics-match-top"><strong>${subjectLabel}・${Number(item.questionCount)}問</strong><span>${new Date(item.finishedAt).toLocaleDateString('ja-JP')}</span></div><div class="battle-analytics-match-stats"><span><b>${Number(item.myRank)}位</b><small>${outcomeLabel}</small></span><span><b>${Number(item.myScore).toLocaleString('ja-JP')}</b><small>得点</small></span><span><b>${Number(item.accuracyPercent).toFixed(1)}%</b><small>正答率</small></span><span class="${delta>=0?'is-positive':'is-negative'}"><b>${deltaLabel}</b><small>レート変動</small></span></div></article>`;
      }).join(""):'<div class="battle-analytics-empty">対戦を完了すると、ここに成績が記録されます。</div>';
      const myRankText=data.rankingOptIn?(data.myRank?`${data.myRank}位`:'順位集計中'):'ランキング不参加';
      root().innerHTML=`<div class="battle-shell battle-analytics-shell">
        <header class="battle-subhead"><button class="battle-back" id="battleAnalyticsBack" type="button">← 対戦メニュー</button><span class="battle-kicker">BATTLE PERFORMANCE</span><h2>対戦成績・ランキング</h2><p>対戦の実績とレーティングを確認できます。</p></header>
        <section class="battle-analytics-rating-card"><div><span class="battle-kicker">CURRENT RATING</span><div class="battle-analytics-rating-value">${Number(s.rating||1000).toLocaleString('ja-JP')}<small> RP</small></div><p>${data.rankingOptIn?'ランキングに参加しています。':'現在ランキングには表示されていません。アカウント設定から参加できます。'}</p></div><div class="battle-analytics-my-rank"><small>現在の順位</small><strong>${esc(myRankText)}</strong></div></section>
        <section class="battle-analytics-stat-grid">
          <article class="battle-card"><span>対戦数</span><strong>${matches}</strong><small>試合</small></article>
          <article class="battle-card"><span>勝率</span><strong>${winRate.toFixed(1)}%</strong><small>${wins}勝・${draws}分・${losses}敗</small></article>
          <article class="battle-card"><span>平均得点</span><strong>${averageScore.toLocaleString('ja-JP')}</strong><small>1試合あたり</small></article>
          <article class="battle-card"><span>正答率</span><strong>${accuracy.toFixed(1)}%</strong><small>${correct} / ${answered}回答</small></article>
        </section>
        <section class="battle-card battle-analytics-board"><div class="battle-section-head"><div><span class="battle-kicker">BATTLE RANKING</span><h3>対戦レーティング TOP 20</h3></div><span>参加設定ONの人のみ</span></div><ol class="battle-analytics-rank-list">${rows}</ol></section>
        <section class="battle-card battle-analytics-recent"><div class="battle-section-head"><div><span class="battle-kicker">RECENT MATCHES</span><h3>最近の対戦</h3></div><span>最大10試合</span></div>${recentMarkup}<button class="battle-secondary" id="battleAnalyticsHistoryBtn" type="button">すべての対戦履歴を見る</button></section>
        <p id="battleStatus" class="battle-status" role="status" aria-live="polite"></p>
      </div>`;
      $("battleAnalyticsBack")?.addEventListener("click",renderHome);
      $("battleAnalyticsHistoryBtn")?.addEventListener("click",renderHistory);
    }catch(error){
      renderHome();status(error.message||"対戦成績を読み込めませんでした。SQLとEdge Functionの更新状態を確認してください。","error");
    }finally{state.busy=false;}
  }

  // Counts are synchronized with the 300-question STEP 4-D bank. Keep this map updated
  // whenever the official battle question bank is expanded.
  const BANK_COUNTS = {
    history: { all: 150, "基本": 89, "標準": 51, "入試": 10 },
    geography: { all: 150, "基本": 25, "標準": 118, "入試": 7 },
    mixed: { all: 300, "基本": 114, "標準": 169, "入試": 17 }
  };
  function updateQuestionCountOptions(){
    const subject=$("battleSubject"), difficulty=$("battleDifficulty"), countSelect=$("battleQuestionCount");
    if(!subject || !difficulty || !countSelect)return;
    const available=Number(BANK_COUNTS[subject.value]?.[difficulty.value] ?? 0);
    const valid=[5,10,15,20].filter(n=>n<=available);
    const previous=Number(countSelect.value)||10;
    countSelect.innerHTML=valid.map(n=>`<option value="${n}">${n}問</option>`).join("");
    if(valid.length){
      const chosen=valid.includes(previous)?previous:(valid.filter(n=>n<=previous).at(-1)||valid[0]);
      countSelect.value=String(chosen);
      countSelect.disabled=false;
    }else{
      countSelect.innerHTML='<option value="">選択できる問題数がありません</option>';
      countSelect.disabled=true;
    }
    const note=$("battleQuestionAvailability");
    if(note){
      note.textContent=available>=5?`この条件で選べる問題は${available}問です。最大${Math.max(...valid)}問まで設定できます。`:`この条件の問題は${available}問のため、現在は対戦できません。難易度を「すべて」または「基本・標準」に変更してください。`;
    }
  }

  async function createRoom(){
    if(state.busy)return;
    const button=$("battleCreateBtn");
    state.busy=true;
    if(button)button.disabled=true;
    status("ルームを作成しています…");
    try{
      await requireUser();
      const data=await invoke("create",{
        subject:$("battleSubject").value,
        difficulty:$("battleDifficulty").value,
        questionCount:Number($("battleQuestionCount").value),
        timeLimitSeconds:Number($("battleTimeLimit").value),
        maxPlayers:Number($("battleMaxPlayers").value)
      });
      state.roomId=data.roomId;
      state.roomCode=data.roomCode;
      await enterRoom();
    }catch(e){status(e.message||"ルームを作成できませんでした。設定と通信状態を確認してください。","error");}
    finally{state.busy=false;if(button?.isConnected)button.disabled=false;}
  }
  async function joinRoom(){
    if(state.busy)return;
    const button=$("battleJoinBtn");
    state.busy=true;
    if(button)button.disabled=true;
    status("ルームを確認しています…");
    try{
      await requireUser();
      const data=await invoke("join",{roomCode:$("battleJoinCode").value});
      state.roomId=data.roomId;
      state.roomCode=data.roomCode;
      await enterRoom();
    }catch(e){status(e.message||"ルームに参加できませんでした。コードを確認してください。","error");}
    finally{state.busy=false;if(button?.isConnected)button.disabled=false;}
  }
  async function enterRoom(){
    clearTimers();
    state.answered=false;
    state.lastRenderedKey="";
    state.rankByQuestionIndex.clear();
    try { localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify({roomId:state.roomId,roomCode:state.roomCode})); } catch(_e) {}
    try{
      if(state.channel){await state.client.removeChannel(state.channel);state.channel=null;}
      state.channel=state.client.channel(`battle:${state.roomId}`,{config:{private:true}})
        .on("broadcast",{event:"*"},()=>refreshState())
        .subscribe((s)=>{if(s==="SUBSCRIBED")refreshState();});
    }catch(e){console.warn("Battle realtime subscription:",e);}
    await refreshState(true);
    if(state.roomId && !["finished","cancelled","expired"].includes(state.snapshot?.room?.status)) {
      state.pollTimer=window.setInterval(()=>{if(!document.hidden && navigator.onLine!==false)refreshState();},2000);
    }
  }
  function clearTimers(){
    if(state.pollTimer)clearInterval(state.pollTimer);state.pollTimer=null;
    if(state.tickTimer)clearInterval(state.tickTimer);state.tickTimer=null;
  }
  async function refreshState(force=false){
    if((!force && (document.hidden || navigator.onLine===false)) || !state.roomId || (state.busy && state.snapshot && !force) || state.refreshing)return;
    state.refreshing=true;
    try{
      const data=await invoke("state",{roomId:state.roomId});
      state.snapshot=data;
      const nextKey=resultRenderKey(data);
      if(force||nextKey!==state.lastRenderedKey){
        state.lastRenderedKey=nextKey;
        if(data.room.status==="lobby")renderLobby(data);
        else if(data.room.status==="active")renderQuestion(data);
        else if(data.room.status==="finished")renderResults(data);
        else if(["cancelled","expired"].includes(data.room.status))renderRoomClosed(data.room.status);
        else renderHome();
      }
    }catch(e){status(e.message,"error");}
    finally{state.refreshing=false;}
  }
  function detachRealtime(){
    if(state.channel && state.client){
      const channel=state.channel;
      state.channel=null;
      state.client.removeChannel(channel).catch(()=>{});
    }
  }
  function renderRoomClosed(reason){
    clearTimers();
    detachRealtime();
    root().innerHTML=`<div class="battle-shell"><section class="battle-card"><h2>${reason==="cancelled"?"ルームはキャンセルされました":"ルームの有効期限が切れました"}</h2><p>新しいルームを作成するか、別のルームコードで参加してください。</p><button class="battle-primary" id="battleClosedBack" type="button">対戦メニューへ戻る</button></section></div>`;
    $("battleClosedBack").addEventListener("click",()=>{cleanupRoom();renderHome();});
  }
  function renderLobby(data){
    const room=data.room,players=data.players||[],me=players.find(p=>p.user_id===data.userId);
    const isHost=room.hostUserId===data.userId;
    const maxPlayers=Number(room.maxPlayers??room.max_players??0);
    const canStart=players.length>=2 && players.every(p=>p.is_ready && p.is_active!==false);
    const roomSizeLabel=maxPlayers>0?`${players.length} / ${maxPlayers}人`:`${players.length}人`;
    root().innerHTML=`<div class="battle-shell"><header class="battle-subhead"><button class="battle-back" id="battleLeaveBtn" type="button">← 対戦メニュー</button><span class="battle-kicker">WAITING ROOM</span><h2>参加者を待っています</h2><p>全員が準備完了になったらホストが開始できます。</p></header>
      <section class="battle-code-card"><span>ルームコード</span><strong>${esc(room.roomCode)}</strong><button id="battleCopyCodeBtn" type="button">コードをコピー</button></section>
      <section class="battle-card"><div class="battle-section-head"><h3>参加者</h3><span>${roomSizeLabel}</span></div><div class="battle-player-list">${players.map(p=>`<div class="battle-player-row"><span class="battle-player-avatar">${esc((p.nickname||"?" ).slice(0,1))}</span><strong>${esc(p.nickname)}${p.is_host?' <small>HOST</small>':''}</strong><span class="battle-ready-pill ${p.is_ready?'ready':''}">${p.is_ready?'準備完了':'準備中'}</span></div>`).join("")}</div>
      <div class="battle-settings-summary"><span>${room.subject==='history'?'歴史':room.subject==='geography'?'地理':'歴史＋地理'}</span><span>${room.difficulty==='all'?'全難易度':esc(room.difficulty)}</span><span>${room.questionCount??room.question_count}問</span><span>${room.timeLimitSeconds??room.time_limit_seconds}秒</span></div>
      <div class="battle-lobby-actions">${!isHost?`<button class="battle-primary" id="battleReadyBtn" type="button">${me?.is_ready?'準備を取り消す':'準備完了'}</button>`:''}${isHost?`<button class="battle-primary" id="battleStartBtn" type="button" ${canStart?'':'disabled'}>対戦を開始</button>`:''}</div>
      ${isHost && !canStart?`<p class="battle-lobby-hint">${players.length<2?'もう1人以上参加すると開始できます。':'参加者全員が「準備完了」になると開始できます。'}</p>`:''}</section>
      <p id="battleStatus" class="battle-status" role="status" aria-live="polite">${players.length<2?'友達にルームコードを共有してください。':canStart?'全員準備完了です。開始できます。':'参加者の準備を待っています。'}</p></div>`;
    $("battleLeaveBtn").addEventListener("click",leaveRoom);
    $("battleCopyCodeBtn").addEventListener("click",async()=>{try{if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(room.roomCode);else window.prompt("ルームコードをコピーしてください",room.roomCode);status("ルームコードをコピーしました。");}catch(_e){window.prompt("ルームコードをコピーしてください",room.roomCode);}});
    $("battleReadyBtn")?.addEventListener("click",async()=>{
      const button=$("battleReadyBtn");if(state.busy||!button||button.disabled)return;
      state.busy=true;button.disabled=true;
      try{await invoke("ready",{roomId:state.roomId,ready:!me?.is_ready});await refreshState(true);}
      catch(e){status(e.message,"error");}
      finally{state.busy=false;if(button.isConnected)button.disabled=false;}
    });
    $("battleStartBtn")?.addEventListener("click",async()=>{
      const button=$("battleStartBtn");if(state.busy||!button||button.disabled)return;
      state.busy=true;button.disabled=true;
      try{await invoke("start",{roomId:state.roomId});await refreshState(true);}
      catch(e){status(e.message,"error");}
      finally{state.busy=false;if(button.isConnected)button.disabled=false;}
    });
  }
  function renderQuestion(data){
    if(state.tickTimer){clearInterval(state.tickTimer);state.tickTimer=null;}
    const room=data.room,q=data.question,me=(data.players||[]).find(p=>p.user_id===data.userId),answered=!!data.myAnswer;
    const deadline=new Date(room.deadlineAt).getTime();
    const remaining=Math.max(0,deadline-Date.now());
    const seconds=Math.ceil(remaining/1000);
    const reveal=!!q?.reveal;
    const selectedKey=data.myAnswer?.selectedPosition||"";
    const choices=(q?.choices||[]).map(c=>{
      const isCorrect=reveal&&c.key===q.correctKey;
      const isSelectedWrong=reveal&&selectedKey===c.key&&!isCorrect;
      const isSelected=!reveal&&selectedKey===c.key;
      const choiceClass=["battle-choice","battle-choice-enter",isCorrect?"is-correct":"",isSelectedWrong?"is-selected-wrong":"",isSelected?"is-selected":""].filter(Boolean).join(" ");
      return `<button class="${choiceClass}" data-choice="${esc(c.key)}" type="button" ${answered||reveal?'disabled':''}><span>${esc(c.key)}</span><strong>${esc(c.text)}</strong>${isCorrect?'<b class="battle-choice-mark" aria-label="正解">✓</b>':isSelectedWrong?'<b class="battle-choice-mark" aria-label="あなたの回答">×</b>':''}</button>`;
    }).join("");
    const answerFeedback=answered
      ? `${data.myAnswer.isCorrect?'正解！':'不正解'}　${Number(data.myAnswer.points||0).toLocaleString("ja-JP")}点${!reveal?'　ほかの参加者の回答を待っています。':''}`
      : reveal ? "未回答・時間切れ　0点" : "選択肢を1つ選んでください。";
    const feedbackClass=answered?(data.myAnswer.isCorrect?"is-correct":"is-incorrect"):reveal?"is-timeout":"";
    root().innerHTML=`<div class="battle-shell battle-play-shell"><div class="battle-play-top"><span class="battle-kicker">${q.subject==='history'?'中学歴史':'中学地理'} / ${esc(q.difficulty)}</span><span class="battle-progress">第${Number(room.currentQuestionIndex)+1}問 / ${room.questionCount}問</span></div>
      <div class="battle-timer-card ${seconds<=5?'is-urgent':''}"><strong id="battleTimer">${seconds}</strong><span>秒</span><div class="battle-timer-track"><i id="battleTimerFill" style="width:${room.timeLimitSeconds>0?remaining/(room.timeLimitSeconds*1000)*100:0}%"></i></div></div>
      <section class="battle-question-card battle-animate-in"><span class="battle-category">${esc(q.sectionTitle||q.category||'公式問題')}</span><h2>${esc(q.questionText)}</h2></section>
      <div class="battle-choices-grid">${choices}</div>
      <div class="battle-answer-feedback ${feedbackClass}" id="battleAnswerFeedback" role="status" aria-live="polite">${esc(answerFeedback)}</div>
      ${reveal?`<section class="battle-explanation battle-animate-in"><strong>${esc(q.correctKey)}：${esc(q.correctText)} が正解</strong><p>${esc(q.explanation)}</p></section>${questionLeaderboardMarkup(data)}`:''}
      <p id="battleStatus" class="battle-status" role="status" aria-live="polite"></p>
      <div class="battle-play-footer"><span>回答済み ${Number(q.answeredCount||0)} / ${Number(q.activeCount||0)}人</span>${data.canAdvance?`<button class="battle-primary" id="battleAdvanceBtn" type="button">${Number(room.currentQuestionIndex)+1>=Number(room.questionCount)?'結果を見る':'次の問題へ'}</button>`:''}</div></div>`;
    root().querySelectorAll("[data-choice]").forEach(btn=>btn.addEventListener("click",()=>submitAnswer(btn.dataset.choice)));
    $("battleAdvanceBtn")?.addEventListener("click",async()=>{
      const button=$("battleAdvanceBtn");if(state.busy||!button||button.disabled)return;
      state.busy=true;button.disabled=true;
      try{await invoke("advance",{roomId:state.roomId});await refreshState(true);}
      catch(e){
        const beforeStatus=state.snapshot?.room?.status;
        const beforeIndex=state.snapshot?.room?.currentQuestionIndex;
        const message=e.message||"次の問題へ進めませんでした。";
        await refreshState(true);
        const afterStatus=state.snapshot?.room?.status;
        const afterIndex=state.snapshot?.room?.currentQuestionIndex;
        if(afterStatus===beforeStatus && afterIndex===beforeIndex)status(message,"error");
      }
      finally{state.busy=false;if(button.isConnected)button.disabled=false;}
    });
    // Once the deadline is reached, refresh exactly once. Do not keep issuing
    // a 4-times-per-second request while the answer reveal is on screen.
    if(!reveal && Number.isFinite(deadline) && deadline>0){
      let timeoutRefreshRequested=false;
      state.tickTimer=setInterval(()=>{
        const left=Math.max(0,deadline-Date.now());
        const timer=$("battleTimer"),fill=$("battleTimerFill"),timerCard=root().querySelector(".battle-timer-card");
        if(timer)timer.textContent=String(Math.ceil(left/1000));
        if(timerCard)timerCard.classList.toggle("is-urgent",left<=5000);
        if(fill)fill.style.width=`${room.timeLimitSeconds>0?Math.max(0,left/(room.timeLimitSeconds*1000)*100):0}%`;
        if(left<=0 && !timeoutRefreshRequested){
          timeoutRefreshRequested=true;
          if(state.tickTimer){clearInterval(state.tickTimer);state.tickTimer=null;}
          refreshState(true);
        }
      },250);
    }
  }
  async function submitAnswer(key){
    if(state.busy)return;state.busy=true;
    root().querySelectorAll("[data-choice]").forEach(b=>b.disabled=true);
    try{
      const result=await invoke("answer",{roomId:state.roomId,choiceKey:key});
      const feedback=$("battleAnswerFeedback");if(feedback)feedback.textContent=`${result.isCorrect?'正解！':'不正解'} ${result.points}点`;
      await refreshState(true);
    }catch(e){status(e.message,"error");await refreshState(true);}
    finally{state.busy=false;}
  }
  function renderResults(data){
    clearTimers();
    detachRealtime();
    const historySaved=saveBattleHistory(data);
    const results=data.results||[];
    const mistakes=data.myMistakes||[];
    const mistakeMarkup=mistakes.length?`<section class="battle-card battle-mistakes-card"><div class="battle-section-head"><div><span class="battle-kicker">REVIEW</span><h3>間違えた問題・未回答の問題</h3></div><span>${mistakes.length}問</span></div><p class="battle-review-lead">今回の対戦で復習したい問題です。正解と解説を確認しましょう。</p><div class="battle-mistake-list">${mistakes.map((m,i)=>`<article class="battle-mistake-item"><div class="battle-mistake-meta"><span>第${Number(m.questionIndex)+1}問</span><b class="${m.status==='unanswered'?'is-unanswered':'is-incorrect'}">${m.status==='unanswered'?'未回答':'不正解'}</b><span>${esc(m.subject==='history'?'歴史':'地理')}・${esc(m.difficulty||'')}</span></div><h4>${esc(m.questionText)}</h4><p class="battle-mistake-answer">あなたの回答：<strong>${esc(m.selectedText||'回答なし')}</strong></p><p class="battle-mistake-correct">正解：<strong>${esc(m.correctText)}</strong></p>${m.explanation?`<p class="battle-mistake-explanation">${esc(m.explanation)}</p>`:''}</article>`).join("")}</div></section>`:`<section class="battle-card battle-mistakes-card"><h3>復習する問題</h3><p>すべて正解しました。素晴らしい結果です！</p></section>`;
    root().innerHTML=`<div class="battle-shell"><header class="battle-result-hero battle-animate-in"><span>MANAKURU BATTLE</span><h2>対戦結果</h2><p>最後までお疲れさまでした。</p></header><section class="battle-card battle-animate-in"><h3>最終ランキング</h3><ol class="battle-results-list">${results.map((p,i)=>`<li class="${p.user_id===data.userId?'is-me':''}"><span class="battle-rank-number">${i+1}</span><strong>${esc(p.nickname||"プレイヤー")}</strong><span>${p.correct_count}問正解</span><b>${Number(p.score||0).toLocaleString('ja-JP')}点</b></li>`).join("")}</ol></section><section class="battle-card battle-summary-card battle-animate-in"><h3>あなたの結果</h3><div class="battle-summary-grid"><div><strong>${(data.mySummary||[]).filter(x=>x.is_correct===true).length}</strong><span>正解数</span></div><div><strong>${(data.mySummary||[]).filter(x=>x.is_correct===false).length}</strong><span>不正解数</span></div><div><strong>${(data.mySummary||[]).reduce((n,x)=>n+Number(x.points_awarded||0),0).toLocaleString('ja-JP')}</strong><span>獲得点</span></div></div>${data.matchRating?.rated?`<div class="battle-rating-change"><div><small>対戦レーティング</small><strong>${Number(data.matchRating.ratingAfter).toLocaleString('ja-JP')} RP</strong></div><div class="${Number(data.matchRating.ratingDelta)>=0?'is-positive':'is-negative'}"><small>今回の変動</small><strong>${Number(data.matchRating.ratingDelta)>0?'+':''}${Number(data.matchRating.ratingDelta)} RP</strong></div></div>`:data.matchRating?.reason?`<p class="battle-history-save-warning">${esc(data.matchRating.reason)}</p>`:''}${historySaved?'<p class="battle-history-saved-note">対戦結果をこのアカウントの履歴に保存しました。</p>':'<p class="battle-history-save-warning">対戦結果の履歴保存に失敗しました。通信・保存容量を確認してください。</p>'}</section>${mistakeMarkup}${mistakes.length?`<section class="battle-card battle-review-actions battle-animate-in"><div><span class="battle-kicker">NEXT STUDY</span><h3>間違えた問題を復習しましょう</h3><p>間違い・未回答の問題を保存し、マナクル既存の「今日の復習」で取り組めます。正解と解説も一緒に保存します。</p></div><div class="battle-review-action-row"><button class="battle-primary" id="battleAddToReviewBtn" type="button">今日の復習に追加</button><button class="battle-secondary" id="battleOpenReviewBtn" type="button" disabled>今日の復習を始める</button></div><p id="battleReviewSaveStatus" class="battle-review-save-status" role="status" aria-live="polite"></p></section>`:''}<section class="battle-card battle-summary-card"><button class="battle-primary" id="battleFinishBtn" type="button">対戦メニューへ戻る</button></section></div>`;
    $("battleFinishBtn").addEventListener("click",()=>{cleanupRoom();renderHome();});
    $("battleAddToReviewBtn")?.addEventListener("click",()=>{
      const button=$("battleAddToReviewBtn"),openButton=$("battleOpenReviewBtn"),note=$("battleReviewSaveStatus");
      if(state.busy||!button||button.disabled)return;
      state.busy=true;button.disabled=true;button.textContent="保存しています…";
      try{
        const saved=addMistakesToReviewDeck(mistakes,data.userId);
        if(note)note.textContent=`${saved.added}問を「今日の復習」に追加しました。問題集「オンライン対戦の復習」に保存しました（合計${saved.total}問）。`;
        button.textContent="今日の復習に追加済み";
        if(openButton)openButton.disabled=false;
      }catch(error){
        if(note)note.textContent=error.message||"復習問題集に保存できませんでした。";
        button.disabled=false;button.textContent="もう一度追加する";
      }finally{state.busy=false;}
    });
    $("battleOpenReviewBtn")?.addEventListener("click",()=>{
      try{openBattleReviewDeck(data.userId);}
      catch(error){const note=$("battleReviewSaveStatus");if(note)note.textContent=error.message||"「今日の復習」を開けませんでした。";}
    });
  }
  async function leaveRoom(){
    if(state.busy || !confirm("対戦ルームから退出しますか？"))return;
    state.busy=true;
    const button=$("battleLeaveBtn");
    if(button)button.disabled=true;
    try{
      await invoke("leave",{roomId:state.roomId});
      cleanupRoom();
      renderHome();
    }catch(e){
      status(e.message||"退出できませんでした。通信状態を確認してもう一度お試しください。","error");
      if(button?.isConnected)button.disabled=false;
    }finally{state.busy=false;}
  }
  function cleanupRoom(){
    clearTimers();
    state.lastRenderedKey="";
    if(state.channel&&state.client){state.client.removeChannel(state.channel).catch(()=>{});}
    state.channel=null;state.roomId=null;state.roomCode=null;state.snapshot=null;state.answered=false;
    try { localStorage.removeItem(ROOM_STORAGE_KEY); } catch(_e) {}
  }
  async function restoreRoomIfPossible(){
    if(state.roomId)return;
    let saved=null;
    try{saved=JSON.parse(localStorage.getItem(ROOM_STORAGE_KEY)||"null");}catch(_e){}
    if(!saved?.roomId)return;
    try{
      await requireUser();
      state.roomId=saved.roomId;state.roomCode=saved.roomCode||null;
      await enterRoom();
    }catch(e){
      cleanupRoom();
      status("前回の対戦ルームを再開できませんでした。"+e.message,"error");
    }
  }
  document.addEventListener("visibilitychange",()=>{if(!document.hidden && state.pollTimer)refreshState();});
  window.addEventListener("online",()=>{if(!document.hidden && state.pollTimer)refreshState();});
  window.MANAKURU_BATTLE={
    open:()=>{renderHome();if(state.roomId)refreshState(true);else restoreRoomIfPossible();},
    cleanup:cleanupRoom,
    openHistory:renderHistory,
    openAnalytics:renderAnalytics,
    getHistory:async()=>{const user=await requireUser();return loadBattleHistory(user.id);},
    addMistakesToReviewDeck
  };
  renderHome();
})();
