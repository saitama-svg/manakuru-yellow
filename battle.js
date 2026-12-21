(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const root = () => $("battleView");
  if (!root()) return;

  const state = { client:null, roomId:null, roomCode:null, channel:null, pollTimer:null, tickTimer:null, snapshot:null, busy:false, refreshing:false, answered:false };
  const ROOM_STORAGE_KEY = "manakuru-yellow-battle-room";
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
    const row=(p,index)=>`<li class="battle-mini-rank-row ${p.user_id===data.userId?'is-me':''}"><span class="battle-mini-rank-number">${index+1}</span><strong>${esc(p.nickname||"プレイヤー")}${p.user_id===data.userId?'<small>あなた</small>':''}</strong><span>${Number(p.correct_count||0)}問正解</span><b>${Number(p.score||0).toLocaleString("ja-JP")}点</b></li>`;
    return `<section class="battle-card battle-question-rank-card"><div class="battle-section-head"><div><span class="battle-kicker">QUESTION ${Number(data.room.currentQuestionIndex)+1} RESULT</span><h3>途中ランキング TOP ${Math.min(5,ranked.length)}</h3></div><span class="battle-my-rank">${mine?`${mineIndex+1}位`:"順位なし"}</span></div><div class="battle-my-score-strip"><div><small>あなたの今回の得点</small><strong>${esc(resultLabel)}</strong></div><div><small>現在の合計得点</small><strong>${Number(mine?.score||0).toLocaleString("ja-JP")}点</strong></div></div><ol class="battle-mini-rank-list">${top.map(row).join("")}</ol>${mineOutside?`<div class="battle-outside-rank-note">…</div><ol class="battle-mini-rank-list">${row(mine,mineIndex)}</ol>`:''}</section>`;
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
            <label>難易度<select id="battleDifficulty"><option value="all">すべて</option><option value="基本">基本</option><option value="標準">標準</option><option value="入試" disabled>入試（問題数準備中）</option></select></label>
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
        <section class="battle-howto"><h3>対戦の流れ</h3><div class="battle-steps"><span><b>1</b> ルーム作成</span><span><b>2</b> コード共有</span><span><b>3</b> 同時に4択</span><span><b>4</b> 結果発表</span></div></section>
        <div class="battle-note"><strong>参加条件</strong><p>オンライン対戦にはログインが必要です。初期版は2〜8人の招待コード式個人戦です。ゲスト利用や通常の学習機能には影響しません。</p></div>
        <p id="battleStatus" class="battle-status" role="status" aria-live="polite">対戦する教科と設定を選んでください。</p>
      </div>`;
    $("battleCreateBtn").addEventListener("click",createRoom);
    $("battleJoinBtn").addEventListener("click",joinRoom);
    $("battleJoinCode").addEventListener("input",e=>e.target.value=e.target.value.toUpperCase().replace(/[^A-Z0-9]/g,"").slice(0,6));
    $("battleSubject").addEventListener("change",updateQuestionCountOptions);
    $("battleDifficulty").addEventListener("change",updateQuestionCountOptions);
    updateQuestionCountOptions();
  }
  // Counts are synchronized with the 120-question STEP 5-D seed. Keep this map updated
  // whenever the official battle question bank is expanded.
  const BANK_COUNTS = {
    history: { all: 60, "基本": 39, "標準": 19, "入試": 2 },
    geography: { all: 60, "基本": 16, "標準": 44, "入試": 0 },
    mixed: { all: 120, "基本": 55, "標準": 63, "入試": 2 }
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
    try { localStorage.setItem(ROOM_STORAGE_KEY, JSON.stringify({roomId:state.roomId,roomCode:state.roomCode})); } catch(_e) {}
    try{
      if(state.channel){await state.client.removeChannel(state.channel);state.channel=null;}
      state.channel=state.client.channel(`battle:${state.roomId}`,{config:{private:true}})
        .on("broadcast",{event:"*"},()=>refreshState())
        .subscribe((s)=>{if(s==="SUBSCRIBED")refreshState();});
    }catch(e){console.warn("Battle realtime subscription:",e);}
    await refreshState(true);
    state.pollTimer=window.setInterval(()=>refreshState(),2000);
  }
  function clearTimers(){
    if(state.pollTimer)clearInterval(state.pollTimer);state.pollTimer=null;
    if(state.tickTimer)clearInterval(state.tickTimer);state.tickTimer=null;
  }
  async function refreshState(force=false){
    if(!state.roomId || (state.busy && state.snapshot && !force) || state.refreshing)return;
    state.refreshing=true;
    try{
      const data=await invoke("state",{roomId:state.roomId});
      state.snapshot=data;
      if(data.room.status==="lobby")renderLobby(data);
      else if(data.room.status==="active")renderQuestion(data);
      else if(data.room.status==="finished")renderResults(data);
      else if(["cancelled","expired"].includes(data.room.status))renderRoomClosed(data.room.status);
      else renderHome();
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
    const choices=(q?.choices||[]).map(c=>`<button class="battle-choice" data-choice="${esc(c.key)}" type="button" ${answered||reveal?'disabled':''}><span>${esc(c.key)}</span><strong>${esc(c.text)}</strong></button>`).join("");
    const answerFeedback=answered
      ? `回答済み：${data.myAnswer.isCorrect?'正解':'不正解'}・${Number(data.myAnswer.points||0).toLocaleString("ja-JP")}点`
      : reveal ? "未回答・時間切れ 0点" : "選択肢を1つ選んでください。";
    root().innerHTML=`<div class="battle-shell battle-play-shell"><div class="battle-play-top"><span class="battle-kicker">${q.subject==='history'?'中学歴史':'中学地理'} / ${esc(q.difficulty)}</span><span class="battle-progress">第${Number(room.currentQuestionIndex)+1}問 / ${room.questionCount}問</span></div>
      <div class="battle-timer-card"><strong id="battleTimer">${seconds}</strong><span>秒</span><div class="battle-timer-track"><i id="battleTimerFill" style="width:${room.timeLimitSeconds>0?remaining/(room.timeLimitSeconds*1000)*100:0}%"></i></div></div>
      <section class="battle-question-card"><span class="battle-category">${esc(q.sectionTitle||q.category||'公式問題')}</span><h2>${esc(q.questionText)}</h2></section>
      <div class="battle-choices-grid">${choices}</div>
      <div class="battle-answer-feedback" id="battleAnswerFeedback" role="status" aria-live="polite">${esc(answerFeedback)}</div>
      ${reveal?`<section class="battle-explanation"><strong>${esc(q.correctKey)}：${esc(q.correctText)} が正解</strong><p>${esc(q.explanation)}</p></section>${questionLeaderboardMarkup(data)}`:''}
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
        const timer=$("battleTimer"),fill=$("battleTimerFill");
        if(timer)timer.textContent=String(Math.ceil(left/1000));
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
    const results=data.results||[];
    const mistakes=data.myMistakes||[];
    const mistakeMarkup=mistakes.length?`<section class="battle-card battle-mistakes-card"><div class="battle-section-head"><div><span class="battle-kicker">REVIEW</span><h3>間違えた問題・未回答の問題</h3></div><span>${mistakes.length}問</span></div><p class="battle-review-lead">今回の対戦で復習したい問題です。正解と解説を確認しましょう。</p><div class="battle-mistake-list">${mistakes.map((m,i)=>`<article class="battle-mistake-item"><div class="battle-mistake-meta"><span>第${Number(m.questionIndex)+1}問</span><b class="${m.status==='unanswered'?'is-unanswered':'is-incorrect'}">${m.status==='unanswered'?'未回答':'不正解'}</b><span>${esc(m.subject==='history'?'歴史':'地理')}・${esc(m.difficulty||'')}</span></div><h4>${esc(m.questionText)}</h4><p class="battle-mistake-answer">あなたの回答：<strong>${esc(m.selectedText||'回答なし')}</strong></p><p class="battle-mistake-correct">正解：<strong>${esc(m.correctText)}</strong></p>${m.explanation?`<p class="battle-mistake-explanation">${esc(m.explanation)}</p>`:''}</article>`).join("")}</div></section>`:`<section class="battle-card battle-mistakes-card"><h3>復習する問題</h3><p>すべて正解しました。素晴らしい結果です！</p></section>`;
    root().innerHTML=`<div class="battle-shell"><header class="battle-result-hero"><span>MANAKURU BATTLE</span><h2>対戦結果</h2><p>最後までお疲れさまでした。</p></header><section class="battle-card"><h3>最終ランキング</h3><ol class="battle-results-list">${results.map((p,i)=>`<li class="${p.user_id===data.userId?'is-me':''}"><span class="battle-rank-number">${i+1}</span><strong>${esc(p.nickname||"プレイヤー")}</strong><span>${p.correct_count}問正解</span><b>${Number(p.score||0).toLocaleString('ja-JP')}点</b></li>`).join("")}</ol></section><section class="battle-card battle-summary-card"><h3>あなたの結果</h3><div class="battle-summary-grid"><div><strong>${(data.mySummary||[]).filter(x=>x.is_correct).length}</strong><span>正解数</span></div><div><strong>${(data.mySummary||[]).reduce((n,x)=>n+Number(x.points_awarded||0),0).toLocaleString('ja-JP')}</strong><span>獲得点</span></div><div><strong>${data.room?.questionCount||data.mySummary?.length||0}</strong><span>出題数</span></div></div></section>${mistakeMarkup}<section class="battle-card battle-summary-card"><button class="battle-primary" id="battleFinishBtn" type="button">対戦メニューへ戻る</button></section></div>`;
    $("battleFinishBtn").addEventListener("click",()=>{cleanupRoom();renderHome();});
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
  window.MANAKURU_BATTLE={open:()=>{renderHome();if(state.roomId)refreshState(true);else restoreRoomIfPossible();},cleanup:cleanupRoom};
  renderHome();
})();
