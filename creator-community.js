(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const client = () => window.ManakuruAccountBridge?.getSupabaseClient?.() || null;
  const directoryPane = $("mkCreatorDirectoryPane");
  const directoryGrid = $("mkCreatorDirectoryGrid");
  const directoryStatus = $("mkCreatorDirectoryStatus");
  const profileModal = $("mkCreatorProfileModal");
  const editorModal = $("mkCreatorEditorModal");
  if (!directoryPane || !directoryGrid || !client) return;

  let directoryRequest = 0;
  let activeCreatorPublicId = "";
  let myProfileState = null;

  function setStatus(element, message, kind = "") {
    if (!element) return;
    element.textContent = message || "";
    element.className = "mk-community-status" + (kind ? ` is-${kind}` : "");
  }

  function showLogin() {
    window.alert("クリエイタープロフィールの設定にはログインが必要です。");
    $("accountOpenBtn")?.click();
  }

  async function getSignedInClient() {
    const supabase = client();
    if (!supabase) {
      setStatus($("mkCreatorEditorStatus"), "Supabaseに接続できません。通信状態を確認してください。", "error");
      return null;
    }
    try {
      const { data, error } = await supabase.auth.getSession();
      if (error) throw error;
      if (!data?.session?.user?.id) {
        showLogin();
        return null;
      }
      return supabase;
    } catch (error) {
      console.error("Creator profile session check failed:", error);
      setStatus($("mkCreatorEditorStatus"), "ログイン状態を確認できませんでした。通信状態を確認してください。", "error");
      return null;
    }
  }

  function makeCreatorCard(row, index) {
    const card = document.createElement("article");
    card.className = "mk-creator-card";

    const head = document.createElement("div");
    head.className = "mk-creator-card-head";
    const avatar = document.createElement("div");
    avatar.className = "mk-creator-avatar";
    avatar.setAttribute("aria-hidden", "true");
    avatar.textContent = Array.from(String(row.display_name || "C").trim())[0] || "C";
    const name = document.createElement("div");
    name.className = "mk-creator-card-name";
    name.textContent = String(row.display_name || "クリエイター").slice(0, 24);
    const rank = document.createElement("span");
    rank.className = "mk-creator-rank";
    rank.textContent = `${index + 1}位`;
    head.append(avatar, name, rank);

    const bio = document.createElement("p");
    bio.className = "mk-creator-bio";
    bio.textContent = String(row.bio || "公開問題集を作成しています。").slice(0, 120);

    const metrics = document.createElement("div");
    metrics.className = "mk-creator-metrics";
    [
      [Number(row.published_set_count) || 0, "問題集"],
      [Number(row.like_count) || 0, "いいね"],
      [Number(row.unique_user_count) || 0, "利用者"]
    ].forEach(([value, label]) => {
      const item = document.createElement("div");
      item.className = "mk-creator-metric";
      const strong = document.createElement("strong");
      strong.textContent = Number(value).toLocaleString("ja-JP");
      const small = document.createElement("span");
      small.textContent = label;
      item.append(strong, small);
      metrics.append(item);
    });

    const open = document.createElement("button");
    open.type = "button";
    open.className = "mk-community-secondary";
    open.textContent = "プロフィールと問題集を見る";
    open.addEventListener("click", () => openCreatorProfile(String(row.public_id)));

    card.append(head, bio, metrics, open);
    return card;
  }

  async function loadCreatorDirectory() {
    const requestId = ++directoryRequest;
    const supabase = client();
    if (!supabase) {
      setStatus(directoryStatus, "ランキング・クリエイター情報に接続できません。設定を確認してください。", "error");
      return;
    }
    setStatus(directoryStatus, "クリエイターを読み込んでいます…");
    directoryGrid.replaceChildren();
    try {
      const sort = $("mkCreatorSort")?.value || "likes";
      const { data, error } = await supabase.rpc("manakuru_get_creator_directory", {
        p_sort: sort,
        p_limit: 30
      });
      if (error) throw error;
      if (requestId !== directoryRequest) return;
      const rows = Array.isArray(data) ? data : [];
      if (!rows.length) {
        const empty = document.createElement("div");
        empty.className = "mk-creator-empty";
        empty.textContent = "公開中のクリエイターはまだいません。公開が承認された問題集に作者が紐付けられ、本人がプロフィール公開を選ぶと、ここに表示されます。";
        directoryGrid.append(empty);
        setStatus(directoryStatus, "公開クリエイター 0人");
        return;
      }
      rows.forEach((row, index) => directoryGrid.append(makeCreatorCard(row, index)));
      setStatus(directoryStatus, `${rows.length}人のクリエイターを表示しています。`);
    } catch (error) {
      console.error("Creator directory load failed:", error);
      if (requestId !== directoryRequest) return;
      setStatus(directoryStatus, "一覧を読み込めませんでした。STEP 5-CのSQLが実行済みか確認してください。", "error");
    }
  }

  function setPane(name) {
    const creators = name === "creators";
    $("mkSharedSetsPane").hidden = creators;
    directoryPane.hidden = !creators;
    const setsTab = $("mkCommunitySetsTab");
    const creatorsTab = $("mkCommunityCreatorsTab");
    setsTab?.classList.toggle("is-active", !creators);
    creatorsTab?.classList.toggle("is-active", creators);
    setsTab?.setAttribute("aria-selected", String(!creators));
    creatorsTab?.setAttribute("aria-selected", String(creators));
    if (creators) loadCreatorDirectory();
  }

  function closeModal(modal) {
    if (modal) modal.hidden = true;
  }

  function makeProfileMetric(value, label) {
    const item = document.createElement("div");
    item.className = "mk-creator-metric";
    const strong = document.createElement("strong");
    strong.textContent = Number(value || 0).toLocaleString("ja-JP");
    const caption = document.createElement("span");
    caption.textContent = label;
    item.append(strong, caption);
    return item;
  }

  async function openCreatorProfile(publicId) {
    const supabase = client();
    if (!supabase || !publicId) return;
    activeCreatorPublicId = publicId;
    const content = $("mkCreatorProfileContent");
    content.replaceChildren();
    setStatus($("mkCreatorProfileStatus"), "プロフィールを読み込んでいます…");
    profileModal.hidden = false;
    try {
      const [profileResult, setsResult] = await Promise.all([
        supabase.rpc("manakuru_get_creator_public_profile", { p_public_id: publicId }),
        supabase.rpc("manakuru_get_creator_public_sets", { p_public_id: publicId })
      ]);
      if (profileResult.error) throw profileResult.error;
      if (setsResult.error) throw setsResult.error;
      const profile = Array.isArray(profileResult.data) ? profileResult.data[0] : profileResult.data;
      if (!profile) throw new Error("PROFILE_NOT_PUBLIC");
      if (activeCreatorPublicId !== publicId) return;

      const hero = document.createElement("div");
      hero.className = "mk-creator-profile-hero";
      const avatar = document.createElement("div");
      avatar.className = "mk-creator-avatar";
      avatar.textContent = Array.from(String(profile.display_name || "C").trim())[0] || "C";
      avatar.setAttribute("aria-hidden", "true");
      const titleBox = document.createElement("div");
      const title = document.createElement("h4");
      title.textContent = String(profile.display_name || "クリエイター").slice(0, 24);
      titleBox.append(title);
      hero.append(avatar, titleBox);
      content.append(hero);

      const bio = document.createElement("p");
      bio.className = "mk-creator-profile-bio";
      bio.textContent = String(profile.bio || "");
      if (bio.textContent) content.append(bio);

      const metrics = document.createElement("div");
      metrics.className = "mk-creator-profile-metrics";
      metrics.append(
        makeProfileMetric(profile.published_set_count, "公開問題集"),
        makeProfileMetric(profile.like_count, "いいね"),
        makeProfileMetric(profile.unique_user_count, "利用者")
      );
      content.append(metrics);

      const heading = document.createElement("h4");
      heading.textContent = "公開している問題集";
      const list = document.createElement("div");
      list.className = "mk-creator-profile-sets";
      list.append(heading);
      const sets = Array.isArray(setsResult.data) ? setsResult.data : [];
      if (!sets.length) {
        const empty = document.createElement("p");
        empty.className = "mk-community-help";
        empty.textContent = "現在、公開中の問題集はありません。";
        list.append(empty);
      } else {
        for (const set of sets) {
          const row = document.createElement("div");
          row.className = "mk-creator-set-row";
          const copy = document.createElement("div");
          copy.className = "mk-creator-set-copy";
          const setTitle = document.createElement("strong");
          setTitle.textContent = String(set.title || "問題集");
          const meta = document.createElement("span");
          meta.textContent = `${Number(set.like_count) || 0} いいね ・ ${Number(set.user_count) || 0} 利用者`;
          copy.append(setTitle, meta);
          const button = document.createElement("button");
          button.type = "button";
          button.className = "mk-community-secondary";
          button.textContent = "問題集を見る";
          button.addEventListener("click", async () => {
            try {
              const bridge = window.ManakuruSharedLibraryBridge;
              if (!bridge) throw new Error("LIBRARY_BRIDGE_MISSING");
              await bridge.ensureLoaded();
              const opened = await bridge.openSetPreview(String(set.set_id));
              if (!opened) throw new Error("SET_NOT_IN_STATIC_LIBRARY");
              closeModal(profileModal);
              setPane("sets");
              [...document.querySelectorAll(".shared-set-card")].find((card) => card.dataset.sharedSet === String(set.set_id))?.scrollIntoView({ behavior: "smooth", block: "center" });
            } catch (error) {
              console.error("Creator set open failed:", error);
              setStatus($("mkCreatorProfileStatus"), "この問題集は現在の公開ライブラリにありません。更新状況を確認してください。", "error");
            }
          });
          row.append(copy, button);
          list.append(row);
        }
      }
      content.append(list);
      setStatus($("mkCreatorProfileStatus"), "公開プロフィールを表示しています。");
    } catch (error) {
      console.error("Creator profile load failed:", error);
      content.replaceChildren();
      setStatus($("mkCreatorProfileStatus"), "プロフィールを表示できませんでした。非公開になったか、通信に失敗した可能性があります。", "error");
    }
  }

  async function openCreatorEditor() {
    const supabase = await getSignedInClient();
    if (!supabase) return;
    setStatus($("mkCreatorEditorStatus"), "プロフィール設定を読み込んでいます…");
    editorModal.hidden = false;
    try {
      const { data, error } = await supabase.rpc("manakuru_get_my_creator_profile");
      if (error) throw error;
      const row = Array.isArray(data) ? data[0] : data;
      if (!row) throw new Error("CREATOR_PROFILE_EMPTY");
      myProfileState = row;
      $("mkCreatorDisplayName").value = String(row.display_name || "").slice(0, 24);
      $("mkCreatorBio").value = String(row.bio || "").slice(0, 120);
      const toggle = $("mkCreatorPublicToggle");
      toggle.checked = row.is_public === true;
      toggle.disabled = false;
      $("mkCreatorEditorEligibility").textContent = row.can_publish === true
        ? "公開する前に、表示名と紹介文に個人を特定できる情報がないことを確認してください。"
        : "プロフィールは非公開で保存できます。公開するには、運営者による作者確認と、公開済み問題集との紐付けが必要です。";
      setStatus($("mkCreatorEditorStatus"), `公開済み問題集：${Number(row.published_set_count) || 0}件`);
    } catch (error) {
      console.error("Creator editor load failed:", error);
      setStatus($("mkCreatorEditorStatus"), "プロフィール設定を読み込めませんでした。STEP 5-CのSQLを確認してください。", "error");
    }
  }

  async function saveCreatorProfile(event) {
    event.preventDefault();
    const supabase = await getSignedInClient();
    if (!supabase) return;
    const displayName = String($("mkCreatorDisplayName").value || "").trim();
    const bio = String($("mkCreatorBio").value || "").trim();
    const isPublic = $("mkCreatorPublicToggle").checked === true;
    if (isPublic && myProfileState?.can_publish !== true) {
      setStatus($("mkCreatorEditorStatus"), "公開済み問題集が作者として登録されてから、プロフィールを公開できます。", "error");
      return;
    }
    if (!displayName || displayName.length > 24) {
      setStatus($("mkCreatorEditorStatus"), "公開名は1〜24文字で入力してください。", "error");
      return;
    }
    if (bio.length > 120 || /(https?:\/\/|www\.|[\w.+-]+@[\w.-]+\.[A-Za-z]{2,})/i.test(bio)) {
      setStatus($("mkCreatorEditorStatus"), "紹介文は120文字以内で、URLやメールアドレスは入力できません。", "error");
      return;
    }
    const button = $("mkCreatorSaveBtn");
    button.disabled = true;
    setStatus($("mkCreatorEditorStatus"), "保存しています…");
    try {
      const { error } = await supabase.rpc("manakuru_update_my_creator_profile", {
        p_display_name: displayName,
        p_bio: bio,
        p_is_public: isPublic
      });
      if (error) throw error;
      setStatus($("mkCreatorEditorStatus"), "プロフィールを保存しました。", "success");
      window.setTimeout(() => {
        closeModal(editorModal);
        loadCreatorDirectory();
      }, 650);
    } catch (error) {
      console.error("Creator profile save failed:", error);
      const raw = String(error?.message || "");
      setStatus($("mkCreatorEditorStatus"), raw.includes("approved published set")
        ? "公開済み問題集が作者として登録されてから、プロフィールを公開できます。"
        : "保存できませんでした。入力内容と通信状態を確認してください。", "error");
    } finally {
      button.disabled = false;
    }
  }

  document.querySelectorAll("[data-community-pane]").forEach((button) => {
    button.addEventListener("click", () => setPane(button.dataset.communityPane));
  });
  $("mkCreatorSort")?.addEventListener("change", loadCreatorDirectory);
  $("mkCreatorRefreshBtn")?.addEventListener("click", loadCreatorDirectory);
  $("mkCreatorEditProfileBtn")?.addEventListener("click", () => { openCreatorEditor().catch((error) => { console.error(error); setStatus($("mkCreatorEditorStatus"), "プロフィールを開けませんでした。", "error"); }); });
  $("mkCreatorEditorForm")?.addEventListener("submit", (event) => { saveCreatorProfile(event).catch((error) => { console.error(error); setStatus($("mkCreatorEditorStatus"), "プロフィールを保存できませんでした。", "error"); }); });
  document.querySelectorAll("[data-creator-profile-close]").forEach((button) => button.addEventListener("click", () => closeModal(profileModal)));
  document.querySelectorAll("[data-creator-editor-close]").forEach((button) => button.addEventListener("click", () => closeModal(editorModal)));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeModal(profileModal);
      closeModal(editorModal);
    }
  });
  window.addEventListener("manakuru-auth-state-changed", () => {
    if (!directoryPane.hidden) loadCreatorDirectory();
  });
  window.addEventListener("pageshow", () => {
    if (!directoryPane.hidden) loadCreatorDirectory();
  });

  window.ManakuruCreatorCommunity = Object.freeze({ openProfile: openCreatorProfile, refreshDirectory: loadCreatorDirectory });
})();
