# マナクル YELLOW v256 導入手順

GitHubへの反映は行っていません。次のうち該当するZIPを１つだけ使用します。

- v255 / v255.1 用は manakuru-v255-to-v256-diff.zip。v255.1の修正も含みます。ガイド動画は手元のものを使います。
- v246 用は manakuru-v246-to-v256-diff.zip。manakuru-yellow-main (20).zip を基準に、紹介PVとガイド動画３本を含みます。

1. 現在のフォルダーをバックアップし、独自の編集があれば上書き前に比較してください。
2. 選んだ差分を解凍し、中身を既存の index.html と同じ階層へ上書きします。tests や media は階層を維持して結合し、既存フォルダーを削除しないでください。SQL実行、既存ファイルの削除、ブラウザーの保存データ消去は不要です。
3. ローカルで試す場合は、反映後のフォルダーで python -m http.server 8000 --bind 127.0.0.1 を実行し、http://127.0.0.1:8000/ を開きます。動画のシークにはRange配信に対応した環境を推奨します。
4. 学習設定の「アプリ情報・更新」で v256 を確認し、初回案内、学習の再開、復習、ガイド再生を確認します。古い版が表示される場合は編集中の内容を保存し、更新確認後に再読み込みしてください。

変更の内容は CHANGELOG.md、検証範囲と残課題は TESTS.md にあります。テストは tests/ を使用してください。過去のZIP直下にあった旧テスト３件は v246 の内容にそろえています。比較用HTMLは単体の見本で、公開時のアップロードは不要です。

## v255 / v255.1 からの変更・追加ファイル

- CHANGELOG.md
- INSTALL-YELLOW.md
- SPECIFICATION.md
- TESTS.md
- announcements.json
- friends198.test.cjs
- guides254.js
- home205.css
- home205.js
- index.html
- release2365.json
- review209.test.cjs
- seasons.test.cjs
- sw.js
- tests/guide255/chapters_offline.py
- tests/guide255/home256.py
- tutorial238.js
- update2365.js

## v246 からの変更・追加ファイル

- CHANGELOG.md
- INSTALL-YELLOW.md
- SPECIFICATION.md
- TESTS.md
- V250.2.md
- V250.md
- announcements.json
- guide239.css
- guides254.css
- guides254.js
- home205.css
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
- tests/guide255/home256.py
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
