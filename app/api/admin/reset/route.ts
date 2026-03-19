import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'

/**
 * [開発用] データリセットAPI
 * クリックログとコンバージョンログを全削除します
 * ADMIN_API_KEY 環境変数による認証が必要
 */
export async function DELETE(request: NextRequest) {
    try {
        // 認証チェック
        const adminKey = process.env.ADMIN_API_KEY
        const authHeader = request.headers.get('x-admin-key') ||
            new URL(request.url).searchParams.get('key')

        if (!adminKey) {
            return NextResponse.json({ error: 'ADMIN_API_KEYが設定されていません' }, { status: 403 })
        }

        if (authHeader !== adminKey) {
            return NextResponse.json({ error: '認証に失敗しました' }, { status: 401 })
        }
        // コンバージョンログ削除
        const { error: cvError } = await supabaseAdmin
            .from('conversions')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000') // 全件削除のためのHack（削除条件がないとエラーになる場合があるため）

        if (cvError) {
            console.error('[Reset API] CV削除エラー:', cvError)
            return NextResponse.json({ error: 'コンバージョン削除失敗' }, { status: 500 })
        }

        // クリックログ削除
        const { error: clickError } = await supabaseAdmin
            .from('clicks')
            .delete()
            .neq('id', '00000000-0000-0000-0000-000000000000')

        if (clickError) {
            console.error('[Reset API] Click削除エラー:', clickError)
            return NextResponse.json({ error: 'クリック削除失敗' }, { status: 500 })
        }

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('[Reset API] エラー:', error)
        return NextResponse.json({ error: '内部エラー' }, { status: 500 })
    }
}
