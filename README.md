# sg-games

claude.ai プロジェクト「ゲーム製作所」で作ったブラウザゲーム全25作の置き場です。st-gallery.net に並べるための原本で、ゲームを直すたびにここへ push します。

## 構成

```
games.json                 全作の一覧（取り込み側はこれを読む）
games/<フォルダ>/index.html  ゲーム本体。単一HTMLで完結
games/<フォルダ>/src/ など   ソースとビルド・テスト用スクリプト（任意）
```

- どのゲームも `index.html` 1枚で動きます。画像・音・3Dモデルはすべてコード生成で、外部読み込みは Google Fonts のみ。サーバー側の処理（PHP・API・DB）は不要です。
- 記録は各ゲームが localStorage に保存します（キー名はゲームごとに別なので、同じドメインに並べても衝突しません）。
- 全作がスマホ縦画面と PC 横画面の両方に対応しています。iframe で埋め込む場合は `allow="fullscreen; autoplay"` を付けてください。
- 灰域 HAIIKI には一人称版 `games/haiiki/fps.html` もあります（`games.json` の `extra_entries`）。

## games.json の項目

| 項目 | 内容 |
|---|---|
| `folder` | フォルダ名（URL の一部に使える英小文字） |
| `title` / `title_ja` / `title_en` | 表示名 |
| `description` | 一言説明 |
| `controls` | `keyboard` / `mouse` / `touch` |
| `entry` | 本体へのパス |
| `artifact` | claude.ai 上の公開版（現在はオーナーのみ閲覧可） |
| `kind` | `standard`（通常作）/ `pursuit`（元作を本気で追求した重めの版） |
| `order` | 制作順 |
| `updated` | 最終更新日（JST） |
| `size_bytes` | `index.html` のサイズ |
| `thumb` | サムネイル（1200×630 PNG、タイトル画面） |

## ビルド

`index.html` はビルド済みなので、そのまま配信できます。作り直す場合:

- 多くの作品: `sh games/<フォルダ>/src/build.sh`（`src/` の a.html と *.js を連結）
- 墜星・銃座: `cd games/<フォルダ> && npm i && ./build.sh`（esbuild + three）
