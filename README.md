# OneRise Core (ORC)

アスリートの現役診断からセカンドキャリア支援までを一気通貫で管理するシステム。

## ディレクトリ構造

```
onerise-project-os/
├── app/
│   ├── api/
│   │   └── v1/
│   │       ├── endpoints/
│   │       │   ├── athletes.py       # アスリートCRUD
│   │       │   ├── consultations.py  # セッション管理
│   │       │   ├── sponsors.py       # スポンサーCRUD
│   │       │   └── matching.py       # マッチング実行
│   │       └── router.py
│   ├── core/
│   │   └── config.py                 # 環境変数・設定
│   ├── db/
│   │   ├── base.py                   # DeclarativeBase + TimestampMixin
│   │   └── session.py                # 非同期DBセッション
│   ├── models/
│   │   ├── athlete.py                # アスリートカルテ
│   │   ├── consultation.py           # セッション（最大15回）
│   │   ├── sponsor.py                # スポンサー企業
│   │   ├── career_path.py            # 進路管理
│   │   └── matching.py               # マッチング結果
│   ├── schemas/                      # Pydanticスキーマ
│   ├── services/
│   │   └── matching_engine.py        # マッチングロジック
│   └── main.py                       # FastAPIアプリ起動点
├── alembic/                          # DBマイグレーション
├── tests/
├── docker-compose.yml
├── Dockerfile
├── requirements.txt
└── .env.example
```

## クイックスタート

### 1. 環境変数の設定

```bash
cp .env.example .env
```

### 2. Docker で起動（推奨）

```bash
docker-compose up -d
```

API は `http://localhost:8000` で起動します。

### 3. ローカル起動（Docker なし）

```bash
# 仮想環境の作成
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate

# 依存パッケージのインストール
pip install -r requirements.txt

# PostgreSQL を別途起動しておく
# .env の DATABASE_URL を設定

# DBマイグレーション
alembic upgrade head

# サーバー起動
uvicorn app.main:app --reload
```

## API ドキュメント

起動後、以下のURLで自動生成ドキュメントを確認できます：

- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## 主要APIエンドポイント

| メソッド | パス | 説明 |
|---------|------|------|
| POST | `/api/v1/athletes/` | アスリート登録 |
| GET | `/api/v1/athletes/` | 一覧取得（競技・ステータスでフィルタ） |
| PATCH | `/api/v1/athletes/{id}` | カルテ更新（診断スコア含む） |
| POST | `/api/v1/consultations/` | セッション記録 |
| GET | `/api/v1/consultations/athlete/{id}/progress` | 進捗確認 |
| POST | `/api/v1/matching/run` | マッチング実行 |
| PATCH | `/api/v1/matching/{id}/status` | 紹介→商談→成立/不成立 |

## データモデル概要

```
Athlete ──< Consultation  （1名 : 最大15セッション）
Athlete ──  CareerPath    （1名 : 1進路プラン）
Athlete ──< Matching      （多数のスポンサー候補）
Sponsor ──< Matching
```

## マッチングアルゴリズム

スキル適合度（50%）+ 競技カテゴリ（25%）+ 価値観（25%）の重み付けスコアで算出。
スポンサーごとに重みをカスタマイズ可能。

## マイグレーション

```bash
# マイグレーションファイル生成
alembic revision --autogenerate -m "description"

# マイグレーション適用
alembic upgrade head

# ロールバック
alembic downgrade -1
```
