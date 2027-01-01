# v255 統合上書き版
元の v244 本体ZIPと v255 累積差分を統合。v242との差分のみではなく本体一式です。v245単独差分は未確認。GitHub側の独自変更はバックアップし、比較してから上書きしてください。既存SQLは再実行不要。動画を含むため100ファイル未満ずつ、フォルダー構造を維持して反映してください。削除操作は行わないでください。

# マナクル YELLOW v255 累積差分

基準は manakuru-yellow-main (19).zip の中の manakuru-yellow-main フォルダー。v246、v250.3までの未反映差分とv254.1の動画案内を含みます。v255では初回案内も更新しました。

1. 元のフォルダーをバックアップし、作業用のコピーを作成します。累積差分は希望する版を１つだけ使います。
2. ZIPの中身を index.html と同じ階層に、media と tests の構造を維持して上書きします。削除と追加SQLは不要です。独自の変更があれば上書き前に差分を確認してください。
3. 作業用フォルダーから python -m http.server 8000 --bind 127.0.0.1 を実行し、ブラウザーで http://127.0.0.1:8000/ を開きます。ファイル直開きは非推奨です。学習設定の版と「その他」内の「使い方」を確認します。
4. 動画はMP4とRangeリクエストをサポートする配信環境を推奨します。最初の読み込みの際に動画本体は取得しません。通信できない場合は文章のヘルプを利用してください。

GitHub未反映。検証内容と残課題は TESTS.md 冒頭を参照してください。実際のアカウント操作、iOS実機、公開環境での更新は未確認です。

## 変更・追加ファイル（この手順書を除く）

- CHANGELOG.md
- SPECIFICATION.md
- TESTS.md
- V250.2.md
- V250.md
- announcements.json
- guide239.css
- guides254.css
- guides254.js
- home205.js
- index.html
- journey244.js
- media/basic254.mp4
- media/basic254.vtt
- media/course254.mp4
- media/course254.vtt
- media/manakuru-pv250.mp4
- media/observatory254.mp4
- media/observatory254.vtt
- media/pv250-poster.jpg
- release2365.json
- sw.js
- tests/achievements.test.cjs
- tests/analysis210.test.cjs
- tests/collection.test.cjs
- tests/focus206.test.cjs
- tests/friends198.test.cjs
- tests/guide255/chapters_offline.py
- tests/guide255/intro.py
- tests/guide255/media.py
- tests/guide255/qa.py
- tests/guides254.test.cjs
- tests/handwriting207.test.cjs
- tests/home205.test.cjs
- tests/input208.test.cjs
- tests/library211.test.cjs
- tests/missions.test.cjs
- tests/nav-finder.test.cjs
- tests/offline2134.cjs
- tests/performance2133.cjs
- tests/progression.test.cjs
- tests/registration-tools.test.cjs
- tests/release246.test.cjs
- tests/review209.test.cjs
- tests/rewards.test.cjs
- tests/seasons.test.cjs
- tests/shop.test.cjs
- tests/social199.test.cjs
- tests/social1992.test.cjs
- tests/stars.test.cjs
- tests/sync-safety.test.cjs
- tests/wallet.test.cjs
- tutorial238.css
- tutorial238.js
- update2365.js
