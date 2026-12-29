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
    const message = pendingCloudConflict || pendingCloudAccountSwitch ? "同期の確認が必要です" : offline ? "オフライン：同期は接続回復後" : attention ? "同期状況を確認してください" : "";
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
    if (!supabaseClient || !userId) return null;
    if (rankingSummaryPromise) return rankingSummaryPromise;
    rankingSummaryPromise = (async () => {
      const { data, error } = await supabaseClient.rpc("manakuru_get_my_learning_points");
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
      return rankingSummary;
    })();
    try { return await rankingSummaryPromise; }
    finally { rankingSummaryPromise = null; }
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
    return session.user.id;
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

  async function awardQuestionPoints(pair, isCorrect) {
    try {
      const userId = await getCurrentRankingUser();
      if (!userId || !rankingOptIn) return null;
      const questionKey = await makeStableQuestionKey(pair);
      const { data, error } = await supabaseClient.rpc("manakuru_award_question_points", {
        p_question_key: questionKey,
        p_is_correct: isCorrect === true
      });
      if (error) throw error;
      applyPointAwardResult(data);
      return data;
    } catch (error) {
      console.warn("Manakuru ranking question point was not awarded:", error);
      return null;
    }
  }

  async function awardReviewCyclePoints(pair) {
    try {
      const userId = await getCurrentRankingUser();
      if (!userId || !rankingOptIn) return null;
      const questionKey = await makeStableQuestionKey(pair);
      const { data, error } = await supabaseClient.rpc("manakuru_award_review_cycle", {
        p_question_key: questionKey
      });
      if (error) throw error;
      applyPointAwardResult(data);
      return data;
    } catch (error) {
      console.warn("Manakuru ranking review point was not awarded:", error);
      return null;
    }
  }

  async function awardCourseCompletion(courseKey) {
    try {
      const userId = await getCurrentRankingUser();
      if (!userId || !rankingOptIn) return null;
      const { data, error } = await supabaseClient.rpc("manakuru_award_course_completion", {
        p_course_key: courseKey
      });
      if (error) throw error;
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
    completedCourseCheckPromise = (async () => {
      const userId = await getCurrentRankingUser();
      if (!userId || !rankingOptIn) return;
      const keys = getCompletedOfficialCourseKeys();
      for (const courseKey of keys) await awardCourseCompletion(courseKey);
      if (keys.length) await loadRankingSummary(userId);
    })();
    try { await completedCourseCheckPromise; }
    catch (error) { console.warn("Manakuru completed-course check failed:", error); }
    finally { completedCourseCheckPromise = null; }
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
    displayedRecoveryCodes = [];
    if (recoveryCodesPanel) recoveryCodesPanel.hidden = true;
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
      supabaseClient.auth.onAuthStateChange(() => {
        window.setTimeout(refreshAccount, 0);
      });
      return false;
    } catch (error) {
      showStatus("Supabaseの初期化に失敗しました。接続設定を確認してください。", "error");
      console.error("Manakuru Supabase initialization error:", error);
      return true;
    }
  }

  async function refreshAccount() {
    if (initSupabase()) return;
    try {
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      const session = data?.session;
      window.dispatchEvent(new CustomEvent("manakuru-auth-state-changed", {
        detail: { userId: session?.user?.id || null }
      }));
      const showingCodes = recoveryCodesPanel && !recoveryCodesPanel.hidden;
      signedOut.hidden = !!session || !!showingCodes;
      signedIn.hidden = !session || !!showingCodes;
      if (!session) {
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
        .select("login_id,nickname")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (profileError) throw profileError;
      $("mkAccountNickname").textContent = profile?.nickname || "ログイン中";
      $("mkAccountLoginId").textContent = profile?.login_id ? `ID：${profile.login_id}` : "プロフィールを確認できません";
      try {
        await loadRankingSummary(session.user.id);
        if (rankingOptIn) checkCompletedOfficialCourses();
      } catch (rankingError) {
        console.warn("Manakuru ranking summary could not be loaded:", rankingError);
        const rankingStatus = $("mkRankingParticipationStatus");
        if (rankingStatus) rankingStatus.textContent = "ポイント情報を読み込めませんでした。通信状態を確認してください。";
      }

    } catch (error) {
      console.error("Manakuru account status error:", error);
      showStatus("アカウント情報を取得できませんでした。通信状態とデータベース設定を確認してください。", "error");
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
        const copied = document.execCommand("copy");
        temporary.remove();
        if (!copied) throw new Error("CLIPBOARD_NOT_AVAILABLE");
      }
      showStatus("復旧コード10個をコピーしました。安全な場所に保管してください。", "success");
    } catch (error) {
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
    pendingCloudAccountSwitch = { userId, remote: remoteRow || null };
    const panel = $("mkCloudAccountSwitch");
    if (panel) panel.hidden = false;
    clearCloudConflict();
    cloudSyncStatus("この端末には別のアカウントの学習データが残っています。自動で混ぜず、引き継ぎ方法を選んでください。", "warning");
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
    cloudSyncStatus("この端末とクラウドに異なるデータがあります。残す側を選択してください。", "warning");
  }

  function clearCloudConflict() {
    pendingCloudConflict = null;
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
    try { return bridge.isCloudKey(String(key)); }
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

  function validateCloudSnapshot(value) {
    if (!value || typeof value !== "object" || Array.isArray(value) || value.format !== CLOUD_DATA_FORMAT || Number(value.version) !== CLOUD_DATA_VERSION || !value.entries || typeof value.entries !== "object" || Array.isArray(value.entries)) {
      throw new Error("クラウドに保存されたデータの形式が対応していません。");
    }
    const bridge = getCloudBridge();
    for (const [key, entry] of Object.entries(value.entries)) {
      if (!bridge.isCloudKey(key) || typeof entry !== "string") throw new Error("クラウドデータに不正な保存項目が含まれています。");
    }
    for (const [key, entry] of Object.entries(value.entries)) {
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

  function readCloudSyncMeta(userId) {
    try {
      const raw = localStorage.getItem(CLOUD_META_PREFIX + userId);
      const value = raw ? JSON.parse(raw) : null;
      if (!value || value.version !== 1 || typeof value.digest !== "string" || !Number.isFinite(Number(value.revision))) return null;
      return { version: 1, digest: value.digest, revision: Number(value.revision), syncedAt: Number(value.syncedAt) || 0 };
    } catch (_) { return null; }
  }

  function writeCloudSyncMeta(userId, revision, digest) {
    const meta = { version: 1, revision: Number(revision) || 0, digest, syncedAt: Date.now() };
    localStorage.setItem(CLOUD_META_PREFIX + userId, JSON.stringify(meta));
  }

  async function fetchCloudRow(userId) {
    const { data, error } = await supabaseClient
      .from("manakuru_user_cloud_data")
      .select("data,revision,updated_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (error) throw error;
    return data || null;
  }

  // Capture the common version before network I/O. Other tabs share both
  // the course data and the sync metadata, but not the in-memory sync queue.
  function beginCloudCheck(userId) {
    const owner = localStorage.getItem(CLOUD_LOCAL_OWNER_KEY);
    const meta = localStorage.getItem(CLOUD_META_PREFIX + userId);
    const snapshot = cloudSnapshot(getCloudBridge().collect());
    const original = JSON.stringify(snapshot.entries);
    async function check() {
      const { data, error } = await supabaseClient.auth.getSession();
      if (error) throw error;
      if (data?.session?.user?.id !== userId ||
          localStorage.getItem(CLOUD_LOCAL_OWNER_KEY) !== owner ||
          localStorage.getItem(CLOUD_META_PREFIX + userId) !== meta ||
          JSON.stringify(cloudSnapshot(getCloudBridge().collect()).entries) !== original) {
        const changed = new Error("同期中に端末のデータまたはログイン状態が変わりました。端末の内容を保持しました。");
        changed.code = "MK_SYNC_CHANGED";
        throw changed;
      }
    }
    return { snapshot, check };
  }

  async function saveCloudSnapshot(userId, snapshot, expectedRevision, guard, resetLocal = false) {
    validateCloudSnapshot(snapshot);
    const serialized = JSON.stringify(snapshot);
    const byteLength = new TextEncoder().encode(serialized).byteLength;
    if (byteLength > CLOUD_MAX_BYTES) throw new Error("クラウド保存上限の8MiBを超えています。白紙勉強ノートや不要なデータを整理してから再試行してください。");

    await guard.check();
    const { data, error } = await supabaseClient.rpc("manakuru_save_cloud_data", {
      p_data: snapshot,
      p_expected_revision: Number(expectedRevision) || 0
    });
    if (error) throw error;
    const result = Array.isArray(data) ? data[0] : data;
    if (!result || typeof result.result_saved !== "boolean") throw new Error("クラウド保存結果を確認できませんでした。");
    if (!result.result_saved) {
      const latest = await fetchCloudRow(userId);
      await guard.check();
      if (latest) setCloudConflict({ reason: "revision", remote: latest });
      else cloudSyncStatus("別の端末でデータが更新されました。もう一度同期してください。", "warning");
      return false;
    }
    const digest = await cloudDigest(snapshot);
    await guard.check();
    // A new account must have a confirmed remote row before clearing this device.
    if (resetLocal) {
      cloudSyncSuppressed = true;
      try { getCloudBridge().replace(snapshot.entries); }
      finally { cloudSyncSuppressed = false; }
    }
    writeCloudSyncMeta(userId, result.result_revision, digest);
    writeLocalCloudOwner(userId);
    clearCloudAccountSwitch();
    clearCloudConflict();
    cloudSyncStatus(`クラウドに保存しました · ${new Date().toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}`, "success");
    return true;
  }

  async function applyRemoteSnapshot(userId, row, guard) {
    const snapshot = validateCloudSnapshot(row.data);
    const digest = await cloudDigest(snapshot);
    await guard.check();
    cloudSyncSuppressed = true;
    try {
      getCloudBridge().replace(snapshot.entries);
      writeCloudSyncMeta(userId, row.revision, digest);
      writeLocalCloudOwner(userId);
      clearCloudAccountSwitch();
      clearCloudConflict();
      cloudSyncStatus("クラウドの学習データをこの端末に反映しました。問題集・成績・講座の進捗を確認できます。", "success");
    } finally {
      cloudSyncSuppressed = false;
    }
  }

  async function syncCloudCore(mode = "auto") {
    if (initSupabase()) return;
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    const session = sessionData?.session;
    if (!session?.user?.id) {
      cloudSyncStatus("クラウド同期にはログインが必要です。");
      return;
    }
    const userId = session.user.id;
    const guard = beginCloudCheck(userId);
    const localOwner = readLocalCloudOwner();
    if (localOwner && localOwner !== userId) {
      const accountRemoteRow = await fetchCloudRow(userId);
      await guard.check();
      setCloudAccountSwitch(userId, accountRemoteRow);
      return;
    }
    const localSnapshot = guard.snapshot;
    const localDigest = await cloudDigest(localSnapshot);
    const localHasData = Object.keys(localSnapshot.entries).length > 0;
    const remoteRow = await fetchCloudRow(userId);

    if (mode === "use-cloud") {
      if (!remoteRow) throw new Error("クラウドに保存データがありません。先にこの端末のデータを保存してください。");
      await applyRemoteSnapshot(userId, remoteRow, guard);
      return;
    }
    if (mode === "use-local") {
      const expected = remoteRow ? Number(remoteRow.revision) : 0;
      const saved = await saveCloudSnapshot(userId, localSnapshot, expected, guard);
      if (!saved) return;
      return;
    }

    if (!remoteRow) {
      const saved = await saveCloudSnapshot(userId, localSnapshot, 0, guard);
      if (!saved) return;
      return;
    }

    const remoteSnapshot = validateCloudSnapshot(remoteRow.data);
    const remoteDigest = await cloudDigest(remoteSnapshot);
    await guard.check();
    const meta = readCloudSyncMeta(userId);
    const remoteHasData = Object.keys(remoteSnapshot.entries).length > 0;

    if (!meta) {
      if (localDigest === remoteDigest) {
        writeCloudSyncMeta(userId, remoteRow.revision, localDigest);
        writeLocalCloudOwner(userId);
        clearCloudAccountSwitch();
        clearCloudConflict();
        cloudSyncStatus("この端末とクラウドは同じ状態です。", "success");
      } else if (!localHasData && remoteHasData) {
        await applyRemoteSnapshot(userId, remoteRow, guard);
      } else if (localHasData && !remoteHasData) {
        await saveCloudSnapshot(userId, localSnapshot, Number(remoteRow.revision), guard);
      } else if (!localHasData && !remoteHasData) {
        writeCloudSyncMeta(userId, remoteRow.revision, localDigest);
        writeLocalCloudOwner(userId);
        clearCloudAccountSwitch();
        cloudSyncStatus("同期済みです。学習データはまだありません。", "success");
      } else {
        setCloudConflict({ reason: "first-sync", remote: remoteRow });
      }
      return;
    }

    const localChanged = localDigest !== meta.digest;
    const remoteChanged = remoteDigest !== meta.digest;

    if (!localChanged && !remoteChanged) {
      writeCloudSyncMeta(userId, remoteRow.revision, remoteDigest);
      writeLocalCloudOwner(userId);
      clearCloudAccountSwitch();
      clearCloudConflict();
      cloudSyncStatus("最新の状態です。", "success");
      return;
    }
    if (localChanged && remoteChanged) {
      if (localDigest === remoteDigest) {
        writeCloudSyncMeta(userId, remoteRow.revision, localDigest);
        writeLocalCloudOwner(userId);
        clearCloudAccountSwitch();
        clearCloudConflict();
        cloudSyncStatus("別の端末での変更も反映済みです。", "success");
      } else {
        setCloudConflict({ reason: "both-changed", remote: remoteRow });
      }
      return;
    }
    if (localChanged) {
      // Upload only when the remote content still matches the last common version.
      if (remoteDigest === meta.digest) {
        await saveCloudSnapshot(userId, localSnapshot, Number(remoteRow.revision), guard);
      } else {
        setCloudConflict({ reason: "remote-changed", remote: remoteRow });
      }
      return;
    }
    if (remoteChanged) {
      await applyRemoteSnapshot(userId, remoteRow, guard);
    }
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
    if (error instanceof TypeError) return true;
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
    cloudSyncStatus(`通信が不安定です。約${Math.max(1, Math.round(delay / 1000))}秒後に自動で再試行します（${cloudSyncRetryCount}/${CLOUD_SYNC_RETRY_LIMIT}）。`, "warning");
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
    const button = $("mkCloudSyncNowBtn");
    if (mode === "manual") clearCloudSyncRetry(true);
    if (button && (mode === "auto" || mode === "manual")) button.disabled = true;
    cloudSyncStatus("学習データを確認・同期しています…");
    cloudSyncPromise = syncCloudCore(mode)
      .then(() => {
        cloudSyncLastSuccessAt = Date.now();
        clearCloudSyncRetry(true);
      })
      .catch(error => {
        if (error?.code === "MK_SYNC_CHANGED") {
          cloudSyncStatus(error.message, "warning");
          // Never repeat a destructive choice automatically.
          cloudSyncAgain = mode === "auto" || mode === "manual";
          return;
        }
        console.error("Manakuru cloud sync error:", error);
        cloudSyncStatus(`同期できませんでした：${String(error?.message || "通信状態とSupabaseの設定を確認してください。")}`, "error");
        scheduleCloudSyncRetry(error);
      })
      .finally(() => {
        cloudSyncPromise = null;
        if (button) button.disabled = false;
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
      const result = originalSetItem.call(this, key, value);
      if (this === localStorage && isCloudStorageKey(key)) queueCloudSync();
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
    $("mkCloudQuietNotice")?.addEventListener("click", openModal);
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

  async function handleCloudAccountSwitch(choice) {
    const pending = pendingCloudAccountSwitch;
    if (!pending) return;
    const { data: sessionData, error: sessionError } = await supabaseClient.auth.getSession();
    if (sessionError) throw sessionError;
    const userId = sessionData?.session?.user?.id;
    if (!userId || userId !== pending.userId) {
      clearCloudAccountSwitch();
      cloudSyncStatus("ログイン状態が変わりました。もう一度同期してください。", "warning");
      return;
    }

    const guard = beginCloudCheck(userId);
    const latestRemote = await fetchCloudRow(userId);
    await guard.check();
    if (choice === "use-cloud") {
      if (!window.confirm("この端末には別アカウントのデータが残っています。現在の端末データを復元ポイントに保護したうえで、今回ログインしたアカウントのクラウドデータへ切り替えます。クラウドにデータがない場合は、この端末の学習データを空にします。続けますか？")) return;
      if (latestRemote) {
        await applyRemoteSnapshot(userId, latestRemote, guard);
      } else {
        const emptySnapshot = cloudSnapshot({});
        const saved = await saveCloudSnapshot(userId, emptySnapshot, 0, guard, true);
        if (!saved) return;
      }
      cloudSyncStatus("このアカウントのクラウドデータに切り替えました。", "success");
      return;
    }

    if (choice === "use-local") {
      if (!window.confirm("この端末に残っているデータを、今回ログインしたアカウントのクラウドへ保存します。以前のアカウントのデータを引き継ぐ操作です。続けますか？")) return;
      const localSnapshot = guard.snapshot;
      const expected = latestRemote ? Number(latestRemote.revision) : 0;
      const saved = await saveCloudSnapshot(userId, localSnapshot, expected, guard);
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
    const remote = row ? validateCloudSnapshot(row.data) : null;
    const payload = {format:"manakuru-sync-safety-copy",version:1,savedAt:new Date().toISOString(),local:guard.snapshot,remote,remoteRevision:row?.revision??null};
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload)], {type:"application/json"}));
    const a = document.createElement("a");
    a.href=url; a.download="manakuru-sync-safety-"+Date.now()+".json";
    document.body.append(a); a.click(); a.remove();
    setTimeout(()=>URL.revokeObjectURL(url),60000);
    cloudSyncStatus("保護用ファイルのダウンロードを開始しました。保存先を確認してください。", "warning");
  }

  async function handleCloudConflict(choice) {
    if (!pendingCloudConflict) return;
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
    displayedRecoveryCodes = [];
    recoveryCodesPanel.hidden = true;
    await refreshAccount();
  });
  $("mkRankingOptInToggle")?.addEventListener("change", async (event) => {
    if (initSupabase()) return;
    const toggle = event.currentTarget;
    const requested = toggle.checked === true;
    const previous = rankingOptIn;
    toggle.disabled = true;
    try {
      const { data, error } = await supabaseClient.rpc("manakuru_set_ranking_opt_in", {
        p_opt_in: requested
      });
      if (error) throw error;
      rankingOptIn = data === true || requested;
      await loadRankingSummary(rankingUserId);
      showStatus(rankingOptIn ? "ランキングへの参加を開始しました。" : "ランキングへの参加を停止しました。学習データと獲得済みポイントは保持されています。", "success");
      if (rankingOptIn) checkCompletedOfficialCourses();
      const leaderboardPanel = $("mkLeaderboardPanel");
      if (leaderboardPanel && !leaderboardPanel.hidden) loadLeaderboard(leaderboardPeriod);
    } catch (error) {
      console.error("Manakuru ranking setting update error:", error);
      rankingOptIn = previous;
      toggle.checked = previous;
      const rankingStatus = $("mkRankingParticipationStatus");
      if (rankingStatus) rankingStatus.textContent = "設定を変更できませんでした。通信状態を確認してください。";
      showStatus("ランキング設定を保存できませんでした。もう一度お試しください。", "error");
    } finally {
      toggle.disabled = false;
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
  $("mkCloudSwitchToThisAccountBtn")?.addEventListener("click", () => handleCloudAccountSwitch("use-cloud").catch(error => {
    console.error("Manakuru cloud account switch error:", error);
    cloudSyncStatus("アカウントの切り替えに失敗しました。現在の端末データは保持しています。", "error");
  }));
  $("mkCloudAdoptLocalForThisAccountBtn")?.addEventListener("click", () => handleCloudAccountSwitch("use-local").catch(error => {
    console.error("Manakuru cloud account adoption error:", error);
    cloudSyncStatus("データの引き継ぎに失敗しました。現在の端末データは保持しています。", "error");
  }));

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
          const codes = await requestNewRecoveryCodes();
          showRecoveryCodes(codes);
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
      const codes = await requestNewRecoveryCodes();
      showRecoveryCodes(codes);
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
