# OneRise Core (ORC) 現状確認レポート
**バージョン:** v1.1
**確認日:** 2026年3月21日
**目的:** 開発委託・引き継ぎ時の齟齬ゼロ化

---

## ⚠️ このドキュメントの使い方

> 発注・委託・チーム共有時にこのファイルを渡してください。
> 「何が動いていて、何がモックで、何がバグか」を全て明記しています。

---

## 1. システム全体MAP（一目でわかる図）

```
┌──────────────────────────────────────────────────────────────┐
│                    ブラウザ (http://localhost:5174)            │
│                                                              │
│  ┌─────────────────┐  ┌──────────────────┐  ┌────────────┐  │
│  │  ダッシュボード   │  │  アンケート分析   │  │ 個人詳細   │  │
│  │  ★モックデータ   │  │  ★リアルデータ   │  │★ハイブリッド│  │
│  └─────────────────┘  └──────────────────┘  └────────────┘  │
└────────────────────────────┬─────────────────────────────────┘
                             │ HTTP API
┌────────────────────────────▼─────────────────────────────────┐
│               バックエンド (http://localhost:8000)             │
│                                                              │
│  /athletes   /consultations   /survey   /matching            │
│  ★リアル     ★リアル          ★リアル   △一部モック            │
└──────┬─────────────────────────────┬────────────────────────┘
       │                             │
┌──────▼──────┐               ┌──────▼──────────────┐
│  SQLite DB   │               │  Google Sheets CSV   │
│  orc_dev.db  │               │  （フォーム回答）      │
│  ★リアル     │               │  ★リアル              │
└─────────────┘               └─────────────────────┘
```

---

## 2. 機能ごとの「リアル／モック」完全一覧

| 画面 | コンポーネント | データ | 状態 |
|------|-------------|--------|------|
| ダッシュボード | KPIカード（4枚） | **モック** | `mock.ts` のハードコード値 |
| ダッシュボード | アスリート一覧テーブル | **モック** | `mock.ts` の5名固定 |
| ダッシュボード | セッション進捗カード | **モック** | `mock.ts` の進捗値 |
| ダッシュボード | スキルレーダーチャート | **モック** | ハードコード |
| ダッシュボード | マッチングカード | **モック** | `mock.ts` の4件固定 |
| ダッシュボード | スポンサーカード | **モック** | `mock.ts` の4社固定 |
| アンケート分析 | KPI（総合得点・回答者数など） | **リアル** | Google Sheetsから算出 |
| アンケート分析 | 4軸評価カード | **リアル** | Google Sheetsから算出 |
| アンケート分析 | Grade分布グラフ | **リアル** | Google Sheetsから算出 |
| アンケート分析 | 要支援アスリート一覧 | **リアル** | Google Sheetsから算出 |
| アンケート分析 | 個人別レポートカード | **リアル** | Google Sheetsから取得 |
| 個人ダッシュボード | 4軸評価ミニゲージ | **リアル** | Google Sheetsから取得 |
| 個人ダッシュボード | セッション進捗グリッド | **リアル**（DBが空なら空） | SQLite DBから取得 |
| 個人ダッシュボード | 総合得点バッジ | **リアル** | フロントで算出 |

---

## 3. バグ・不整合リスト（修正必須）

### 🔴 高優先度（動作に影響）

#### ~~BUG-01: マッチングエンドポイントのUUID型エラー~~ ✅ 修正済 (2026-03-21)
**場所:** `app/api/v1/endpoints/matching.py`
```python
# 修正後
matching = await db.get(Matching, matching_id)
```
**影響:** `PATCH /matching/{id}/status` が正常動作するようになった

---

#### ~~BUG-02: フロント側のaxis_scoresキー名不一致~~ ✅ 修正済 (2026-03-21)
**場所:** `frontend/src/hooks/useSurveyData.ts`
```typescript
// 修正後（anxiety_detailを削除、future_detailに統合）
future_detail: Record<string, number | null>;
```
**影響:** 未来軸の詳細データが正しく参照されるようになった

---

### 🟡 中優先度（機能が不完全）

#### BUG-03: 氏名の重複による検索の誤動作
**場所:** `frontend/src/components/survey/AthletePersonalDashboard.tsx`
**内容:** アスリートをDBから検索する際に `full_name` で検索しているが、
同姓同名が存在すると先に見つかった方を返す。
**対策:** メールアドレスとの照合、または選択UIの追加が必要。

---

#### BUG-04: バリュースコアが未実装（マッチング精度に影響）
**場所:** `app/services/matching_engine.py`
```python
def _values_score(...) -> float:
    return 50.0  # ← ハードコード。将来実装予定
```
**影響:** マッチングスコアの25%が常に50点固定

---

### 🟢 低優先度（UX改善）

#### BUG-05: サイドバーナビゲーションが非機能
**場所:** `frontend/src/components/Sidebar.tsx`
**内容:** Athletes・Sessions・Matchingなどのメニューをクリックしても画面が切り替わらない。
App.tsxの `setTab()` と未接続。

---

#### BUG-06: ダッシュボードが全てモックデータ
**場所:** `frontend/src/data/mock.ts`
**内容:** メインダッシュボードのKPI・テーブル・カードが全てハードコードされた固定値。
バックエンドのAPIを実際には呼んでいない。

---

## 4. API エンドポイント完全一覧

### アスリート管理 `/api/v1/athletes`

| メソッド | URL | 説明 | 状態 |
|---------|-----|------|------|
| POST | `/athletes/` | 登録 | ✅ 正常動作 |
| GET | `/athletes/` | 一覧（name/sport/statusフィルタ） | ✅ 正常動作 |
| GET | `/athletes/{id}` | 1件取得 | ✅ 正常動作 |
| PATCH | `/athletes/{id}` | 更新 | ✅ 正常動作 |
| DELETE | `/athletes/{id}` | 削除 | ✅ 正常動作 |

### セッション管理 `/api/v1/consultations`

| メソッド | URL | 説明 | 状態 |
|---------|-----|------|------|
| POST | `/consultations/` | 作成 | ✅ 正常動作 |
| GET | `/consultations/athlete/{id}` | 選手の全セッション | ✅ 正常動作 |
| GET | `/consultations/athlete/{id}/progress` | 進捗サマリ | ✅ 正常動作 |
| PATCH | `/consultations/{id}` | 更新（スコア記録含む） | ✅ 正常動作 |

### アンケート分析 `/api/v1/survey`

| メソッド | URL | 説明 | 状態 |
|---------|-----|------|------|
| GET | `/survey/responses` | 全回答者データ | ✅ 正常動作 |
| GET | `/survey/analytics` | 4軸集計ダッシュボード | ✅ 正常動作 |
| GET | `/survey/athlete/{name}` | 特定選手の回答 | ✅ 正常動作 |

### マッチング `/api/v1/matching`

| メソッド | URL | 説明 | 状態 |
|---------|-----|------|------|
| POST | `/matching/run` | マッチング実行 | ✅ 動作 |
| GET | `/matching/athlete/{id}` | 選手のマッチング一覧 | ✅ 動作 |
| PATCH | `/matching/{id}/status` | ステータス更新 | ❌ BUG-01（UUID型エラー） |

### スポンサー管理 `/api/v1/sponsors`

| メソッド | URL | 説明 | 状態 |
|---------|-----|------|------|
| POST | `/sponsors/` | 登録 | ✅ 正常動作 |
| GET | `/sponsors/` | 一覧 | ✅ 正常動作 |
| GET | `/sponsors/{id}` | 1件取得 | ✅ 正常動作 |
| PATCH | `/sponsors/{id}` | 更新 | ✅ 正常動作 |
| DELETE | `/sponsors/{id}` | なし | ❌ 未実装（is_activeフラグで代替） |

---

## 5. DBテーブル完全定義

### athletes（アスリート）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | VARCHAR(36) | ✅ | UUID主キー |
| full_name | VARCHAR | ✅ | 氏名 |
| email | VARCHAR | ✅ | ユニーク |
| sport | VARCHAR | ✅ | 種目 |
| sport_category | ENUM | - | team/individual/combat/other |
| birth_year | INTEGER | - | 生年 |
| career_start_year | INTEGER | - | 競技開始年 |
| career_end_year | INTEGER | - | 引退年 |
| status | ENUM | ✅ | active/transitioning/retired |
| skill_scores | JSON | - | スキル辞書 |
| market_value_score | FLOAT(0-100) | - | 市場価値スコア |
| notes | TEXT | - | メモ |
| created_at | DATETIME | 自動 | |
| updated_at | DATETIME | 自動 | |

### consultations（セッション）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | VARCHAR(36) | ✅ | UUID主キー |
| athlete_id | VARCHAR(36) | ✅ | 外部キー |
| session_number | INTEGER(1-15) | ✅ | セッション番号 |
| session_date | VARCHAR(20) | - | YYYY-MM-DD |
| status | ENUM | ✅ | scheduled/completed/cancelled |
| score | INTEGER(0-100) | - | セッション評価点 |
| duration_minutes | INTEGER | - | 実施時間 |
| agenda | TEXT | - | アジェンダ |
| summary | TEXT | - | まとめ |
| diagnosis_snapshot | JSON | - | 診断スナップショット |
| created_at | DATETIME | 自動 | |
| updated_at | DATETIME | 自動 | |

### sponsors（スポンサー）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | VARCHAR(36) | ✅ | UUID主キー |
| name | VARCHAR | ✅ | 企業名 |
| sponsor_type | ENUM | ✅ | corporate/school/startup/npo/other |
| is_active | BOOLEAN | ✅ | 有効フラグ |
| desired_skills | JSON | - | 希望スキル辞書 |
| desired_sport_categories | JSON | - | 希望種目カテゴリ |
| matching_weights | JSON | - | マッチング重み |
| contact_email | VARCHAR | - | 連絡先 |
| budget | FLOAT | - | 支援予算 |
| created_at | DATETIME | 自動 | |
| updated_at | DATETIME | 自動 | |

### matchings（マッチング）

| カラム | 型 | 必須 | 説明 |
|--------|-----|------|------|
| id | VARCHAR(36) | ✅ | UUID主キー |
| athlete_id | VARCHAR(36) | ✅ | 外部キー |
| sponsor_id | VARCHAR(36) | ✅ | 外部キー |
| overall_score | FLOAT | - | 総合スコア |
| skill_score | FLOAT | - | スキル一致スコア |
| sport_category_score | FLOAT | - | 種目一致スコア |
| values_score | FLOAT | - | 価値観スコア（現在固定50） |
| status | ENUM | ✅ | suggested/introduced/.../rejected |
| is_agent_approved | BOOLEAN | - | エージェント承認フラグ |
| created_at | DATETIME | 自動 | |
| updated_at | DATETIME | 自動 | |

---

## 6. アンケート（4軸診断）の完全仕様

### フォーム設問 → 分析キー マッピング

| 設問（Googleフォームのタイトルと完全一致必須） | 分析キー | 軸 |
|----------------------------------------------|---------|-----|
| これまで引退後のセカンドキャリアについてどれくらい考えてきましたか？ | career_consideration | 過去 |
| これまでセカンドキャリアについてサポートを受けられる機会はどれくらいありましたか？ | support_opportunity | 過去 |
| セカンドキャリアで活かせる強み・スキルは明確化していますか？ | skill_clarity | 過去 |
| これからのキャリアをサポートしてくれる体制が周囲にありますか？ | support_system | 現在 |
| セカンドキャリアとして実現したいビジョン・目標は明確化していますか？ | vision_clarity | 現在 |
| セカンドキャリアとしてのビジョン・目標の実現に向けて具体的に行動できていますか？ | action_level | 現在 |
| セカンドキャリアに向けて足りないと思うスキルや知識は明確化していますか？ | missing_skill_clarity | 現在 |
| セカンドキャリアにおいても現在のスポーツに関わっていたいと思いますか？ | sport_involvement | 未来（主スコア） |
| 将来のキャリアに対する不安をどれくらい感じますか？ | career_anxiety | 未来（不安）|
| 引退後の資産形成に関する知識を持っていますか？ | asset_knowledge | 金融 |
| 引退後の生活に向けた資産形成の準備はできていますか？ | asset_preparation | 金融 |
| 将来的な資産形成に関する目標と計画は明確化していますか？ | asset_plan | 金融 |
| 引退後の経済的安定に不安は感じますか？ | economic_anxiety | 金融（不安） |

> ⚠️ **重要**: Googleフォームの設問タイトルが上記と1文字でも違うとデータが取れません。
> バックエンドは部分一致で照合していますが、大幅な変更は避けてください。

### スコア方向の定義

```
通常設問（高スコア = 準備できている = 良い状態）
  1 = まったく当てはまらない
  6 = とても当てはまる

不安設問（高スコア = 不安が大きい = 要支援）
  career_anxiety, economic_anxiety が対象
  1 = 全く感じない
  6 = とても強く感じる
```

### 軸スコア計算式

```
過去スコア    = (career_consideration + support_opportunity + skill_clarity) / 3

現在スコア    = (support_system + vision_clarity + action_level + missing_skill_clarity) / 4

未来スコア    = sport_involvement（平均）  ← ゲージ表示用
未来不安      = career_anxiety             ← グレード判定用

金融スコア    = (asset_knowledge + asset_preparation + asset_plan) / 3
金融不安      = economic_anxiety            ← 別途表示

総合得点(0-100) = 以下6値を平均後、(平均 - 1) / 5 × 100 に正規化
  [過去, 現在, sport_involvement, (7 - career_anxiety), 金融, (7 - economic_anxiety)]
```

### グレード判定基準

**過去・現在軸**
| グレード | スコア | 評価タイトル |
|---------|--------|------------|
| A | ≥4.5 | 強固な基盤 / ビジョンと行動が揃っている |
| B | 3.5〜4.4 | 意識はある / 方向性が見え始めている |
| C | 2.5〜3.4 | 準備不足 / ビジョン・行動の強化が必要 |
| D | <2.5 | 初期段階 / 今すぐ行動開始が必要 |

**未来軸（career_anxiety 不安スコアで判定）**
| グレード | 不安スコア | 評価タイトル |
|---------|-----------|------------|
| A | ≤2.0 | 不安が少なく前向き |
| B | 2.1〜3.0 | 適度な緊張感で向き合えている |
| C | 3.1〜4.0 | 不安が行動の妨げになり始めている |
| D | >4.0 | 強い不安・早急なサポートが必要 |

**金融軸（literacy × anxiety の2×2マトリクス）**
| literacy | anxiety | グレード | 評価 |
|---------|---------|---------|------|
| 高(≥3.5) | 低(<3.5) | A | 知識・計画が整っている |
| 高(≥3.5) | 高(≥3.5) | B | 知識はあるが不安が残存 |
| 低(<3.5) | 低(<3.5) | C | 知識不足（不安は低め） |
| 低(<3.5) | 高(≥3.5) | D | 知識不足×高不安 早急対応必要 |

---

## 7. 環境設定の完全チェックリスト

### 起動前に確認すること

```bash
# 1. Python バージョン確認（3.9以上）
python3 --version

# 2. 仮想環境の有効化
source .venv/bin/activate

# 3. 必要パッケージのインストール
pip install -r requirements.txt

# 4. .envファイルの存在確認
cat .env | grep GOOGLE_SHEET_ID
```

### .env の必須項目

```env
# 必須
DATABASE_URL=sqlite+aiosqlite:///./orc_dev.db
DEBUG=true
GOOGLE_SHEET_ID=（スプレッドシートID 44文字前後）
GOOGLE_SHEET_GID=（シートGID 数字）

# 任意（デフォルト値あり）
APP_NAME=OneRise Core (ORC)
APP_VERSION=0.1.0
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:5174
```

### Google Sheets 公開設定確認

```
Googleフォーム
  → 回答タブ → スプレッドシートにリンク
  → 生成されたスプレッドシートを開く
  → 共有 → 「リンクを知っている全員」→ 閲覧者
  → URLの /d/ 以降の文字列が GOOGLE_SHEET_ID
  → URLの gid= 以降の数字が GOOGLE_SHEET_GID
```

---

## 8. 未実装・将来対応リスト

| 項目 | 優先度 | 工数目安 | 備考 |
|------|--------|---------|------|
| ダッシュボードを実データに切り替え | 高 | 20h | mock.ts の廃止 |
| サイドバーナビゲーション接続 | 高 | 5h | App.tsxのsetTab呼び出し |
| マッチングUUID型バグ修正 | 高 | 1h | BUG-01 |
| axis_scoresキー名修正 | 中 | 1h | BUG-02 |
| 金融リテラシー4軸（完全統合） | 中 | 10h | 現在は動作中 |
| バリュースコア実装 | 中 | 15h | 現在固定50点 |
| ログイン認証（JWT） | 中 | 20h | 現在なし |
| スポンサー削除エンドポイント | 低 | 2h | is_activeで代替中 |
| 本番DB（PostgreSQL）移行 | 低 | 10h | .env.exampleに記載 |
| セッションスコア入力UI | 低 | 8h | APIは実装済み |

---

## 9. 開発環境起動コマンド（コピペ用）

```bash
# ── バックエンド起動 ──
cd /Users/matsunagakenjiro/onerise-project-os
source .venv/bin/activate
uvicorn app.main:app --reload --port 8000

# ── フロントエンド起動 ──
cd /Users/matsunagakenjiro/onerise-project-os/frontend
npm run dev

# ── アクセスURL ──
フロントエンド: http://localhost:5174
API:           http://localhost:8000/docs  （Swagger UI）
```

---

## 10. 委託時の引き継ぎチェックリスト

```
渡すもの:
  □ このドキュメント（ORC_現状確認レポート.md）
  □ ORC_仕様書_v1.0.md
  □ .env.example（シークレット除外版）
  □ GitHubリポジトリのアクセス権限

確認すること:
  □ BUG-01〜06 の認識を共有したか
  □ モックデータとリアルデータの区別を説明したか
  □ Googleフォームの設問タイトルを変えてはいけないことを説明したか
  □ SQLiteは開発用でありPostgreSQLへの移行が本番前に必要なことを説明したか
  □ SECRET_KEY の変更が本番前必須であることを説明したか

受け入れ条件（検収基準）:
  □ BUG-01（マッチングUUID）が修正されていること
  □ BUG-02（axisキー名）が修正されていること
  □ 既存のアンケート分析機能が壊れていないこと
  □ http://localhost:8000/docs でAPI全エンドポイントが確認できること
```

---

*OneRise Core ORC — 現状確認レポート v1.1 作成: 2026年3月21日*
