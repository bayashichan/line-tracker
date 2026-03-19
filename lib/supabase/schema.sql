-- LINE Conversion Tracker - Supabase Schema
-- このSQLをSupabaseのSQL Editorで実行してください

-- clicksテーブル: クリック情報を保存
CREATE TABLE IF NOT EXISTS clicks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  gclid TEXT,
  fbclid TEXT,
  ip_address TEXT,
  user_agent TEXT,
  referrer TEXT,
  line_user_id TEXT UNIQUE,  -- LIFF紐付け用
  test_event_code TEXT,      -- Metaテストイベントコード用
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_clicks_session_id ON clicks(session_id);
CREATE INDEX IF NOT EXISTS idx_clicks_ip_address ON clicks(ip_address);
CREATE INDEX IF NOT EXISTS idx_clicks_line_user_id ON clicks(line_user_id);
CREATE INDEX IF NOT EXISTS idx_clicks_created_at ON clicks(created_at);

-- conversionsテーブル: コンバージョン情報を保存
CREATE TABLE IF NOT EXISTS conversions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  click_id UUID REFERENCES clicks(id),
  line_user_id TEXT NOT NULL,
  platform TEXT,  -- 'google' or 'meta'
  status TEXT DEFAULT 'sent',  -- 'sent' or 'failed'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- インデックス作成
CREATE INDEX IF NOT EXISTS idx_conversions_click_id ON conversions(click_id);
CREATE INDEX IF NOT EXISTS idx_conversions_line_user_id ON conversions(line_user_id);
CREATE INDEX IF NOT EXISTS idx_conversions_created_at ON conversions(created_at);

-- Row Level Security (RLS) を有効化
ALTER TABLE clicks ENABLE ROW LEVEL SECURITY;
ALTER TABLE conversions ENABLE ROW LEVEL SECURITY;

-- サービスロールからのアクセスを許可
CREATE POLICY "サービスロールはclicksテーブルにフルアクセス" ON clicks
  FOR ALL USING (true);

CREATE POLICY "サービスロールはconversionsテーブルにフルアクセス" ON conversions
  FOR ALL USING (true);

-- 既存のテーブルにカラムを追加する場合（追加済みならスキップされます）
-- ALTER TABLE clicks ADD COLUMN IF NOT EXISTS test_event_code TEXT;
