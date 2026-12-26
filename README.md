# learn-rdf

RDFを知らない人が、操作しながら考え方を学ぶ教材。Angular 22、Ionic 9、[eslint-plugin-stoic-angular](https://github.com/lacolaco/stoic-angular) で作っている。

```bash
npm ci          # 最初に1回。依存パッケージを入れる
npm start       # 開発サーバー
npm run lint    # stoic-angular を全ルール既定値で実行
npm test        # 単体テスト
npm run build   # dist/ に出力。相対パスだけを使うので、どこに置いても動く
```

## 公開

main に push すると、GitHub Actions（`.github/workflows/pages.yml`）がリント、テスト、ビルドをして、GitHub Pages（<https://hideokamoto.github.io/learn-rdf/>）に公開する。プルリクエストでは公開せず、ビルドまで行う。

Pages の有効化とリポジトリの設定は、Terraform（`circleci-infra` の `projects/learn-rdf/github.tf`）で管理する。画面からは変えない。

## 構成

```
src/app/
  core/      進み具合の保存、ステージの一覧、URLとスクロール
  shared/    frame（枠） progress（区切りの進み具合） completion（完了画面） graph（図） triple（文） quiz（選択肢・判定・用語カード）
  pages/     home / tutorial / stage1 / stage2 / lesson（ステージ3と4）
```

- **教材の文章はデータに置く。** 画面の部品は、受け取ったものを見せるだけにする。
- **色の役割は決まっている。** 緑は正解だけ。もの・ひとは青、関係は茶、値は紫。
- **状態は1か所。** ステージごとに `*-session.ts`（純粋な関数。いまの状態と操作から次の状態を返す）と `*-store.ts`（`@Service()`。状態を signal で持ち、進み具合を保存する）に分ける。タブを行き来しても、store が残るので途中の状態は消えない。
- **「始めた」「クリアした」の記録は `app-stage-frame` が付ける。** 各ステージは `finished` を渡す。
- **保存データは信用しない。** キー `rdf-tutorial:v1` と形は公開済みなので変えない。読むときに `clampInt` で範囲内へ直す。

## 決まりごと

- リントの例外は作らない。`eslint-disable`、ルールの緩和、対象の除外はしない。
- CSSはすべて `@layer components` の中に書き、色と長さは `src/styles.css` の変数を使う。Ionic の一部（`ion-card-content`、`ion-label`）は `@layer` より強いスタイルを後から入れるので使わない。
- Ionic の見た目は、全端末で `md` に固定する（`app.config.ts`）。配色は `md` に合わせてあり、iOS 風の部品では選択中のタブの文字が消える。
- 画面の案内は `Scroller` に任せる。相手の要素には `data-anchor="名前"` を付ける。
- URLは `#stage1` の形。アーティファクトで通るのがこの形だけなので、`FragmentLocation` で合わせている。

## ライセンス

[MIT](LICENSE)
