(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const modal = $("manakuruAccountModal");
  const openButton = $("accountOpenBtn");
  if (!modal || !openButton) return;

  const status = $("mkAccountStatus");
  const signedOut = $("mkAccountSignedOut");
  const signedIn = $("mkAccountSignedIn");
  const loginForm = $("mkLoginForm");
  const registerForm = $("mkRegisterForm");
  const recoveryForm = $("mkRecoveryForm");
  const accountTabs = modal.querySelector(".mk-account-tabs");
  const recoveryCodesPanel = $("mkRecoveryCodesPanel");
  let supabaseClient = null;
  let authReady = false;
  let displayedRecoveryCodes = [];
  let codesRequest = 0;
  let accountOwner = "", accountEpoch = 0;
  function sameAccount(uid,epoch) {
    return !!uid && uid===accountOwner && epoch===accountEpoch;
  }
  function discardCodes() {
    ++codesRequest;
    displayedRecoveryCodes = [];
    $("mkRecoveryCodesList")?.replaceChildren();
    if (recoveryCodesPanel) recoveryCodesPanel.hidden = true;
  }
  // Clear account-dependent presentation immediately, including hidden DOM.
  // A new sign-in by the same person after logout starts a new epoch.
  function changeOwner(uid) {
    if (uid===accountOwner) return;
    accountOwner=uid;
    ++accountEpoch; ++accountRead235; ++cloudGeneration; ++leaderboardRequestId;
    rankingSummaryPromise=null; completedCourseCheckPromise=null;
    rankingUserId=""; rankingOptIn=false; rankingSummary=null;
    discardCodes();
    signedIn.hidden=true;
    if (uid) showStatus("");
    if ($("mkRecoveryCode")) $("mkRecoveryCode").value="";
    $("mkAccountNickname").textContent="ログイン中";
    for (const id of ["mkAccountLoginId","mkRankingParticipationStatus","mkLeaderboardStatus","mkLeaderboardNote","mkCloudSyncStatus"]) {
      if ($(id)) $(id).textContent="";
    }
    for (const id of ["mkRankingTodayPoints","mkRankingWeekPoints","mkRankingLifetimePoints"]) {
      if ($(id)) $(id).textContent="—";
    }
    if ($("mkRankingOptInToggle")) {
      $("mkRankingOptInToggle").checked=false;
      $("mkRankingOptInToggle").disabled=true;
    }
    if ($("mkRefreshLeaderboardBtn")) $("mkRefreshLeaderboardBtn").disabled=false;
    if ($("mkLeaderboardPanel")) $("mkLeaderboardPanel").hidden=true;
    $("mkLeaderboardList")?.replaceChildren();
    clearCloudConflict(); clearCloudAccountSwitch();
    if (!uid) showTab("login");
  }

  // STEP 5-A: ranking participation and point summary.
  let rankingUserId = "";
  let rankingOptIn = false;
  let rankingSummary = null;
  let rankingSummaryPromise = null;
  let completedCourseCheckPromise = null;
  let leaderboardPeriod = "weekly";
  let leaderboardRequestId = 0;
  const MIDDLE_ADVANCED_LESSON_KEYS = [
    "manakuru-middle-advanced-lesson-01-v1",
    "manakuru-middle-advanced-lesson-02-v1",
    "manakuru-middle-advanced-lesson-03-v1",
    "manakuru-middle-advanced-lesson-04-v1",
    "manakuru-middle-advanced-lesson-05-v1",
    "manakuru-middle-advanced-lesson-06-v1",
    "manakuru-middle-advanced-lesson-07-v1",
    "manakuru-middle-advanced-lesson-08-scope-v2",
    "manakuru-middle-advanced-lesson-09-scope-v2",
    "manakuru-middle-advanced-lesson-10-scope-v2",
    "manakuru-middle-advanced-lesson-11-v1",
    "manakuru-middle-advanced-lesson-12-v1",
    "manakuru-middle-advanced-lesson-13-v1",
    "manakuru-middle-advanced-lesson-14-v1",
    "manakuru-middle-advanced-lesson-15-v1",
    "manakuru-middle-advanced-lesson-16-v1",
    "manakuru-middle-advanced-lesson-17-v1",
    "manakuru-middle-advanced-lesson-18-v1",
    "manakuru-middle-advanced-lesson-19-v1",
    "manakuru-middle-advanced-lesson-20-v2"
  ];
  const COURSE_COMPLETION_STORAGE_KEYS = new Set([
    ...MIDDLE_ADVANCED_LESSON_KEYS,
    "manakuru-yellow-course-math-probability-middle-high-completed-v3",
    "manakuru-trigonometry-course-completed-v1"
  ]);

  // STEP 4-B: authenticated cloud sync state.
  const CLOUD_META_PREFIX = "manakuru-yellow-cloud-sync-meta:v1:";
  const CLOUD_LOCAL_OWNER_KEY = "manakuru-yellow-cloud-local-owner:v1";
  const CLOUD_DATA_FORMAT = "manakuru-cloud-data";
  const CLOUD_DATA_VERSION = 1;
  const CLOUD_MAX_BYTES = 8 * 1024 * 1024;
  let cloudSyncUserId = "";
  let cloudSyncPromise = null;
  let cloudSyncTimer = null;
  let cloudSyncSuppressed = false;
  let pendingCloudConflict = null;
  let pendingCloudAccountSwitch = null;
  let cloudRealtimeChannel = null;
  let cloudRealtimeUserId = "";
  let cloudSyncAgain = false;
  // STEP 4-D: bounded retry + periodic reconciliation for missed Realtime events.
  const CLOUD_SYNC_RETRY_BASE_MS = 2500;
  const CLOUD_SYNC_RETRY_MAX_MS = 60000;
  const CLOUD_SYNC_RETRY_LIMIT = 7;
  const CLOUD_SYNC_RECONCILE_INTERVAL_MS = 60000;
  let cloudSyncRetryTimer = null;
  let cloudSyncRetryCount = 0;
  let cloudSyncLastSuccessAt = 0;
  let cloudSyncPeriodicTimer = null;
  let cloudDirtySince = 0;
  let cloudNoticeTimer = null;
  let cloudNoticeKind = "";
  let cloudNoticeMessage = "";
  function renderCloudNotice() {
    const node = $("mkCloudQuietNotice");
    if (!node) return;
    const attention = pendingCloudConflict || pendingCloudAccountSwitch || cloudNoticeKind === "error" || cloudNoticeKind === "warning";
    const offline = navigator.onLine === false && !!cloudSyncUserId;
    const message = pendingCloudAccountSwitch ? "アカウント切替の確認" : pendingCloudConflict ? "同期の確認が必要です" : offline ? "オフライン · 接続後に同期" : attention ? "同期を保留中 · 詳細を確認" : "";
    node.hidden = !message;
    node.textContent = message;
    node.title = cloudNoticeMessage;
  }
  function updateCloudNotice(message, kind) {
    cloudNoticeMessage = message || "";
    if (cloudNoticeTimer) clearTimeout(cloudNoticeTimer);
    cloudNoticeTimer = null;
    if (kind === "success" || !cloudSyncUserId) {
      cloudNoticeKind = "";
      renderCloudNotice();
    } else if (pendingCloudConflict || pendingCloudAccountSwitch) {
      cloudNoticeKind = "warning";
      renderCloudNotice();
    } else if (kind === "error" || kind === "warning") {
      // Do not flash a warning for brief network interruptions.
      cloudNoticeTimer = setTimeout(() => { cloudNoticeKind = kind; renderCloudNotice(); }, 5000);
    }
  }
  function flushPendingCloudSync() {
    if (!cloudSyncUserId || cloudSyncSuppressed || pendingCloudConflict || pendingCloudAccountSwitch || navigator.onLine === false) return;
    if (!cloudSyncTimer && !cloudDirtySince) return;
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = null;
    cloudDirtySince = 0;
    // Best effort only: browsers can terminate an in-flight request on close.
    runCloudSync("auto");
  }

  function showStatus(message, kind = "") {
    if (!status) return;
    status.textContent = message || "";
    status.className = "mk-account-status" + (kind ? ` is-${kind}` : "");
  }

  function renderRankingSummary(summary = rankingSummary) {
    if (!summary) return;
    const today = $("mkRankingTodayPoints");
    const week = $("mkRankingWeekPoints");
    const lifetime = $("mkRankingLifetimePoints");
    if (today) today.textContent = String(Math.max(0, Number(summary.today_points) || 0));
    if (week) week.textContent = String(Math.max(0, Number(summary.week_points) || 0));
    if (lifetime) lifetime.textContent = String(Math.max(0, Number(summary.lifetime_points) || 0));
    const toggle = $("mkRankingOptInToggle");
    if (toggle) toggle.checked = rankingOptIn;
    const statusEl = $("mkRankingParticipationStatus");
    if (statusEl) {
      statusEl.textContent = rankingOptIn
        ? "参加中です。学習ポイントが週間ランキングに反映されます。"
        : "不参加です。学習記録やクラウド同期には影響せず、ランキングには表示されません。";
    }
  }

  async function loadRankingSummary(userId) {
    const epoch=accountEpoch;
    if (!supabaseClient || !sameAccount(userId,epoch)) return null;
    if (rankingSummaryPromise) return rankingSummaryPromise;
    const request = rankingSummaryPromise = (async () => {
      const { data, error } = await supabaseClient.rpc("manakuru_get_my_learning_points");
      if (!sameAccount(userId,epoch)) return null;
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) throw new Error("RANKING_SUMMARY_EMPTY");
      rankingUserId = userId;
      rankingOptIn = row.ranking_opt_in === true;
      rankingSummary = {
        today_points: Number(row.today_points) || 0,
        week_points: Number(row.week_points) || 0,
        participation_points: Number(row.participation_points) || 0,
        lifetime_points: Number(row.lifetime_points) || 0
      };
      renderRankingSummary();
      if ($("mkRankingOptInToggle")) $("mkRankingOptInToggle").disabled=false;
      return rankingSummary;
    })();
    try { return await rankingSummaryPromise; }
    finally { if (rankingSummaryPromise===request) rankingSummaryPromise = null; }
  }

  function setLeaderboardStatus(message, kind = "") {
    const el = $("mkLeaderboardStatus");
    if (!el) return;
    el.textContent = message || "";
    el.className = "mk-leaderboard-status" + (kind ? ` is-${kind}` : "");
  }

  function renderLeaderboardRows(rows) {
    const list = $("mkLeaderboardList");
    if (!list) return;
    list.replaceChildren();
    if (!rows.length) {
      const empty = document.createElement("li");
      empty.className = "mk-leaderboard-empty";
      empty.textContent = "現在、ランキング参加者はいません。";
      list.appendChild(empty);
      return;
    }
    rows.forEach((row) => {
      const item = document.createElement("li");
      item.className = "mk-leaderboard-row" + (row.is_me === true ? " is-me" : "");
      const rank = document.createElement("span");
      rank.className = "mk-leaderboard-rank";
      const rankNumber = Math.max(0, Number(row.rank_number) || 0);
      rank.textContent = rankNumber <= 3 && rankNumber > 0
        ? ["🥇", "🥈", "🥉"][rankNumber - 1]
        : `${rankNumber}位`;
      const name = document.createElement("span");
      name.className = "mk-leaderboard-name";
      name.textContent = String(row.nickname || "ユーザー").slice(0, 24);
      const points = document.createElement("strong");
      points.className = "mk-leaderboard-points";
      points.textContent = `${Math.max(0, Number(row.points) || 0).toLocaleString("ja-JP")} pt`;
      item.append(rank, name, points);
      list.appendChild(item);
    });
  }

  async function loadLeaderboard(period = leaderboardPeriod) {
    if (!supabaseClient) return;
    const panel = $("mkLeaderboardPanel");
    if (!panel) return;
    leaderboardPeriod = period === "lifetime" ? "lifetime" : "weekly";
    const requestId = ++leaderboardRequestId;
    const periodButtons = panel.querySelectorAll("[data-leaderboard-period]");
    periodButtons.forEach((button) => {
      const active = button.dataset.leaderboardPeriod === leaderboardPeriod;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });
    const refreshButton = $("mkRefreshLeaderboardBtn");
    if (refreshButton) refreshButton.disabled = true;
    setLeaderboardStatus("ランキングを読み込んでいます…");
    const list = $("mkLeaderboardList");
    if (list) list.replaceChildren();
    try {
      const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
      if (sessionError) throw sessionError;
      if (!sessionData?.session) throw new Error("LOGIN_REQUIRED");
      const { data, error } = await supabaseClient.rpc("manakuru_get_learning_leaderboard", {
        p_period: leaderboardPeriod,
        p_limit: 80
      });
      if (error) throw error;
      if (requestId !== leaderboardRequestId) return;
      const rows = Array.isArray(data) ? data : (data ? [data] : []);
      renderLeaderboardRows(rows);
      const statusMessage = leaderboardPeriod === "weekly"
        ? "今週（月曜日〜日曜日）のランキングです。"
        : "これまでに獲得した累計ポイントのランキングです。";
      setLeaderboardStatus(`${statusMessage} ${rows.length}人を表示しています。`, "success");
      const note = $("mkLeaderboardNote");
      if (note) {
        note.textContent = rankingOptIn
          ? "あなたの行は黄色で表示されます。ランキング参加をOFFにすると、あなたの名前は表示されません。"
          : "現在あなたはランキング不参加です。参加設定をONにすると、あなたもランキングに表示されます。閲覧は引き続き可能です。";
      }
    } catch (error) {
      if (requestId !== leaderboardRequestId) return;
      console.error("Manakuru leaderboard load error:", error);
      const message = String(error?.message || "");
      if (message.includes("LOGIN_REQUIRED")) {
        setLeaderboardStatus("ランキングを見るにはログインしてください。", "error");
      } else if (message.includes("manakuru_get_learning_leaderboard") || message.includes("function") || message.includes("schema cache")) {
        setLeaderboardStatus("ランキング用SQLがまだ反映されていない可能性があります。STEP 5-A-3のSQLをSupabaseで実行してください。", "error");
      } else {
        setLeaderboardStatus("ランキングを取得できませんでした。通信状態とSupabaseの設定を確認してください。", "error");
      }
    } finally {
      if (requestId === leaderboardRequestId && refreshButton) refreshButton.disabled = false;
    }
  }

  function applyPointAwardResult(data) {
    const row = Array.isArray(data) ? data[0] : data;
    if (!row) return 0;
    const awarded = Math.max(0, Number(row.points_awarded) || 0);
    if (!rankingSummary) rankingSummary = { today_points: 0, week_points: 0, participation_points: 0, lifetime_points: 0 };
    if (awarded > 0) {
      rankingSummary.today_points += awarded;
      rankingSummary.week_points += awarded;
    }
    rankingSummary.participation_points = Math.max(0, Number(row.participation_points) || 0);
    rankingSummary.lifetime_points = Math.max(0, Number(row.lifetime_points) || 0);
    rankingOptIn = row.ranking_opt_in === true;
    renderRankingSummary();
    return awarded;
  }

  async function getCurrentRankingUser() {
    if (!supabaseClient) return null;
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    const session = data?.session;
    if (!session) return null;
    if (rankingUserId !== session.user.id || !rankingSummary) {
      await loadRankingSummary(session.user.id);
    }
    return rankingUserId===session.user.id && session.user.id===accountOwner ? session.user.id : null;
  }

  async function makeStableQuestionKey(pair) {
    if (!Array.isArray(pair) || pair.length < 2) throw new Error("RANKING_QUESTION_PAIR_INVALID");
    const sides = pair.slice(0, 2).map(value => String(value ?? "").normalize("NFKC").trim());
    if (!sides[0] || !sides[1]) throw new Error("RANKING_QUESTION_PAIR_EMPTY");
    // 出題方向を反転しても同じ問題として扱うため、2つの要素を並べ替えてハッシュ化。
    sides.sort((a, b) => a.localeCompare(b, "ja"));
    const bytes = new TextEncoder().encode(JSON.stringify(sides));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
  }

  // Never auto-credit the previous local library while the user chooses
  // which data to keep. A fresh, unclaimed device still works on first sign-in.
  function canAward(uid,epoch) {
    return sameAccount(uid,epoch) && rankingOptIn && canRecordStudyReward(uid);
  }

  // Formal MC and observatory progress are independent of leaderboard participation.
  // Check at event creation. Existing receipts stay bound to their original owner.
  function canRecordStudyReward(uid) {
    if (!uid || uid!==accountOwner || pendingCloudAccountSwitch) return false;
    try {
      const owner=localStorage.getItem(CLOUD_LOCAL_OWNER_KEY);
      return !owner || owner===uid;
    } catch { return false; }
  }

  async function awardQuestionPoints(pair, isCorrect) {
    try {
      const epoch=accountEpoch;
      const userId = await getCurrentRankingUser();
      if (!canAward(userId,epoch)) return null;
      const questionKey = await makeStableQuestionKey(pair);
      if (!canAward(userId,epoch)) return null;
      const { data, error } = await supabaseClient.rpc("manakuru_award_question_points", {
        p_question_key: questionKey,
        p_is_correct: isCorrect === true
      });
      if (error) throw error;
      if (!sameAccount(userId,epoch)) return null;
      applyPointAwardResult(data);
      return data;
    } catch (error) {
      console.warn("Manakuru ranking question point was not awarded:", error);
      return null;
    }
  }

  async function awardReviewCyclePoints(pair) {
    try {
      const epoch=accountEpoch;
      const userId = await getCurrentRankingUser();
      if (!canAward(userId,epoch)) return null;
      const questionKey = await makeStableQuestionKey(pair);
      if (!canAward(userId,epoch)) return null;
      const { data, error } = await supabaseClient.rpc("manakuru_award_review_cycle", {
        p_question_key: questionKey
      });
      if (error) throw error;
      if (!sameAccount(userId,epoch)) return null;
      applyPointAwardResult(data);
      return data;
    } catch (error) {
      console.warn("Manakuru ranking review point was not awarded:", error);
      return null;
    }
  }

  async function awardCourseCompletion(courseKey) {
    try {
      const epoch=accountEpoch;
      const userId = await getCurrentRankingUser();
      if (!canAward(userId,epoch)) return null;
      const { data, error } = await supabaseClient.rpc("manakuru_award_course_completion", {
        p_course_key: courseKey
      });
      if (error) throw error;
      if (!sameAccount(userId,epoch)) return null;
      applyPointAwardResult(data);
      return data;
    } catch (error) {
      console.warn("Manakuru ranking course completion point was not awarded:", error);
      return null;
    }
  }

  function readStoredArray(key) {
    try {
      const value = JSON.parse(localStorage.getItem(key) || "null");
      return Array.isArray(value) ? value : [];
    } catch (_) { return []; }
  }

  function isMiddleAdvancedCourseComplete() {
    return MIDDLE_ADVANCED_LESSON_KEYS.every(key => {
      try {
        const value = JSON.parse(localStorage.getItem(key) || "null");
        return value && value.done === true;
      } catch (_) { return false; }
    });
  }

  function getCompletedOfficialCourseKeys() {
    const completed = [];
    if (isMiddleAdvancedCourseComplete()) completed.push("manakuru-middle-math-advanced-v1");
    if (readStoredArray("manakuru-yellow-course-math-probability-middle-high-completed-v3").length >= 20) {
      completed.push("manakuru-probability-middle-high-v3");
    }
    if (readStoredArray("manakuru-trigonometry-course-completed-v1").length >= 24) {
      completed.push("manakuru-trigonometry-v1");
    }
    return completed;
  }

  async function checkCompletedOfficialCourses() {
    if (completedCourseCheckPromise) return completedCourseCheckPromise;
    const epoch=accountEpoch;
    const request = completedCourseCheckPromise = (async () => {
      const userId = await getCurrentRankingUser();
      if (!canAward(userId,epoch)) return;
      const keys = getCompletedOfficialCourseKeys();
      for (const courseKey of keys) {
        if (!sameAccount(userId,epoch)) return;
        await awardCourseCompletion(courseKey);
      }
      if (keys.length && sameAccount(userId,epoch)) await loadRankingSummary(userId);
    })();
    try { await completedCourseCheckPromise; }
    catch (error) { console.warn("Manakuru completed-course check failed:", error); }
    finally { if (completedCourseCheckPromise===request) completedCourseCheckPromise = null; }
  }

  window.MANAKURU_RANKING = Object.freeze({
    awardQuestion: awardQuestionPoints,
    awardReviewCycle: awardReviewCyclePoints,
    awardCourseCompletion,
    completedCourseKeys: getCompletedOfficialCourseKeys,
    questionDigest: makeStableQuestionKey,
    refresh: async () => {
      const userId = await getCurrentRankingUser();
      if (userId) await loadRankingSummary(userId);
      await checkCompletedOfficialCourses();
    }
  });

  function setBusy(form, busy) {
    if (!form) return;
    form.querySelectorAll("button[type='submit']").forEach((button) => {
      button.disabled = busy;
      if (busy) button.dataset.previousText = button.textContent;
      else if (button.dataset.previousText) {
        button.textContent = button.dataset.previousText;
        delete button.dataset.previousText;
      }
    });
  }

  function openModal() {
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    const firstInput = modal.querySelector("input:not([disabled]):not([type='hidden'])");
    window.setTimeout(() => firstInput?.focus(), 0);
    refreshAccount();
  }

  function closeModal() {
    // One-time plaintext recovery codes are discarded when the dialog is closed.
    discardCodes();
    modal.hidden = true;
    document.body.style.overflow = "";
    showStatus("");
  }

  function showTab(tab) {
    const isRegister = tab === "register";
    if (accountTabs) accountTabs.hidden = false;
    loginForm.hidden = isRegister;
    registerForm.hidden = !isRegister;
    recoveryForm.hidden = true;
    if (recoveryCodesPanel) recoveryCodesPanel.hidden = true;
    $("mkLoginTab").classList.toggle("is-active", !isRegister);
    $("mkRegisterTab").classList.toggle("is-active", isRegister);
    $("mkLoginTab").setAttribute("aria-selected", String(!isRegister));
    $("mkRegisterTab").setAttribute("aria-selected", String(isRegister));
    showStatus("");
  }

  function showRecoveryForm() {
    if (accountTabs) accountTabs.hidden = true;
    loginForm.hidden = true;
    registerForm.hidden = true;
    recoveryForm.hidden = false;
    if (recoveryCodesPanel) recoveryCodesPanel.hidden = true;
    showStatus("");
    $("mkRecoveryLoginId").value = $("mkLoginIdentifier").value.trim().toLowerCase();
    $("mkRecoveryLoginId").focus();
  }

  function getConfig() {
    const config = window.MANAKURU_SUPABASE_CONFIG || {};
    const url = String(config.url || "").trim();
    const key = String(config.publishableKey || "").trim();
    if (!url.startsWith("https://") || url.includes("YOUR_PROJECT_REF") ||
        !key.startsWith("sb_publishable_") || key.includes("REPLACE_WITH")) {
      return { error: "Supabaseの接続設定がまだ完了していません。supabase-config.jsにProject URLとPublishable Keyを設定してください。" };
    }
    return { url, key };
  }

  // STEP 5-D: Online Battle reuses the existing authenticated Supabase client.
  // This exposes only the public browser client and current user session; never expose service_role.
  window.MANAKURU_GET_SUPABASE_CLIENT = () => supabaseClient;

  function initSupabase() {
    if (authReady) return !supabaseClient;
    authReady = true;
    const config = getConfig();
    if (config.error) {
      showStatus(config.error, "error");
      return true;
    }
    if (!window.supabase?.createClient) {
      showStatus("認証ライブラリを読み込めませんでした。インターネット接続を確認してください。", "error");
      return true;
    }
    try {
      supabaseClient = window.supabase.createClient(config.url, config.key, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
          flowType: "pkce",
          storageKey: "manakuru-yellow-auth"
        }
      });
      supabaseClient.auth.onAuthStateChange((event,session) => {
        if (session?.user?.id || event==="SIGNED_OUT") changeOwner(session?.user?.id || "");
        window.setTimeout(refreshAccount, 0);
      });
      return false;
    } catch (error) {
      showStatus("Supabaseの初期化に失敗しました。接続設定を確認してください。", "error");
      console.error("Manakuru Supabase initialization error:", error);
      return true;
    }
  }

  let accountRead235=0;
  async function refreshAccount() {
    if (initSupabase()) return;
    let turn=++accountRead235;
    try {
      const { data, error } = await supabaseClient.auth.getSession();
      if(turn!==accountRead235)return;
      if (error) throw error;
      const session = data?.session;
      changeOwner(session?.user?.id || "");
      turn=accountRead235;
      window.dispatchEvent(new CustomEvent("manakuru-auth-state-changed", {
        detail: { userId: session?.user?.id || null }
      }));
      const showingCodes = recoveryCodesPanel && !recoveryCodesPanel.hidden;
      signedOut.hidden = !!session || !!showingCodes;
      signedIn.hidden = !session || !!showingCodes;
      if (!session) {
        cloudGeneration++;
        revisionRetries=0;
        const leaderboardPanel = $("mkLeaderboardPanel");
        if (leaderboardPanel) leaderboardPanel.hidden = true;
        stopCloudRealtimeSubscription();
        cloudSyncUserId = "";
        cloudDirtySince = 0;
        if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
        cloudSyncTimer = null;
        clearCloudSyncRetry(true);
        cloudSyncAgain = false;
        clearCloudConflict();
        clearCloudAccountSwitch();
        cloudSyncStatus("ログインすると学習データを同期します。");
        return;
      }

      if (cloudSyncUserId !== session.user.id) {
        cloudGeneration++; revisionRetries=0;
        clearCloudConflict();clearCloudAccountSwitch();
        cloudSyncStatus("ログイン状態を確認しています。","success");
        if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
        cloudSyncTimer = null;
        clearCloudSyncRetry(true);
        cloudSyncAgain = false;
        stopCloudRealtimeSubscription();
        cloudDirtySince = 0;
        cloudSyncUserId = session.user.id;
        startCloudRealtimeSubscription(session.user.id);
        queueCloudSync(250, "login");
      } else if (!cloudRealtimeChannel || cloudRealtimeUserId !== session.user.id) {
        startCloudRealtimeSubscription(session.user.id);
      }

      const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("user_id,login_id,nickname")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if(turn!==accountRead235 || cloudSyncUserId!==session.user.id)return;
      if(profile && profile.user_id!==session.user.id) throw Error("PROFILE_OWNER_MISMATCH");
      if (profileError) throw profileError;
      $("mkAccountNickname").textContent = profile?.nickname || "ログイン中";
      $("mkAccountLoginId").textContent = profile?.login_id ? `ID：${profile.login_id}` : "プロフィールを確認できません";
      try {
        await loadRankingSummary(session.user.id);
        if (turn===accountRead235 && rankingOptIn) checkCompletedOfficialCourses();
      } catch (rankingError) {
        if (turn!==accountRead235) return;
        console.warn("Manakuru ranking summary could not be loaded:", rankingError);
        const rankingStatus = $("mkRankingParticipationStatus");
        if (rankingStatus) rankingStatus.textContent = "ポイント情報を読み込めませんでした。通信状態を確認してください。";
      }

    } catch (error) {
      if (turn!==accountRead235) return;
      console.error("Manakuru account status error:", error);
      showStatus("アカウント情報を取得できませんでした。通信状態とデータベース設定を確認してください。", "error");
    }
  }

  async function issueCodesForCurrentAccount(uid) {
    const epoch=accountEpoch, ticket=++codesRequest;
    const valid=()=>sameAccount(uid,epoch) && !modal.hidden && ticket===codesRequest;
    if (!valid()) return;
    try {
      const codes=await requestNewRecoveryCodes();
      if (!valid()) return;
      const {data,error}=await supabaseClient.auth.getSession();
      if (!valid()) return;
      if (error || data?.session?.user?.id!==uid) throw Error("RECOVERY_OWNER_CHANGED");
      showRecoveryCodes(codes);
    } catch (error) {
      if (valid()) throw error;
    }
  }

  async function requestNewRecoveryCodes() {
    const { data, error } = await supabaseClient.functions.invoke("account-recovery", {
      body: { action: "issue" }
    });
    if (error) throw error;
    if (!Array.isArray(data?.codes) || data.codes.length !== 10 || data.codes.some(code => typeof code !== "string")) {
      throw new Error("RECOVERY_CODES_RESPONSE_INVALID");
    }
    return data.codes;
  }

  function showRecoveryCodes(codes) {
    displayedRecoveryCodes = [...codes];
    const list = $("mkRecoveryCodesList");
    list.replaceChildren();
    displayedRecoveryCodes.forEach((code) => {
      const item = document.createElement("li");
      const codeText = document.createElement("code");
      codeText.textContent = code;
      item.appendChild(codeText);
      list.appendChild(item);
    });
    if (accountTabs) accountTabs.hidden = true;
    loginForm.hidden = true;
    registerForm.hidden = true;
    recoveryForm.hidden = true;
    signedOut.hidden = true;
    signedIn.hidden = true;
    recoveryCodesPanel.hidden = false;
    showStatus("");
    $("mkRecoveryCodesCopyBtn").focus();
  }

  async function copyRecoveryCodes() {
    if (!displayedRecoveryCodes.length) return;
    const ticket=codesRequest;
    const text = displayedRecoveryCodes.join("\n");
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const temporary = document.createElement("textarea");
        temporary.value = text;
        temporary.style.position = "fixed";
        temporary.style.opacity = "0";
        document.body.appendChild(temporary);
        temporary.select();
        let copied;
        try { copied = document.execCommand("copy"); }
        finally { temporary.remove(); }
        if (!copied) throw new Error("CLIPBOARD_NOT_AVAILABLE");
      }
      if (ticket!==codesRequest) return;
      showStatus("復旧コード10個をコピーしました。安全な場所に保管してください。", "success");
    } catch (error) {
      if (ticket!==codesRequest) return;
      console.warn("Recovery code copy failed:", error);
      showStatus("自動コピーできませんでした。コードを1つずつ選択して保管してください。", "error");
    }
  }

  function readLocalCloudOwner() {
    try { return localStorage.getItem(CLOUD_LOCAL_OWNER_KEY) || ""; }
    catch (_) { return ""; }
  }

  function writeLocalCloudOwner(userId) {
    if (!userId) return;
    localStorage.setItem(CLOUD_LOCAL_OWNER_KEY, userId);
  }

  function clearCloudAccountSwitch() {
    pendingCloudAccountSwitch = null;
    const panel = $("mkCloudAccountSwitch");
    if (panel) panel.hidden = true;
  }

  function setCloudAccountSwitch(userId, remoteRow) {
    pendingCloudAccountSwitch = { userId, remote: remoteRow || null, owner:readLocalCloudOwner() };
    const panel = $("mkCloudAccountSwitch");
    if (panel) panel.hidden = false;
    clearCloudConflict();
    cloudSyncStatus("学習データの切り替え先を選んでください。", "warning");
  }

  function cloudSyncStatus(message, kind = "") {
    updateCloudNotice(message, kind);
    const node = $("mkCloudSyncStatus");
    if (!node) return;
    node.textContent = message || "";
    node.className = "mk-cloud-sync-status" + (kind ? ` is-${kind}` : "");
  }

  function setCloudConflict(conflict) {
    pendingCloudConflict = conflict;
    const panel = $("mkCloudSyncConflict");
    if (panel) panel.hidden = !conflict;
    const title=conflict?.parts?.join("・")||"学習記録";
    cloudSyncStatus(title+"に違いがあります。両方のデータを残しています。","warning");
    const summary=$("mkCloudCompare235");
    if(summary) {
      const fmt=entries=>{
        const prefix=getCloudBridge().prefix,uid=conflict.userId;
        const decks=JSON.parse(entries[prefix+":decks"]||"[]");
        const keys=Object.keys(entries), c=keys.find(k=>rules.scope(k,uid)==="companion");
        const xp=c?Object.values(JSON.parse(entries[c]).owned).reduce((sum,v)=>sum+v.xp,0):0;
        const lessons=keys.filter(k=>rules.scope(k,uid)==="lesson").length;
        const scores=keys.filter(k=>rules.scope(k,uid)==="test").length;
        const count=decks.reduce((sum,deck)=>{
          const items=JSON.parse(entries[prefix+":stats:"+deck.id]||"null")?.items||{};
          return sum+Object.values(items).reduce((n,v)=>n+(Number(v.correct)||0)+(Number(v.wrong)||0),0);
        },0);
        return [decks.length+"冊",count.toLocaleString("ja-JP")+"回",xp.toLocaleString("ja-JP")+" XP",lessons+"単元",scores+"件"];
      };
      try {
        const here=fmt(getCloudBridge().collect(conflict.userId));
        const there=fmt(validateCloudSnapshot(conflict.remote.data,conflict.userId).entries);
        summary.replaceChildren();
        const table=document.createElement("table");
        [["項目","端末","クラウド"],...["問題集","回答合計","育成合計","対話授業","テスト記録"].map((label,i)=>[label,here[i],there[i]])].forEach((cells,i)=>{
          const row=table.insertRow();
          cells.forEach((value,j)=>{
            const cell=document.createElement(i&&j?"td":"th");
            if(!i||!j)cell.scope=i?"row":"col";
            cell.textContent=value;row.append(cell);
          });
        });
        summary.append(table);
      } catch {summary.textContent="記録の内訳を確認できません。上書きは保留してください。";}
    }
  }

  function clearCloudConflict() {
    pendingCloudConflict = null;
    $("mkCloudCompare235")?.replaceChildren();
    const panel = $("mkCloudSyncConflict");
    if (panel) panel.hidden = true;
  }

  function getCloudBridge() {
    const bridge = window.MANAKURU_CLOUD_DATA_BRIDGE;
    if (!bridge || typeof bridge.collect !== "function" || typeof bridge.replace !== "function") {
      throw new Error("CLOUD_DATA_BRIDGE_NOT_READY");
    }
    return bridge;
  }

  function isCloudStorageKey(key) {
    // Storage hooks must never break the app's normal local save operation.
    const bridge = window.MANAKURU_CLOUD_DATA_BRIDGE;
    if (!bridge || typeof bridge.isCloudKey !== "function") return false;
    try { return bridge.isCloudKey(String(key),cloudSyncUserId); }
    catch (error) {
      console.warn("Manakuru cloud storage-key check warning:", error);
      return false;
    }
  }

  function cloudSnapshot(entries) {
    if (!entries || typeof entries !== "object" || Array.isArray(entries)) throw new Error("クラウドへ保存するデータの形式が正しくありません。");
    const sorted = Object.fromEntries(Object.entries(entries).sort(([a], [b]) => a.localeCompare(b)));
    return { format: CLOUD_DATA_FORMAT, version: CLOUD_DATA_VERSION, entries: sorted };
  }

  function validateCloudSnapshot(value,uid) {
    if (!value || typeof value !== "object" || Array.isArray(value) || value.format !== CLOUD_DATA_FORMAT || Number(value.version) !== CLOUD_DATA_VERSION || !value.entries || typeof value.entries !== "object" || Array.isArray(value.entries)) {
      throw new Error("クラウドに保存されたデータの形式が対応していません。");
    }
    const bridge = getCloudBridge();
    if(uid&&bridge.translate) value={...value,entries:bridge.translate(value.entries)};
    for (const [key, entry] of Object.entries(value.entries)) {
      if (!bridge.isCloudKey(key,uid) || typeof entry !== "string") throw new Error("クラウドデータに不正な保存項目が含まれています。");
    }
    for (const [key, entry] of Object.entries(value.entries)) {
      if(uid) {
        rules.validate(key,entry,uid);
        if(key===bridge.prefix+":decks"){
          const decks=JSON.parse(entry);
          if(!Array.isArray(decks)||decks.some(d=>!d||typeof d.id!=="string"||typeof d.words!=="string")||
            new Set(decks.map(d=>d.id)).size!==decks.length)throw Error("問題集の形式を確認できないため上書きを中止しました。");
        }
      }
      if (key.endsWith(":progression-v1")) {
        const xp = JSON.parse(entry);
        const valid = n => Number.isSafeInteger(n) && n >= 0;
        if (!xp || xp.version !== 1 || !valid(xp.total) || !valid(xp.legacy) || xp.legacy > xp.total ||
            !Array.isArray(xp.courses) || !xp.courses.every(k => typeof k === "string") ||
            !xp.daily || typeof xp.daily !== "object" || Array.isArray(xp.daily) ||
            (xp.coin !== undefined && (!valid(xp.coin) || !valid(xp.coinLegacy) || xp.coinLegacy > xp.coin))) {
          throw new Error("クラウドのXP・仮MCの形式が不正です。端末データは保持しました。");
        }
      }
    }
    return cloudSnapshot(value.entries);
  }

  async function cloudDigest(snapshot) {
    if (!window.crypto?.subtle) throw new Error("このブラウザーでは安全な同期確認を利用できません。HTTPSで開いてください。");
    const bytes = new TextEncoder().encode(JSON.stringify(snapshot));
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    return Array.from(new Uint8Array(digest), value => value.toString(16).padStart(2, "0")).join("");
  }

  const pendingKey = uid => "manakuru-yellow-pending-save:v235:"+uid;
  const rules=window.ManakuruSync235;
  let cloudGeneration=0;
  let revisionRetries=0;
  function revision(n) {
    const value=Number(n);
    if(!Number.isSafeInteger(value)||value<1)throw Error("同期の版番号を確認できません。上書きを停止しました。");
    return value;
  }
  function readCloudSyncMeta(uid) {
    const raw=localStorage.getItem(CLOUD_META_PREFIX+uid);
    if(!raw)return null;
    const m=JSON.parse(raw);
    if(m?.version!==1||!/^[0-9a-f]{64}$/.test(m.digest))throw Error("前回の同期記録を読み取れません。");
    revision(m.revision);
    if(m.scope && m.scope!==getCloudBridge().prefix)return null;
    if(m.groups && (!Object.hasOwn(m,"groups")||Array.isArray(m.groups)||typeof m.groups!=="object"||
      Object.entries(m.groups).some(([k,h])=>(k!=="library"&&!rules.scope(k,uid))||!/^[0-9a-f]{64}$/.test(h))))throw Error("前回の同期記録の形式が不正です。");
    return m;
  }
  async function info(snapshot,uid){
    const part=await rules.describe(snapshot.entries,uid,getCloudBridge().prefix,cloudDigest);
    return {...part,snapshot,digest:await cloudDigest(snapshot)};
  }
  function acknowledge(uid,rev,record) {
    const m={version:1,scope:getCloudBridge().prefix,revision:revision(rev),digest:record.digest,groups:record.hashes,syncedAt:Date.now()};
    const last=readCloudSyncMeta(uid);
    if(readLocalCloudOwner()!==uid)writeLocalCloudOwner(uid);
    if(!last||last.revision!==m.revision||last.digest!==m.digest||!last.groups){
      localStorage.setItem(CLOUD_META_PREFIX+uid,JSON.stringify(m));
    }
    localStorage.removeItem(pendingKey(uid));
    clearCloudAccountSwitch();clearCloudConflict();
    revisionRetries=0;
    cloudSyncLastSuccessAt=Date.now();
    clearCloudSyncRetry(true);
    cloudSyncStatus("同期済み · "+new Date().toLocaleTimeString("ja-JP",{hour:"2-digit",minute:"2-digit"}),"success");
  }
  function bounded235(request) {
    return request?.abortSignal&&window.AbortSignal?.timeout?request.abortSignal(AbortSignal.timeout(18000)):request;
  }
  async function fetchCloudRow(userId) {
    const { data, error } = await bounded235(supabaseClient.from("manakuru_user_cloud_data")
        .select("user_id,data,revision,updated_at").eq("user_id",userId)).maybeSingle();
    if (error) throw error;
    if(data && data.user_id!==userId)throw Error("学習記録のアカウントを確認できないため、同期を停止しました。");
    if(data)revision(data.revision);
    return data||null;
  }
  function changed(){
    return Object.assign(Error("新しい変更を確認しています。"),{code:"MK_SYNC_CHANGED"});
  }
  function beginCloudCheck(userId) {
    const owner=localStorage.getItem(CLOUD_LOCAL_OWNER_KEY), generation=cloudGeneration;
    const meta=localStorage.getItem(CLOUD_META_PREFIX+userId);
    const bridge=getCloudBridge();
    if(!rules||!bridge.prefix)throw Error("同期の更新を読み込めません。ページを再読み込みしてください。");
    const snapshot=cloudSnapshot(bridge.collect(userId));
    const original=JSON.stringify(snapshot.entries);
    function same(){
      if(generation!==cloudGeneration||accountOwner!==userId||cloudSyncUserId!==userId||
          localStorage.getItem(CLOUD_LOCAL_OWNER_KEY)!==owner||localStorage.getItem(CLOUD_META_PREFIX+userId)!==meta)throw changed();
      return !bridge.editing()&&JSON.stringify(cloudSnapshot(bridge.collect(userId)).entries)===original;
    }
    async function check(allowNewer=false) {
      const {data,error}=await supabaseClient.auth.getSession();
      if(error)throw error;
      if(data?.session?.user?.id!==userId)throw changed();
      const match=same();
      if(!match&&!allowNewer)throw changed();
      return match;
    }
    return {snapshot,check,same};
  }
  function install(uid,snapshot) {
    cloudSyncSuppressed=true;
    try {getCloudBridge().replace(snapshot.entries,uid);}
    finally {cloudSyncSuppressed=false;}
    window.dispatchEvent(new Event("manakuru-cloud-applied"));
  }
  function conflict(uid,row,ids=[]) {
    const parts=[...new Set(ids.map(k=>({companion:"相棒",lesson:"受講記録",test:"習熟度"}[rules.scope(k,uid)]||"問題集・学習記録")))];
    setCloudConflict({userId:uid,remote:row,parts});
  }
  async function saveCloudSnapshot(uid,snapshot,expected,guard,resetLocal=false) {
    validateCloudSnapshot(snapshot,uid);
    if(new TextEncoder().encode(JSON.stringify(snapshot)).byteLength>CLOUD_MAX_BYTES)
      throw Error("クラウド保存上限の8MiBを超えました。端末のデータを保護してください。");
    const record=await info(snapshot,uid);
    await guard.check();
    // Write intent before RPC. Recover a lost acknowledgement only for the exact sent snapshot.
    if(!resetLocal&&(!readLocalCloudOwner()||readLocalCloudOwner()===uid)){
      localStorage.setItem(pendingKey(uid),JSON.stringify({digest:record.digest,expected,scope:getCloudBridge().prefix}));
    }
    const {data,error}=await bounded235(supabaseClient.rpc("manakuru_save_cloud_data",{p_data:snapshot,p_expected_revision:expected}));
    if(error)throw error;
    const result=Array.isArray(data)?data[0]:data;
    if(!result||typeof result.result_saved!=="boolean")throw Error("クラウド保存結果を確認できませんでした。");
    if(!result.result_saved){
      const latest=await fetchCloudRow(uid);
      await guard.check();
      if(!latest)throw Error("クラウドの版を確認できません。");
      if(!pendingCloudAccountSwitch&&!pendingCloudConflict&&revisionRetries++<2)throw changed();
      if(pendingCloudAccountSwitch)setCloudAccountSwitch(uid,latest);
      else conflict(uid,latest);
      return false;
    }
    if(revision(result.result_revision)<=expected)throw Error("保存後の版を確認できません。");
    // A successful upload is a common ancestor even if the next answer is already local.
    const match=await guard.check(!resetLocal);
    if(resetLocal)install(uid,snapshot);
    acknowledge(uid,result.result_revision,record);
    if(!match){cloudSyncAgain=true;cloudSyncStatus("続きの学習記録を保存しています…");}
    return true;
  }
  async function applyRemoteSnapshot(uid,row,guard){
    const snapshot=validateCloudSnapshot(row.data,uid);
    const record=await info(snapshot,uid);
    await guard.check();
    install(uid,snapshot);
    acknowledge(uid,row.revision,record);
  }
  async function syncCloudCore(mode="auto"){
    if(initSupabase())return;
    const {data,error}=await supabaseClient.auth.getSession();
    if(error)throw error;
    const uid=data?.session?.user?.id;
    if(!uid||cloudSyncUserId!==uid||accountOwner!==uid){
      window.setTimeout(refreshAccount,0);
      cloudSyncStatus("ログイン状態を確認しています。");
      return;
    }
    // Claim the unscoped library before the first network wait, including offline retries.
    if(!readLocalCloudOwner())writeLocalCloudOwner(uid);
    const guard=beginCloudCheck(uid),owner=readLocalCloudOwner();
    const row=await fetchCloudRow(uid);
    await guard.check();
    if(owner&&owner!==uid){setCloudAccountSwitch(uid,row);return;}
    if(mode==="use-cloud"||mode==="use-local"){
      if(!row||pendingCloudConflict?.userId!==uid||pendingCloudConflict.remote.revision!==row.revision){
        if(row)conflict(uid,row);
        throw Error("選択後に保存状態が変化しました。もう一度内容を確認してください。");
      }
      if(mode==="use-cloud")await applyRemoteSnapshot(uid,row,guard);
      else await saveCloudSnapshot(uid,guard.snapshot,revision(row.revision),guard);
      return;
    }
    if(!getCloudBridge().canRead())throw Error("端末の保存状態を確認してください。自動上書きを一時停止しました。");
    const meta=readCloudSyncMeta(uid);
    const local=await info(validateCloudSnapshot(guard.snapshot,uid),uid);
    if(!row){
      if(meta)throw Error("以前のクラウド記録が見つからないため、再保存を保留しました。");
      return saveCloudSnapshot(uid,guard.snapshot,0,guard);
    }
    const remote=await info(validateCloudSnapshot(row.data,uid),uid);
    const rev=revision(row.revision);
    const pending=JSON.parse(localStorage.getItem(pendingKey(uid))||"null");
    let base=meta?.groups;
    if(pending?.scope===getCloudBridge().prefix&&pending?.digest===remote.digest&&rev>pending.expected&&(!meta||meta.revision<=pending.expected)){
      base=remote.hashes;
    }else if(meta&&!base){
      // v234 recorded one digest and had no companion or modern course keys.
      const [a,b]=await Promise.all([local,remote].map(p=>cloudDigest(cloudSnapshot(p.old))));
      const known=meta.digest===b?remote:meta.digest===a?local:null;
      base=known?.hashes.library?{library:known.hashes.library}:{};
    }
    await guard.check();
    if(meta&&rev<meta.revision)throw Error("クラウドの版が前回より古いため、同期を保留しました。");
    if(local.digest===remote.digest){acknowledge(uid,rev,remote);return;}
    const plan=rules.reconcile(local,remote,base,uid);
    if(plan.conflicts){conflict(uid,row,plan.conflicts);return;}
    const combined=cloudSnapshot(plan.entries);
    const target=await info(combined,uid);
    const identical=(a,b)=>Object.keys(a).length===Object.keys(b).length&&Object.entries(a).every(([k,v])=>b[k]===v);
    await guard.check();
    // Never turn a missing set of study records into an unattended mass deletion.
    if((base?.library&&!target.hashes.library)||Object.keys(base||{}).some(k=>rules.scope(k,uid)&&!target.hashes[k])){
      conflict(uid,row);return;
    }
    const pull=!identical(target.hashes,local.hashes);
    const push=!identical(target.hashes,remote.hashes);
    if(!pull&&!push){acknowledge(uid,rev,remote);return;}
    if(pull){
      install(uid,combined);
      // The remote content is the common base. Any local-only additions still need a CAS upload.
      acknowledge(uid,rev,remote);
      if(push){cloudSyncAgain=true;cloudSyncStatus("端末に残っている続きの記録を同期しています…");}
      return;
    }
    return saveCloudSnapshot(uid,guard.snapshot,rev,guard);
  }

  function clearCloudSyncRetry(resetCount = false) {
    if (cloudSyncRetryTimer) clearTimeout(cloudSyncRetryTimer);
    cloudSyncRetryTimer = null;
    if (resetCount) cloudSyncRetryCount = 0;
  }

  function isRetryableCloudSyncError(error) {
    const status = Number(error?.status || error?.context?.status || error?.cause?.status || 0);
    if (status === 408 || status === 425 || status === 429 || status >= 500) return true;
    if (navigator.onLine === false) return true;
    if (error?.name==="AbortError"||error?.name==="TimeoutError") return true;
    const message = [error?.message, error?.details, error?.hint, error?.cause?.message]
      .filter(Boolean).join(" ");
    return /failed to fetch|fetch failed|network|timeout|timed out|connection|load failed|temporar|gateway|service unavailable|aborted/i.test(message);
  }

  function scheduleCloudSyncRetry(error) {
    if (!cloudSyncUserId || pendingCloudConflict || pendingCloudAccountSwitch || cloudSyncRetryTimer) return;
    if (!isRetryableCloudSyncError(error)) return;
    if (cloudSyncRetryCount >= CLOUD_SYNC_RETRY_LIMIT) {
      cloudSyncStatus("通信が復旧しません。接続を確認してから「今すぐ同期」を押してください。", "error");
      return;
    }
    const exponent = Math.min(cloudSyncRetryCount, 5);
    const baseDelay = Math.min(CLOUD_SYNC_RETRY_BASE_MS * (2 ** exponent), CLOUD_SYNC_RETRY_MAX_MS);
    const delay = Math.round(baseDelay * (0.85 + Math.random() * 0.3));
    cloudSyncRetryCount += 1;
    cloudSyncStatus(`通信を再確認しています。約${Math.max(1, Math.round(delay / 1000))}秒後に再試行します（${cloudSyncRetryCount}/${CLOUD_SYNC_RETRY_LIMIT}）。`,cloudSyncRetryCount>=3?"warning":"");
    cloudSyncRetryTimer = setTimeout(() => {
      cloudSyncRetryTimer = null;
      if (!cloudSyncUserId || pendingCloudConflict || pendingCloudAccountSwitch || navigator.onLine === false) return;
      runCloudSync("auto");
    }, delay);
  }

  async function runCloudSync(mode = "auto") {
    if (cloudSyncPromise) {
      // A Realtime event can arrive while a sync is in progress. Do not lose it;
      // perform one more comparison after the current request finishes.
      if (mode === "auto") cloudSyncAgain = true;
      return cloudSyncPromise;
    }
    const switching=mode==="switch-cloud" || mode==="switch-local";
    const pending=switching ? pendingCloudAccountSwitch : null;
    if(switching && !pending)return;
    const choices=[$("mkCloudSwitchToThisAccountBtn"),$("mkCloudAdoptLocalForThisAccountBtn")].filter(Boolean);
    const button = $("mkCloudSyncNowBtn");
    if(!cloudSyncUserId)return;
    if(mode==="auto"&&(pendingCloudConflict||pendingCloudAccountSwitch||navigator.onLine===false))return;
    if (mode === "manual") {revisionRetries=0;clearCloudSyncRetry(true);}
    if(button)button.disabled=true;
    for(const choice of choices)choice.disabled=true;
    cloudSyncStatus("学習データを確認・同期しています…");
    const generation=cloudGeneration;
    const run=()=>{
      if(generation!==cloudGeneration)return;
      if(!switching)return syncCloudCore(mode);
      if(pending!==pendingCloudAccountSwitch)return;
      return handleCloudAccountSwitch(mode==="switch-cloud"?"use-cloud":"use-local",pending);
    };
    cloudSyncPromise=Promise.resolve().then(()=>navigator.locks?.request?
      navigator.locks.request("manakuru-cloud:"+cloudSyncUserId,run):run())
      .catch(error=>{
        if(generation!==cloudGeneration)return;
        if(error?.code==="MK_SYNC_CHANGED"){
          if((mode==="auto"||mode==="manual")&&!pendingCloudConflict&&!pendingCloudAccountSwitch){
            cloudSyncStatus("新しい学習記録を続けて同期します。");
            cloudSyncAgain=true;
          }else cloudSyncStatus("確認中にデータが変わりました。再度ご確認ください。","warning");
          return;
        }
        if(isRetryableCloudSyncError(error)&&(mode==="auto"||mode==="manual")&&!pendingCloudConflict&&!pendingCloudAccountSwitch){
          scheduleCloudSyncRetry(error);
        }else{
          const detail=error?.name==="QuotaExceededError"?"端末の空き容量を確認してください。":String(error?.message||"通信状態を確認してください。");
          cloudSyncStatus("同期を保留しました。"+detail,"error");
        }
      })
      .finally(() => {
        cloudSyncPromise = null;
        if (button) button.disabled = false;
        for(const choice of choices)choice.disabled=false;
        if (cloudSyncAgain) {
          cloudSyncAgain = false;
          queueCloudSync(250, "queued-change");
        }
      });
    return cloudSyncPromise;
  }

  // Realtime is optional; polling remains available if the publication is disabled.
  function stopCloudRealtimeSubscription() {
    const channel = cloudRealtimeChannel;
    cloudRealtimeChannel = null;
    cloudRealtimeUserId = "";
    if (channel) {
      try { Promise.resolve(supabaseClient.removeChannel(channel)).catch(() => {}); }
      catch (_) {}
    }
  }

  function startCloudRealtimeSubscription(userId) {
    stopCloudRealtimeSubscription();
    if (!userId || typeof supabaseClient?.channel !== "function") return;
    try {
      const channel = supabaseClient.channel("mk-cloud-" + userId);
      cloudRealtimeChannel = channel;
      cloudRealtimeUserId = userId;
      channel.on("postgres_changes", { event: "*", schema: "public", table: "manakuru_user_cloud_data", filter: "user_id=eq." + userId }, () => {
        if (cloudRealtimeChannel === channel && cloudSyncUserId === userId) queueCloudSync(300, "realtime");
      }).subscribe(status => {
        if (cloudRealtimeChannel === channel && cloudSyncUserId === userId && status === "SUBSCRIBED") queueCloudSync(300, "realtime-ready");
      });
    } catch (_) { stopCloudRealtimeSubscription(); }
  }

  function queueCloudSync(delay = 800, reason = "change") {
    if (!cloudSyncUserId || cloudSyncSuppressed || pendingCloudConflict || pendingCloudAccountSwitch || navigator.onLine === false) return;
    // A fresh local change or a newly available connection should trigger a fresh attempt,
    // rather than waiting for an older backoff timer.
    if (cloudSyncRetryTimer && reason !== "network-online" && reason !== "login") return;
    if (!cloudDirtySince) cloudDirtySince = Date.now();
    if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
    cloudSyncTimer = setTimeout(() => {
      cloudSyncTimer = null;
      cloudDirtySince = 0;
      runCloudSync("auto");
    }, Math.min(Math.max(0, Number(delay) || 0), Math.max(0, 3000 - (Date.now() - cloudDirtySince))));
  }

  function installCloudSyncWatchers() {
    if (window.__manakuruCloudSyncWatchersInstalled) return;
    window.__manakuruCloudSyncWatchersInstalled = true;
    const originalSetItem = Storage.prototype.setItem;
    const originalRemoveItem = Storage.prototype.removeItem;
    Storage.prototype.setItem = function(key, value) {
      const tracked=this===localStorage&&isCloudStorageKey(key);
      const before=tracked?this.getItem(key):null;
      const result = originalSetItem.call(this, key, value);
      if (tracked && before!==String(value)) queueCloudSync();
      return result;
    };
    Storage.prototype.removeItem = function(key) {
      const result = originalRemoveItem.call(this, key);
      if (this === localStorage && isCloudStorageKey(key)) queueCloudSync();
      return result;
    };
    window.addEventListener("manakuru-local-data-changed", () => queueCloudSync(500, "bulk-change"));
    // Separate official-course pages share localStorage but do not load account-auth.js.
    // Their writes are detected by an already-open main-app tab through the storage event.
    window.addEventListener("storage", (event) => {
      let isLocalStorage = false;
      try { isLocalStorage = event.storageArea === localStorage; } catch (_) {}
      if (!isLocalStorage) return;
      if (event.key === null || isCloudStorageKey(event.key)) queueCloudSync(700, "other-tab");
    });
    $("mkCloudQuietNotice")?.addEventListener("click", ()=>{
      openModal();
      setTimeout(()=>$("mkCloudSyncBox")?.scrollIntoView({block:"center"}),100);
    });
    window.addEventListener("offline", renderCloudNotice);
    window.addEventListener("pagehide", flushPendingCloudSync);
    window.addEventListener("online", () => {
      renderCloudNotice();
      clearCloudSyncRetry(true);
      queueCloudSync(300, "network-online");
    });
    window.addEventListener("focus", () => {
      if (document.visibilityState === "visible") queueCloudSync(500, "window-focus");
    });
    document.addEventListener("visibilitychange", () => {
      if (document.visibilityState === "visible") queueCloudSync(300, "app-visible");
      else flushPendingCloudSync();
    });
    window.addEventListener("pageshow", () => {
      if (document.visibilityState === "visible") queueCloudSync(300, "page-show");
    });

    // Realtime is the fast path; this low-frequency check is the safety net for missed
    // notifications, sleeping phones, suspended tabs, and temporary channel disconnects.
    if (!cloudSyncPeriodicTimer) {
      cloudSyncPeriodicTimer = setInterval(() => {
        if (!cloudSyncUserId || navigator.onLine === false || document.visibilityState !== "visible" || pendingCloudConflict || pendingCloudAccountSwitch || cloudSyncPromise) return;
        if (Date.now() - cloudSyncLastSuccessAt >= CLOUD_SYNC_RECONCILE_INTERVAL_MS) {
          queueCloudSync(0, "periodic-reconcile");
        }
      }, CLOUD_SYNC_RECONCILE_INTERVAL_MS);
    }
  }

  async function handleCloudAccountSwitch(choice,pending) {
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    const userId = sessionData?.session?.user?.id;
    if (pending!==pendingCloudAccountSwitch) return;
    if (!userId || userId !== pending.userId || userId!==accountOwner ||
        userId!==cloudSyncUserId || pending.owner!==readLocalCloudOwner()) {
      clearCloudAccountSwitch();
      cloudSyncStatus("ログイン状態が変わりました。もう一度同期してください。", "warning");
      return;
    }

    const guard = beginCloudCheck(userId);
    const latestRemote = await fetchCloudRow(userId);
    await guard.check();
    if(pending!==pendingCloudAccountSwitch||latestRemote?.revision!==pending.remote?.revision){
      if(pending===pendingCloudAccountSwitch)setCloudAccountSwitch(userId,latestRemote);
      return;
    }
    const incoming=latestRemote?validateCloudSnapshot(latestRemote.data,userId):cloudSnapshot({});
    // Switching the shared library must not transfer another account's scoped data.
    const own=entries=>Object.fromEntries(Object.entries(entries).filter(([k])=>rules.scope(k,userId)));
    const here=own(guard.snapshot.entries),there=own(incoming.entries);
    const together=choice==="use-cloud"?{...here,...there}:{...there,...here};
    cloudSyncStatus("引き継ぎ方法を選んでください。","warning");
    if (choice === "use-cloud") {
      if (!window.confirm("この端末には別アカウントのデータが残っています。現在の端末データを復元ポイントに保護したうえで、今回ログインしたアカウントのクラウドデータへ切り替えます。クラウドにデータがない場合は、この端末の学習データを空にします。続けますか？")) return;
      if (latestRemote) {
        const record=await info(incoming,userId);
        const target=validateCloudSnapshot(cloudSnapshot({...incoming.entries,...together}),userId);
        await guard.check();
        install(userId,target);
        acknowledge(userId,latestRemote.revision,record);
        queueCloudSync(350,"account-loaded");
      } else {
        const emptySnapshot = cloudSnapshot(together);
        const saved = await saveCloudSnapshot(userId, emptySnapshot, 0, guard, true);
        if (!saved) return;
      }
      cloudSyncStatus("このアカウントのクラウドデータに切り替えました。", "success");
      return;
    }

    if (choice === "use-local") {
      if (!window.confirm("この端末に残っているデータを、今回ログインしたアカウントのクラウドへ保存します。以前のアカウントのデータを引き継ぐ操作です。続けますか？")) return;
      const localSnapshot = cloudSnapshot({...guard.snapshot.entries,...together});
      const expected = latestRemote ? Number(latestRemote.revision) : 0;
      const saved = await saveCloudSnapshot(userId, localSnapshot, expected, guard, true);
      if (saved) cloudSyncStatus("この端末のデータを現在のアカウントへ引き継ぎました。", "success");
    }
  }

  // Export both sides before a destructive conflict resolution. Never include wallet receipts or auth tokens.
  async function downloadCloudSafetyCopy() {
    const { data, error } = await supabaseClient.auth.getSession();
    if (error) throw error;
    const uid = data?.session?.user?.id;
    if (!uid) throw new Error("ログインが必要です。");
    const guard = beginCloudCheck(uid);
    const row = await fetchCloudRow(uid);
    await guard.check();
    const remote = row ? validateCloudSnapshot(row.data,uid) : null;
    const payload = {format:"manakuru-sync-safety-copy",version:1,savedAt:new Date().toISOString(),local:guard.snapshot,remote,remoteRevision:row?.revision??null};
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload)], {type:"application/json"}));
    const a = document.createElement("a");
    a.href=url; a.download="manakuru-sync-safety-"+Date.now()+".json";
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    cloudSyncStatus("保護用ファイルのダウンロードを開始しました。保存先を確認してください。", "warning");
  }

  async function handleCloudConflict(choice) {
    if (!pendingCloudConflict||cloudSyncPromise) return;
    if (choice === "use-cloud") {
      if (!window.confirm("クラウドに保存されているデータで、この端末の学習データを置き換えます。置き換え前の端末データは自動復元ポイントに保護します。続けますか？")) return;
      await runCloudSync("use-cloud");
      return;
    }
    if (choice === "use-local") {
      if (!window.confirm("この端末の学習データで、クラウドのデータを置き換えます。ほかの端末にある未同期の変更は失われます。続けますか？")) return;
      await runCloudSync("use-local");
    }
  }

  openButton.addEventListener("click", openModal);
  $("mkAccountClose").addEventListener("click", closeModal);
  modal.querySelector("[data-account-close]")?.addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
  $("mkLoginTab").addEventListener("click", () => showTab("login"));
  $("mkRegisterTab").addEventListener("click", () => showTab("register"));
  $("mkForgotPasswordBtn").addEventListener("click", showRecoveryForm);
  $("mkRecoveryCancelBtn").addEventListener("click", () => showTab("login"));
  $("mkRecoveryCodesCopyBtn").addEventListener("click", copyRecoveryCodes);
  $("mkRecoveryCodesCloseBtn").addEventListener("click", async () => {
    discardCodes();
    await refreshAccount();
  });
  $("mkRankingOptInToggle")?.addEventListener("change", async (event) => {
    if (initSupabase()) return;
    const toggle = event.currentTarget;
    const requested = toggle.checked === true;
    const epoch=accountEpoch, uid=rankingUserId;
    if (!sameAccount(uid,epoch)) return;
    const previous = rankingOptIn;
    toggle.disabled = true;
    try {
      const { data, error } = await supabaseClient.rpc("manakuru_set_ranking_opt_in", {
        p_opt_in: requested
      });
      if (error) throw error;
      if (!sameAccount(uid,epoch)) return;
      rankingOptIn = typeof data==="boolean" ? data : requested;
      await loadRankingSummary(uid);
      if (!sameAccount(uid,epoch)) return;
      showStatus(rankingOptIn ? "ランキングへの参加を開始しました。" : "ランキングへの参加を停止しました。学習データと獲得済みポイントは保持されています。", "success");
      if (rankingOptIn) checkCompletedOfficialCourses();
      const leaderboardPanel = $("mkLeaderboardPanel");
      if (leaderboardPanel && !leaderboardPanel.hidden) loadLeaderboard(leaderboardPeriod);
    } catch (error) {
      if (!sameAccount(uid,epoch)) return;
      console.error("Manakuru ranking setting update error:", error);
      rankingOptIn = previous;
      toggle.checked = previous;
      const rankingStatus = $("mkRankingParticipationStatus");
      if (rankingStatus) rankingStatus.textContent = "設定を変更できませんでした。通信状態を確認してください。";
      showStatus("ランキング設定を保存できませんでした。もう一度お試しください。", "error");
    } finally {
      if (sameAccount(uid,epoch)) toggle.disabled = false;
    }
  });

  $("mkOpenLeaderboardBtn")?.addEventListener("click", () => {
    const panel = $("mkLeaderboardPanel");
    if (!panel) return;
    panel.hidden = false;
    loadLeaderboard(leaderboardPeriod);
  });
  $("mkCloseLeaderboardBtn")?.addEventListener("click", () => {
    const panel = $("mkLeaderboardPanel");
    if (panel) panel.hidden = true;
  });
  $("mkRefreshLeaderboardBtn")?.addEventListener("click", () => loadLeaderboard(leaderboardPeriod));
  $("mkLeaderboardPanel")?.querySelectorAll("[data-leaderboard-period]").forEach((button) => {
    button.addEventListener("click", () => loadLeaderboard(button.dataset.leaderboardPeriod));
  });

  for (const id of ["mkCloudSafetyCopyBtn", "mkCloudSwitchSafetyCopyBtn"]) {
    $(id)?.addEventListener("click", () => downloadCloudSafetyCopy().catch(error => {
      cloudSyncStatus("保護用ファイルを作成できませんでした。同期の選択は変更していません。", "error");
      console.warn("Cloud safety copy", error);
    }));
  }
  $("mkCloudSyncNowBtn")?.addEventListener("click", () => runCloudSync("manual"));
  $("mkCloudUseRemoteBtn")?.addEventListener("click", () => handleCloudConflict("use-cloud"));
  $("mkCloudUseLocalBtn")?.addEventListener("click", () => handleCloudConflict("use-local"));
  $("mkCloudSwitchToThisAccountBtn")?.addEventListener("click", () => runCloudSync("switch-cloud"));
  $("mkCloudAdoptLocalForThisAccountBtn")?.addEventListener("click", () => runCloudSync("switch-local"));

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (initSupabase()) return;

    const loginId = $("mkRegisterLoginId").value.trim().toLowerCase();
    const nickname = $("mkRegisterNickname").value.trim();
    const password = $("mkRegisterPassword").value;
    const confirmPassword = $("mkRegisterPasswordConfirm").value;
    const rankingOptInAtSignup = $("mkRegisterRankingOptIn")?.checked === true;

    if (!/^[a-z0-9][a-z0-9_-]{3,23}$/.test(loginId)) {
      showStatus("マナクルIDは半角英数字・ハイフン・アンダースコアを使い、4〜24文字で入力してください。", "error");
      return;
    }
    if (!nickname || nickname.length > 24) {
      showStatus("ニックネームは1〜24文字で入力してください。", "error");
      return;
    }
    if (password.length < 12) {
      showStatus("パスワードは12文字以上にしてください。", "error");
      return;
    }
    if (password !== confirmPassword) {
      showStatus("2つのパスワードが一致しません。", "error");
      return;
    }

    setBusy(registerForm, true);
    const submit = $("mkRegisterSubmit");
    if (submit) submit.textContent = "登録しています…";
    showStatus("アカウントを作成しています…");

    try {
      // Supabase Password Auth uses an email-shaped internal identifier.
      // .invalid is a reserved non-deliverable domain; the user never enters an email.
      const internalEmail = `${loginId}@accounts.manakuru.invalid`;
      const { data, error } = await supabaseClient.auth.signUp({
        email: internalEmail,
        password,
        options: { data: { login_id: loginId, nickname, ranking_opt_in: rankingOptInAtSignup } }
      });
      if (error) throw error;

      registerForm.reset();
      if (data?.session) {
        await refreshAccount();
        try {
          await issueCodesForCurrentAccount(data.session.user.id);
        } catch (recoveryError) {
          console.error("Recovery code issuance error:", recoveryError);
          showStatus("アカウントは作成されましたが、復旧コードを発行できませんでした。ログイン状態で「復旧コードを再発行」を実行してください。", "error");
        }
      } else {
        showStatus("アカウントは作成されましたが、ログイン状態になりませんでした。SupabaseのAuthentication設定でConfirm EmailがOFFか確認してください。", "error");
      }
    } catch (error) {
      console.error("Manakuru signup error:", error);
      const message = String(error?.message || "");
      if (/password/i.test(message) && /weak|short|length/i.test(message)) {
        showStatus("パスワードが条件を満たしていません。12文字以上のものを設定してください。", "error");
      } else if (/database error saving new user|duplicate key|unique constraint/i.test(message)) {
        showStatus("登録できませんでした。マナクルIDが既に使われている可能性があります。別のIDをお試しください。", "error");
      } else if (/email/i.test(message) && /invalid|format|address/i.test(message)) {
        showStatus("Supabaseが内部用メール識別子を受け付けませんでした。設定を確認する必要があります。", "error");
      } else {
        showStatus("登録できませんでした。入力内容とSupabaseの認証設定を確認してください。", "error");
      }
    } finally {
      setBusy(registerForm, false);
    }
  });

  loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (initSupabase()) return;
    const identifier = $("mkLoginIdentifier").value.trim();
    const password = $("mkLoginPassword").value;
    if (!identifier || !password) {
      showStatus("マナクルIDまたはニックネームとパスワードを入力してください。", "error");
      return;
    }
    setBusy(loginForm, true);
    const submit = $("mkLoginSubmit");
    if (submit) submit.textContent = "確認しています…";
    showStatus("ログイン情報を確認しています…");
    try {
      const { data, error } = await supabaseClient.functions.invoke("login-with-identifier", {
        body: { identifier, password }
      });
      if (error) throw error;
      const session = data?.session || data;
      if (!session?.access_token || !session?.refresh_token) throw new Error("LOGIN_FUNCTION_NOT_READY");
      const { error: sessionError } = await supabaseClient.auth.setSession({
        access_token: session.access_token,
        refresh_token: session.refresh_token
      });
      if (sessionError) throw sessionError;
      $("mkLoginPassword").value = "";
      showStatus("ログインしました。", "success");
      await refreshAccount();
    } catch (error) {
      console.error("Manakuru login error:", error);
      if (String(error?.message || "").includes("LOGIN_FUNCTION_NOT_READY") || String(error?.message || "").includes("Function not found")) {
        showStatus("ID・ニックネームでのログイン機能は、Supabase側のログイン関数を設定した後に利用できます。", "error");
      } else {
        showStatus("ログインできませんでした。IDまたはニックネーム、パスワードを確認してください。ニックネームが重複している場合はマナクルIDを使ってください。", "error");
      }
    } finally {
      setBusy(loginForm, false);
    }
  });

  recoveryForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (initSupabase()) return;
    const loginId = $("mkRecoveryLoginId").value.trim().toLowerCase();
    const recoveryCode = $("mkRecoveryCode").value.trim();
    const newPassword = $("mkRecoveryNewPassword").value;
    const confirmPassword = $("mkRecoveryNewPasswordConfirm").value;
    if (!/^[a-z0-9][a-z0-9_-]{3,23}$/.test(loginId)) {
      showStatus("登録したマナクルIDを正しく入力してください。", "error");
      return;
    }
    if (!recoveryCode) {
      showStatus("復旧コードを入力してください。", "error");
      return;
    }
    if (newPassword.length < 12) {
      showStatus("新しいパスワードは12文字以上にしてください。", "error");
      return;
    }
    if (newPassword !== confirmPassword) {
      showStatus("2つの新しいパスワードが一致しません。", "error");
      return;
    }
    setBusy(recoveryForm, true);
    const submit = $("mkRecoverySubmit");
    if (submit) submit.textContent = "再設定しています…";
    showStatus("復旧コードを確認しています…");
    try {
      const { data, error } = await supabaseClient.functions.invoke("account-recovery", {
        body: { action: "reset", loginId, recoveryCode, newPassword }
      });
      if (error) {
        const code = error.context?.status;
        if (code === 429) throw new Error("RECOVERY_RATE_LIMITED");
        throw error;
      }
      if (!data?.success) throw new Error("RECOVERY_RESET_FAILED");
      recoveryForm.reset();
      $("mkLoginIdentifier").value = loginId;
      showTab("login");
      showStatus("パスワードを再設定しました。新しいパスワードでログインしてください。使用した復旧コードは無効になりました。", "success");
    } catch (error) {
      console.error("Manakuru password recovery error:", error);
      if (String(error?.message || "").includes("RECOVERY_RATE_LIMITED")) {
        showStatus("試行回数が上限に達しました。しばらく時間をおいてから再度お試しください。", "error");
      } else {
        showStatus("再設定できませんでした。マナクルIDと、まだ使用していない復旧コードを確認してください。", "error");
      }
    } finally {
      setBusy(recoveryForm, false);
    }
  });

  $("mkRecoveryReissueBtn").addEventListener("click", async () => {
    if (initSupabase()) return;
    const confirmed = window.confirm("新しい復旧コードを発行します。以前の復旧コードはすべて使えなくなります。よろしいですか？");
    if (!confirmed) return;
    const button = $("mkRecoveryReissueBtn");
    button.disabled = true;
    const originalText = button.textContent;
    button.textContent = "発行しています…";
    showStatus("新しい復旧コードを発行しています…");
    try {
      await issueCodesForCurrentAccount(accountOwner);
    } catch (error) {
      console.error("Recovery code reissue error:", error);
      showStatus("復旧コードを再発行できませんでした。通信状態とSupabaseの設定を確認してください。", "error");
    } finally {
      button.disabled = false;
      button.textContent = originalText;
    }
  });

  $("mkSignOutBtn").addEventListener("click", async () => {
    if (initSupabase()) return;
    $("mkSignOutBtn").disabled = true;
    try {
      const { error } = await supabaseClient.auth.signOut();
      if (error) throw error;
      showTab("login");
      showStatus("ログアウトしました。端末内の学習データは削除していません。", "success");
      await refreshAccount();
    } catch (error) {
      console.error("Manakuru signout error:", error);
      showStatus("ログアウトできませんでした。通信状態を確認してください。", "error");
    } finally {
      $("mkSignOutBtn").disabled = false;
    }
  });

  window.addEventListener("storage", (event) => {
    if (event.key && COURSE_COMPLETION_STORAGE_KEYS.has(event.key)) {
      window.ManakuruXP?.courses();
      checkCompletedOfficialCourses();
    }
  });
  window.addEventListener("focus", () => checkCompletedOfficialCourses());
  window.addEventListener("pageshow", () => checkCompletedOfficialCourses());
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) checkCompletedOfficialCourses();
  });

  // STEP 5-B: safe bridge for the shared problem library.
  // Only the public Supabase client (Publishable Key + current session) is exposed;
  // no service-role key or server secret is ever available in browser code.
  window.ManakuruAccountBridge = Object.freeze({
    canRecordStudyReward,
    getSupabaseClient() {
      if (!supabaseClient) initSupabase();
      return supabaseClient;
    },
    async getCurrentUserId() {
      if (!supabaseClient && initSupabase()) return null;
      if (!supabaseClient) return null;
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      return data?.session?.user?.id || null;
    }
  });

  initSupabase();
  installCloudSyncWatchers();
})();
