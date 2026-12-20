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
  let supabaseClient = null;
  let authReady = false;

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
    const firstInput = modal.querySelector("input:not([disabled])");
    window.setTimeout(() => firstInput?.focus(), 0);
    refreshAccount();
  }

  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
    showStatus("");
  }

  function showTab(tab) {
    const isRegister = tab === "register";
    loginForm.hidden = isRegister;
    registerForm.hidden = !isRegister;
    $("mkLoginTab").classList.toggle("is-active", !isRegister);
    $("mkRegisterTab").classList.toggle("is-active", isRegister);
    $("mkLoginTab").setAttribute("aria-selected", String(!isRegister));
    $("mkRegisterTab").setAttribute("aria-selected", String(isRegister));
    showStatus("");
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
        // Authイベント内で直接重いAuth操作をしないよう、画面更新だけを次のタスクに回す。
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
      signedOut.hidden = !!session;
      signedIn.hidden = !session;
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

  openButton.addEventListener("click", openModal);
  $("mkAccountClose").addEventListener("click", closeModal);
  modal.querySelector("[data-account-close]")?.addEventListener("click", closeModal);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && !modal.hidden) closeModal();
  });
  $("mkLoginTab").addEventListener("click", () => showTab("login"));
  $("mkRegisterTab").addEventListener("click", () => showTab("register"));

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
      // Supabase Password Auth internally requires an email identifier.
      // Use a deterministic, non-deliverable address derived from the unique Manakuru ID.
      // The reserved .invalid TLD prevents this from being a real mailbox.
      const internalEmail = `${loginId}@accounts.manakuru.invalid`;
      const { data, error } = await supabaseClient.auth.signUp({
        email: internalEmail,
        password,
        options: {
          data: { login_id: loginId, nickname }
        }
      });
      if (error) throw error;

      if (data?.session) {
        showStatus("アカウントを作成しました。メール送信・メール確認は行っていません。", "success");
        registerForm.reset();
        await refreshAccount();
      } else {
        showStatus("アカウントは作成されましたが、ログイン状態になりませんでした。SupabaseのAuthentication設定でConfirm EmailがOFFになっているか確認してください。", "error");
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
      if (!session?.access_token || !session?.refresh_token) {
        throw new Error("LOGIN_FUNCTION_NOT_READY");
      }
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
        showStatus("ID・ニックネームでのログイン機能は、Supabase側のログイン関数を設定した後に利用できます。次の開発手順で接続します。", "error");
      } else {
        showStatus("ログインできませんでした。IDまたはニックネーム、パスワードを確認してください。ニックネームが重複している場合はマナクルIDを使ってください。", "error");
      }
    } finally {
      setBusy(loginForm, false);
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

  // 初期化だけ行い、ログイン画面を使わない場合の学習動作には干渉しない。
  initSupabase();
})();
