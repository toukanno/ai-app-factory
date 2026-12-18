# AI App Factory

AIと一緒にアプリを量産するためのモノレポです。
「Chrome Extensions」「Electron Apps」「Web Tools」の3カテゴリで既存の11本のアプリに Web ツール5本を追加した、計16本のツール集です。

## Developer Tools Portal

リポジトリのルートにあるポータルは、全16ツールの検索・種類別絞り込みを提供します。
新規 Web ツールはブラウザのみで処理し、入力内容を送信・保存しません。

| ツール | 機能 |
|---|---|
| JWT デコーダー | ヘッダー・ペイロードのデコード（署名検証なし） |
| UUID 生成 | UUID v4 を最大100件まとめて生成 |
| JSON 差分比較 | 追加・削除・変更を JSON Pointer で表示 |
| Cron 式ジェネレーター | 標準5フィールドの cron 式を生成 |
| SQL 簡易整形 | 基本的な SQL 句で改行（構文検証・実行なし） |

### ローカルで開く

Node.js 20 以上でテストを実行できます。ポータル本体には依存パッケージがありません。
ブラウザの ES Modules を利用するため、HTTP サーバー経由で開いてください。

```bash
python3 -m http.server 8000
```

http://localhost:8000 を開きます。既存の Desktop / Chrome Extension は各アプリの手順に従ってインストールしてください。

### GitHub Pages で公開する場合

Settings → Pages → Build and deployment で「Deploy from a branch」、main / (root) を選択してください。
公開 URL は https://toukanno.github.io/ai-app-factory/ になります（設定後）。

## Structure

```text
chrome-extensions/
  css-inspector/          # hover で margin/padding/font/size を表示
  margin-padding-viewer/  # box-model overlay (margin/padding/border/content)
  font-size-viewer/       # font-size / line-height / weight / family / color
  color-picker/           # EyeDropper + HEX/RGB/HSL コピー + 履歴

electron-apps/
  markdown-editor/        # split pane + live preview + open/save
  shortcut-launcher/      # URL/file/command ランチャー + hotkey
  image-compressor/       # drag & drop 圧縮 (JPEG/WEBP/PNG, resize)
  json-formatter/         # format / minify / sort / tree view

web-tools/
  regex-tester/           # ハイライト + マッチ一覧 + replace
  json-viewer/            # collapsible tree + 検索
  base64-encoder/         # text + file (data: URL)
```

## Quick check

```bash
npm run check
npm test
```

既存アプリの必須ファイルと追加したWebツールのユニットテストを確認します。

## 動かし方

### Chrome Extensions
1. Chrome の `chrome://extensions` で「デベロッパーモード」を ON。
2. 「パッケージ化されていない拡張機能を読み込む」で `chrome-extensions/<app>` を指定。

### Electron Apps
```bash
cd electron-apps/<app>
npm install
npm start
```

### Web Tools
各ディレクトリの `index.html` をブラウザで直接開くだけで動作します。
