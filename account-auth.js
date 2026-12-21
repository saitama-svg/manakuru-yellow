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

  function showStatus(message, kind = "") {
    if (!status) return;
    status.textContent = message || "";
    status.className = "mk-account-status" + (kind ? ` is-${kind}` : "");
  }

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
      const showingCodes = recoveryCodesPanel && !recoveryCodesPanel.hidden;
      signedOut.hidden = !!session || !!showingCodes;
      signedIn.hidden = !session || !!showingCodes;
      if (!session) return;

      const { data: profile, error: profileError } = await supabaseClient
        .from("profiles")
        .select("login_id,nickname")
        .eq("user_id", session.user.id)
        .maybeSingle();
      if (profileError) throw profileError;
      $("mkAccountNickname").textContent = profile?.nickname || "ログイン中";
      $("mkAccountLoginId").textContent = profile?.login_id ? `ID：${profile.login_id}` : "プロフィールを確認できません";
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

  registerForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (initSupabase()) return;

    const loginId = $("mkRegisterLoginId").value.trim().toLowerCase();
    const nickname = $("mkRegisterNickname").value.trim();
    const password = $("mkRegisterPassword").value;
    const confirmPassword = $("mkRegisterPasswordConfirm").value;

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
        options: { data: { login_id: loginId, nickname } }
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

  initSupabase();
})();
