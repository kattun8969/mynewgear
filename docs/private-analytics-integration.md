# 非公開のマーケティングデータ連携

## 構成
GA4 Data API / Search Console API → 所有者のGoogle Apps Script → 非公開Googleスプレッドシート → ChatGPT Google Drive連携。
ASPは公式の成果レポートCSVを非公開シートへ取り込み。パートナー向け成果APIは公式利用条件・認証方法確認後のみ追加。
Windsor.aiは別案。無料枠は1ソース、複数ソースは有料になる可能性があるため、契約なしでGoogle公式APIを優先。

## 安全
公開GitHubにはコードと手順のみ。認証情報、実績、広告識別子、CSV、OAuthトークンを保存しない。
Google APIは analytics.readonly / webmasters.readonly。Googleアカウント本人の承認が必要。
Google Sheetsは非公開。ChatGPT連携アカウントに閲覧権限を付ける場合も必要最小限。
定期トリガー・GitHub Actionsは今回作成しない。手動更新から開始。

## 設定
1. GA4管理画面で数値のプロパティIDを確認（G-から始まる測定IDとは異なる）。
2. Search Consoleで対象プロパティの正確な文字列を確認。sc-domain:mynewgear.cyou または https://mynewgear.cyou/。
3. 非公開のGoogleスプレッドシートを作り、拡張機能→Apps Scriptを開く。
4. scripts/analytics-sheet/Code.gs と appsscript.json を設定。プロジェクト設定からマニフェスト表示を有効化。
5. Apps Scriptと紐付くGoogle Cloudプロジェクトで Google Analytics Data API と Google Search Console API を有効化。必要なら標準Cloudプロジェクトへ紐付け、OAuth同意画面を設定。
6. setupAnalytics を実行し、設定シートにサイト名・GA4 ID・Search Consoleプロパティを入力。
7. refreshAnalytics を実行して本人のOAuth承認を行う。期間は共通の確定データを優先して4日前までの28日間。
8. ASP CSVは各ASPの管理画面でサイトと期間を指定して取得し、非公開シートに貼り付ける。発生/承認/却下と発生日/承認日を区別。異なる粒度のレポートを足し合わせない。
9. Google Drive連携でシートを読み取れることを確認。実データ取得成功まで連携完了と扱わない。

## 指標
GA4: ページ別閲覧、セッション、アクティブユーザー。クリックイベントは既存計測の確認後追加。
GSC: ページ別、検索語別のクリック、表示、CTR、平均順位。APIの行数制限・匿名クエリ等で全数とは一致しないことがある。
GA4はプロパティ全体を対象にhostnameフィルタ。GSCは指定プロパティを対象にURLのhostnameを確認する。別サイトとの混同を避ける。
ASP: 発生・承認・却下件数、承認額、プログラム、サイト。記事別帰属は識別情報がある場合だけ。
