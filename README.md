# LINE Conversion Tracker (LINE友だち追加計測ツール)

Web広告（Google/Meta）からLINE公式アカウントの「友だち追加」コンバージョンを正確に計測し、広告媒体のConversion APIに送信するシステムです。

## 機能

### 🎯 トラッキング機能
- URLパラメータ（gclid, fbclid）の自動取得
- Cookie/LocalStorageへの保存（30日間有効）
- フィンガープリント（IP/UserAgent）記録

### 🔗 LIFF連携計測（Phase 2）
- LIFFを使用した100%正確な計測
- ブラウザのtracking_idとLINE UserIDを直接紐付け
- IPマッチングをバックアップとして維持

### 📊 管理画面
- **ダッシュボード**: クリック数、CV数、CVRをリアルタイム表示
- **ログ一覧**: コンバージョンの詳細ログを確認
- **タグ発行**: LPに埋め込むJSタグをワンクリックでコピー

### 🚀 CAPI送信
- Meta Conversion API対応（モック実装済み）
- Google Ads Conversion API対応（モック実装済み）

## 技術スタック

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: Supabase (PostgreSQL)
- **Deployment**: Vercel対応

## セットアップ

### 1. 依存関係のインストール

```bash
npm install
```

### 2. 環境変数の設定

`.env.local`ファイルを作成し、以下の環境変数を設定してください：

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=your-supabase-url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# LINE
NEXT_PUBLIC_LIFF_ID=your-liff-id
NEXT_PUBLIC_LINE_BOT_URL=https://line.me/R/ti/p/@your-bot-id
LINE_CHANNEL_SECRET=your-channel-secret

# Tracker
NEXT_PUBLIC_TRACKER_DOMAIN=https://your-domain.com
```

### 3. データベースの設定

Supabaseの SQL Editor で `lib/supabase/schema.sql` の内容を実行してください。

### 4. LINE Developersの設定

1. **LIFFアプリの作成**
   - エンドポイントURL: `https://your-domain.com/liff/redirect`
   - スコープ: `profile`

2. **Messaging APIチャネルの設定**
   - Webhook URL: `https://your-domain.com/api/webhook`
   - Webhookを有効化

### 5. 開発サーバーの起動

```bash
npm run dev
```

## 使い方

### LPへのタグ埋め込み

1. 管理画面の「タグ発行」ページにアクセス
2. トラッキングタグをコピー
3. LPの`<head>`タグ内に貼り付け
4. LINE友だち追加ボタンに`data-line-add`属性を追加

```html
<!-- トラッキングタグ -->
<script 
  src="https://your-domain.com/tracker.js" 
  data-tracker-domain="https://your-domain.com"
  data-liff-id="YOUR_LIFF_ID"
  async>
</script>

<!-- LINE友だち追加ボタン -->
<a href="https://line.me/R/ti/p/@your-bot-id" data-line-add>
  LINE友だち追加
</a>
```

## ユーザーフロー

1. ユーザーが広告をクリック → LPに着地（?gclid=xxx）
2. トラッキングスクリプトがパラメータを保存
3. ユーザーがLINE追加ボタンをクリック
4. LIFFページでLINE UserIDを取得、tracking_idと紐付け
5. 友だち追加画面へリダイレクト
6. ユーザーが友だち追加
7. Webhookでコンバージョン確定、CAPIに送信

## ライセンス

MIT
