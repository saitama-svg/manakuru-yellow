# コード構造（v162の提供ファイルを確認）
| ファイル | 役割 |
|---|---|
| index.html | メイン画面、学習・成績・復習・問題集・バックアップ、クラウド橋渡し。大規模インラインJS/CSSあり |
| account-auth.js / css | 認証、プロフィール関連、学習ポイント、クラウド同期 |
| supabase-config.js | 接続設定。秘密鍵を追加しない |
| progression.js / css | XP・レベル・ランク、表示 |
| study-trends.js / css | 学習傾向 |
| mobile-ui.js / css | モバイルUI |
| battle.js / css | 対戦 |
| shared-library.js / shared-sets.json / creator-community.js | 共有・コミュニティ |
| announcements*.json / announcements.js / css | お知らせ |
| manatan-* / manakuru-*-official-data.js / *-course.html | 公式教材・講座 |
| sw.js / manifest.webmanifest | PWA・キャッシュ |

## 保存・同期
`STORAGE_PREFIX` は index.html 内で `wordRouletteV33:file:${STORAGE_INSTANCE_ID}`。既存キーを変更しない。XPキーは `${STORAGE_PREFIX}:progression-v1`。version:1, total, legacy, courses, day, daily, best。total/legacyは整数の0.1XP単位。dailyの値は下位2bitが回数（最大3）、bit2が克服済み。日付は端末のローカル日付。問題識別はNFKC・trim・ソート後の二重ハッシュ。
`window.ManakuruXP` の begin/checkpoint/answer/finish は通常学習、award/show は模擬テスト・まとめて勉強、initialize/courses は初期化・講座連携。呼び出し元を変更する際は全経路を確認。
`buildFullBackupPayload()` は format word-roulette-full-backup, version 6。storageEntries 等を含む。クラウド橋渡し `window.MANAKURU_CLOUD_DATA_BRIDGE` は collect/replace/isCloudKey を提供し、既存prefixの対象キーと講座キーを扱う。XPも対象prefixに含まれるが本番同期は未検証。
account-auth.js には profiles, manakuru_user_cloud_data へのアクセス、manakuru_save_cloud_data, manakuru_award_question_points, manakuru_award_review_cycle, manakuru_award_course_completion, manakuru_get_my_learning_points, manakuru_get_learning_leaderboard, manakuru_set_ranking_opt_in のRPC呼び出しがある。SQL/RLS/関数本体は提供ZIPにないため、権限や原子性を断定しない。

## 今後の設計
新規機能は可能な限り独立JS/CSS/JSONへ。コインはクライアントのXPや残高をそのまま信用しない。サーバー側で認証・付与根拠・一意イベント・残高更新を検証し、原子的に処理する。SQL実装前に現行スキーマ/RLSを確認。公開データと個人学習データを分離。キャッシュ更新時はsw.jsのバージョンと対象ファイルを確認。

仮MCは既存XP保存オブジェクトに追加。信頼できるサーバー残高ではない。
