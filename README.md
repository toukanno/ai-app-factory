# AI App Factory

AIと一緒にアプリを量産するためのモノレポです。
「Chrome Extensions」「Electron Apps」「Web Tools」の3カテゴリで計11本のアプリを揃えています。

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
```

各アプリの必須ファイルが揃っているかを確認します。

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
