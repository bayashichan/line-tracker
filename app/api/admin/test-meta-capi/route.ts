import { NextRequest, NextResponse } from 'next/server'
import { sendMetaConversion } from '@/lib/capi/meta'

/**
 * Meta CAPI テスト送信 API
 * 管理画面からのテスト送信リクエストを処理します
 */
export async function POST(request: NextRequest) {
    try {
        // 認証チェック
        const adminKey = process.env.ADMIN_API_KEY
        const authHeader = request.headers.get('x-admin-key')

        if (!adminKey) {
            return NextResponse.json({ error: 'ADMIN_API_KEYが設定されていません' }, { status: 403 })
        }

        if (authHeader !== adminKey) {
            return NextResponse.json({ error: '認証に失敗しました' }, { status: 401 })
        }

        const body = await request.json()
        const { fbclid, eventName, testEventCode } = body

        if (!fbclid) {
            return NextResponse.json({ error: 'fbclidは必須です' }, { status: 400 })
        }

        // IPアドレスとUserAgentを取得
        const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] ||
            request.headers.get('x-real-ip') ||
            '127.0.0.1'
        const userAgent = request.headers.get('user-agent') || 'TestAgent'

        // Meta CAPI送信
        const result = await sendMetaConversion(
            fbclid,
            eventName || 'Lead',
            ipAddress,
            userAgent,
            `test_evt_${Date.now()}`,
            testEventCode
        )

        return NextResponse.json(result)
    } catch (error: any) {
        console.error('[Test Meta API] エラー:', error)
        return NextResponse.json(
            { error: '送信中にエラーが発生しました', details: error.message },
            { status: 500 }
        )
    }
}
