import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'

/**
 * クリック記録API
 * LPからの広告パラメータを受け取り、DBに保存します
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { sessionId, gclid, fbclid, referrer, test_event_code } = body

        if (!sessionId) {
            return NextResponse.json(
                { error: 'sessionIdは必須です' },
                { status: 400 }
            )
        }

        // IPアドレスとUserAgentを取得
        const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] ||
            request.headers.get('x-real-ip') ||
            'unknown'
        const userAgent = request.headers.get('user-agent') || 'unknown'

        // DBに保存
        // upsertの代わりに手動チェック（session_idユニーク制約エラー回避のため）
        const { data: existing } = await supabaseAdmin
            .from('clicks')
            .select('id')
            .eq('session_id', sessionId)
            .maybeSingle()

        let data;
        let updateError;

        const recordData = {
            session_id: sessionId,
            gclid: gclid || null,
            fbclid: fbclid || null,
            ip_address: ipAddress,
            user_agent: userAgent,
            referrer: referrer || null,
            test_event_code: test_event_code || null,
        }

        if (existing) {
            // 更新
            const result = await supabaseAdmin
                .from('clicks')
                .update(recordData)
                .eq('id', existing.id)
                .select()
                .single()
            data = result.data
            updateError = result.error
        } else {
            // 新規作成
            const result = await supabaseAdmin
                .from('clicks')
                .insert(recordData)
                .select()
                .single()
            data = result.data
            updateError = result.error
        }

        if (updateError) {
            console.error('[Track API] DB保存エラー:', updateError)

            return NextResponse.json({
                error: 'データ保存に失敗しました',
                details: updateError
            }, { status: 500 })
        }

        console.log('[Track API] クリック記録成功:', {
            sessionId,
            gclid,
            fbclid,
            ipAddress,
        })

        return NextResponse.json({ success: true, id: data.id })
    } catch (error: any) {
        console.error('[Track API] エラー:', error)

        // デバッグ用：環境変数チェック
        const debugInfo = {
            hasUrl: !!process.env.NEXT_PUBLIC_SUPABASE_URL,
            hasServiceKey: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
            errorMsg: error?.message || String(error)
        }

        return NextResponse.json(
            { error: '内部エラーが発生しました', debug: debugInfo },
            { status: 500 }
        )
    }
}

/**
 * GETリクエスト - リダイレクト用
 * LINEへのリダイレクト前にクリックを記録
 */
export async function GET(request: NextRequest) {
    const searchParams = request.nextUrl.searchParams
    const sessionId = searchParams.get('session_id')
    const lineUrl = process.env.NEXT_PUBLIC_LINE_BOT_URL || 'https://line.me'

    if (sessionId) {
        const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] ||
            request.headers.get('x-real-ip') ||
            'unknown'
        const userAgent = request.headers.get('user-agent') || 'unknown'

        // クリック時間を更新
        await supabaseAdmin
            .from('clicks')
            .update({
                ip_address: ipAddress,
                user_agent: userAgent,
            })
            .eq('session_id', sessionId)

        console.log('[Track API] リダイレクト記録:', sessionId)
    }

    return NextResponse.redirect(lineUrl)
}
