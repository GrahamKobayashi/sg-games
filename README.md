# sg-games

claude.ai プロジェクト「ゲーム製作所」で作ったブラウザゲーム全27作の置き場です。st-gallery.net に並べるための原本で、ゲームを直すたびにここへ push します。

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

## 表示グループ

`games.json` の `categories` に従って、**本気版**と**気軽に遊べる作品**を分けて表示してください（本気版が先）。本気版は今のところ墜星 TSUISEI・銃座 JUZA・白熱 HAKUNETSU・轍 WADACHI の4作です。

## games.json の項目

| 項目 | 内容 |
|---|---|
| `folder` | フォルダ名（URL の一部に使える英小文字） |
| `title` / `title_ja` / `title_en` | 表示名 |
| `description` | 一言説明 |
| `controls` | `keyboard` / `mouse` / `touch` / `gamepad` / `wheel`（ハンコン） |
| `entry` | 本体へのパス |
| `artifact` | claude.ai 上の公開版（現在はオーナーのみ閲覧可） |
| `category` | 表示グループ。`pursuit`（本気版）/ `standard`（気軽に遊べる作品）。表示名と並び順はトップの `categories` |
| `kind` | `category` と同じ値（旧項目・互換用） |
| `related` | 同じ元作から作った、もう一方の版のフォルダ（例: 弾帯 ↔ 銃座） |
| `order` | 制作順 |
| `updated` | 最終更新日（JST） |
| `size_bytes` | `index.html` のサイズ |
| `thumb` | サムネイル（1200×630 PNG、タイトル画面） |

## ビルド

`index.html` はビルド済みなので、そのまま配信できます。作り直す場合:

- 多くの作品: `sh games/<フォルダ>/src/build.sh`（`src/` の a.html と *.js を連結）
- 墜星・銃座・白熱・轍: `cd games/<フォルダ> && npm i && ./build.sh`（esbuild + three）
