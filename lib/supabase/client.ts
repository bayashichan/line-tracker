import { createClient, SupabaseClient } from '@supabase/supabase-js'

// 環境変数のデフォルト値（ビルド時エラー防止用）
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder.supabase.co'
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key'
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'placeholder-service-key'

// 環境変数が設定されているかチェック
const isConfigured =
  process.env.NEXT_PUBLIC_SUPABASE_URL &&
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// クライアントサイド用 (ブラウザで使用)
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// サーバーサイド用 (API Routesで使用)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey)

// 設定状態を確認するヘルパー関数
export function isSupabaseConfigured(): boolean {
  return Boolean(isConfigured)
}

// Database Types (Supabase CLI で自動生成可能)
export interface Click {
  id: string
  session_id: string
  gclid: string | null
  fbclid: string | null
  ip_address: string | null
  user_agent: string | null
  referrer: string | null
  line_user_id: string | null
  test_event_code: string | null
  created_at: string
}

export interface Conversion {
  id: string
  click_id: string | null
  line_user_id: string
  platform: string | null
  status: string
  created_at: string
}
