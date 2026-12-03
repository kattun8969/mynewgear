# ConoHa cron入稿テスト：ZOOM NEURIG（2026-12-04）

## 現状（①記事制作）
- **記事の完成稿**：`articles/zoom-neurig/article.md`／PR #45
- **GitHubに書き込み済みの全量HTML**：`intake-staging/zoom-neurig-20261204/article.html`
- **schema1・draft・SHA-256付きマニフェスト**：`intake-staging/zoom-neurig-20261204/article.json`
- ConoHa共通リポジトリ `kattun8969/conoha-automation/article_package.py` の形式に合わせた。assets=[]の全量HTMLステージング版で、**既存WPへの書き込みはしていない**
- この会話で別途`ready.zip`（簡易接続テスト稿＋約80KBの文字入りWebPアイキャッチ）を生成・検証。ファイルの共有先は会話内sandbox、GitHubのバイナリには未登録。**接続テスト用ZIPは完成稿より短く、必ず非公開下書きとして扱う**
- WebPアイキャッチは**AI生成のイメージ画像**。描かれたNEURIG風機材は実物の正確な製品写真ではない。実際の商品画像はPochipp/ASP正式素材で別途表示する

## ②Work・ConoHa担当に引き継ぐ検証手順
1. ConoHaホスト上の`mynewgear-system` cronの現在の有効状態、ログ、GitHub intakeの対象リポジトリ／ブランチ／ディレクトリ／ZIP要件を**実際に確認**する。①にはConoHa SSH実行権限がないため、**稼働したとは報告していない**
2. 重複防止：WPに`zoom-neurig-guide`が既存公開／下書きとしてあるか調べる。試験だけのZIPは`zoom-neurig-cron-test`という別slug。両方同時に入稿しない
3. 最初は`ready.zip`をシステムの投入ディレクトリへ受け渡し、`article_package.py`検証と1回のcron ingestを**非公開下書きモードのみ**で実行。コマンドラインと配置先は実サーバーの仕様を確認して決定し、推測で操作しない
4. 実行後に処理件数・WordPressのdraft ID・WP APIから取得したslug・記事本文・メディアID・ログを記録。成功を確認してから、全量HTMLステージング版で本番用下書きを作成（あるいは既存試験稿を差分更新）
5. WebPアセットが自動でメディアに登録・アイキャッチに設定されるか検証する。単にZIP内に入っているだけではアイキャッチ設定完了ではない。画像を本文に入れる場合は、実際のWPメディアURLに置換
6. 現行購入候補 **NEURIG、BOSS GX-1、ZOOM MS-50G+、MS-70CDR+**のPochipp商品ID、正式な商品写真、もしもAmazon/楽天/Yahoo成果リンクを認証済みWP管理画面で確認。SoundHouseは提携済みアクセストレードの**正式ディープリンク**だけを設定
7. 正規の成果リンクがまだないものは、正しい商品名のショップ検索リンクを「通常リンク」として暫定利用可能。架空のトラッキングURL・ASP IDは禁止。広告リンクをZIP内に仮造しない
8. 公開前にPC・320px・375px、SANGO比較表の横スクロール、公式動画と関連記事を確認。**①の意図は公開ではなく、まず下書き入稿経路の実証**。公開は②／③の運用ルールに従う

## 再発防止・実測記録
- 一回目の接続確認ではログを取得し、`result=processed:1`とWP draft IDの存在が一致するまで「入稿成功」と呼ばない
- エラーなら種類（認証／ZIPフォーマット／GitHub取得／WP登録／WebP）ごとに原因を切り分け、無限に再実行しない
- GitHub Actions・重複cronジョブを新規作成せず、ConoHaの既存ジョブを再利用
- 当PRをレビュー・マージしない限り、GitHubのmainのみを巡回するcronからは作業ブランチ内の下書き素材を取得できない可能性がある。**この条件を確認する前に自動入稿されるとは説明しない**

## 残件と担当
| 内容 | 状態 | 担当 |
|---|---|---|
| 元記事→安全なHTMLへの変換、schema1マニフェスト | GitHub作業ブランチ完了 | ① |
| cron実行・GitHub intake・WordPress draft ID・ログ確認 | **未検証** | ConoHa基盤担当／②Work |
| 画像WebP生成、ZIPへの添付 | 会話内の簡易テストZIP完成 | ① |
| WP media登録・featured_media設定 | **未検証** | ②Work |
| Pochipp登録・正式ASP成果リンク設定 | **未設定** | ②Work |
| 本番公開とPC・スマホ確認 | **未実施** | ②Work／③ |
