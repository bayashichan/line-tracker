import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'
import { sendMetaConversion } from '@/lib/capi/meta'
import { sendGoogleConversion } from '@/lib/capi/google'
import crypto from 'crypto'

/**
 * LINE Webhook受信API
 * LINEプラットフォームからのWebhook（友だち追加イベント）を受け取り、
 * コンバージョンを記録してCAPIに送信します。
 * 
 * 処理後、設定されたURLにWebhookを転送します（Lメッセージ等との併用対応）
 */

// 転送先URL（Lメッセージなど）
const FORWARD_WEBHOOK_URL = process.env.FORWARD_WEBHOOK_URL || 'https://cb.lmes.jp/line/callback/add/64376'

interface LineEvent {
    type: string
    source: {
        userId: string
        type: string
    }
    timestamp: number
    replyToken?: string
}

interface LineWebhookBody {
    events: LineEvent[]
    destination?: string
}

// LINE署名を検証
function verifySignature(body: string, signature: string): boolean {
    const channelSecret = process.env.LINE_CHANNEL_SECRET

    if (!channelSecret) {
        // 環境変数未設定の場合はスキップ（開発・テスト用）
        console.log('[Webhook] LINE_CHANNEL_SECRET未設定のため署名検証をスキップ')
        return true
    }

    const hash = crypto
        .createHmac('sha256', channelSecret)
        .update(body)
        .digest('base64')

    if (hash === signature) {
        console.log('[Webhook] ✅ 署名検証成功')
        return true
    } else {
        console.error('[Webhook] ❌ 署名検証失敗')
        return false
    }
}

// Webhookを別サービスに転送
async function forwardWebhook(bodyText: string, signature: string): Promise<void> {
    try {
        console.log('[Webhook] Lメッセージに転送中:', FORWARD_WEBHOOK_URL)

        const response = await fetch(FORWARD_WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-line-signature': signature,
            },
            body: bodyText,
        })

        if (response.ok) {
            console.log('[Webhook] Lメッセージへの転送成功')
        } else {
            console.warn('[Webhook] Lメッセージへの転送失敗:', response.status)
        }
    } catch (error) {
        console.error('[Webhook] Lメッセージへの転送エラー:', error)
        // 転送エラーはメイン処理に影響させない
    }
}

// 成果突合ロジック: LIFF紐付けを優先、IPマッチング、時間ベースフォールバック
async function matchConversion(
    lineUserId: string,
    ipAddress: string
): Promise<{ click: { id: string; gclid: string | null; fbclid: string | null; ip_address: string | null; user_agent: string | null; test_event_code: string | null } | null; matchType: 'liff' | 'ip' | 'time' | null }> {

    // 1. LIFF紐付けデータを優先確認
    const { data: liffMatch, error: liffError } = await supabaseAdmin
        .from('clicks')
        .select('id, gclid, fbclid, ip_address, user_agent, test_event_code')
        .eq('line_user_id', lineUserId)
        .single()

    if (liffMatch && !liffError) {
        console.log('[Webhook] LIFF紐付けでマッチ:', lineUserId)
        return { click: liffMatch, matchType: 'liff' }
    }

    // 2. IPアドレスマッチング（バックアップ）
    // 直近30分以内の同一IPを探す
    const thirtyMinutesAgo = new Date(Date.now() - 30 * 60 * 1000).toISOString()

    const { data: ipMatch, error: ipError } = await supabaseAdmin
        .from('clicks')
        .select('id, gclid, fbclid, ip_address, user_agent, test_event_code')
        .eq('ip_address', ipAddress)
        .gte('created_at', thirtyMinutesAgo)
        .is('line_user_id', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .single()

    if (ipMatch && !ipError) {
        console.log('[Webhook] IPアドレスでマッチ:', ipAddress)
        return { click: ipMatch, matchType: 'ip' }
    }

    // 3. 時間ベースのフォールバックマッチング
    // 直近5分以内の、fbclidまたはgclidが存在し、まだ紐付いていない最新クリックを使用
    // ※ 広告パラメータがないクリックは対象外（誤マッチ防止）
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()

    const { data: timeMatches, error: timeError } = await supabaseAdmin
        .from('clicks')
        .select('id, gclid, fbclid, ip_address, user_agent, test_event_code')
        .gte('created_at', fiveMinutesAgo)
        .is('line_user_id', null)
        .order('created_at', { ascending: false })
        .limit(5)

    if (timeMatches && !timeError && timeMatches.length > 0) {
        // 広告パラメータ（fbclid or gclid）を持つクリックのみ対象
        const adClick = timeMatches.find(c => c.fbclid || c.gclid)
        if (adClick) {
            console.log('[Webhook] 時間ベースでマッチ（直近5分以内の広告クリック）')
            return { click: adClick, matchType: 'time' }
        }
    }

    console.log('[Webhook] マッチするクリックが見つかりませんでした')
    return { click: null, matchType: null }
}

export async function POST(request: NextRequest) {
    try {
        const bodyText = await request.text()
        const signature = request.headers.get('x-line-signature') || ''

        // 署名検証
        if (!verifySignature(bodyText, signature)) {
            console.error('[Webhook] 署名検証に失敗しました')
            return NextResponse.json({ error: '無効な署名です' }, { status: 401 })
        }

        const body: LineWebhookBody = JSON.parse(bodyText)

        // IPアドレスを取得
        const ipAddress = request.headers.get('x-forwarded-for')?.split(',')[0] ||
            request.headers.get('x-real-ip') ||
            'unknown'

        // User-Agentを取得
        const userAgent = request.headers.get('user-agent') || 'unknown'

        // === 計測処理 ===
        for (const event of body.events) {
            // 友だち追加イベントのみ処理
            if (event.type !== 'follow') {
                console.log('[Webhook] スキップ - イベントタイプ:', event.type)
                continue
            }

            const lineUserId = event.source.userId
            console.log('[Webhook] 友だち追加イベント受信:', lineUserId)

            // 既にコンバージョン済みかチェック
            const { data: existingConversion } = await supabaseAdmin
                .from('conversions')
                .select('id')
                .eq('line_user_id', lineUserId)
                .single()

            if (existingConversion) {
                console.log('[Webhook] 既にコンバージョン済み:', lineUserId)
                continue
            }

            // 成果突合
            const { click, matchType } = await matchConversion(lineUserId, ipAddress)

            if (!click) {
                // マッチなしでもコンバージョンは記録（オーガニック）
                console.log('[Webhook] クリックマッチなし。オーガニックCVとして記録:', lineUserId)
                const { error: organicError } = await supabaseAdmin
                    .from('conversions')
                    .insert({
                        line_user_id: lineUserId,
                        platform: 'organic',
                        status: 'no_match',
                    })

                if (organicError) {
                    console.error('[Webhook] オーガニックCV記録エラー:', organicError)
                } else {
                    console.log('[Webhook] オーガニックCV記録成功')
                }
                continue
            }

            // プラットフォーム判定
            let platform = 'unknown'
            if (click.gclid) platform = 'google'
            else if (click.fbclid) platform = 'meta'

            // コンバージョン記録
            const { error: cvError } = await supabaseAdmin
                .from('conversions')
                .insert({
                    click_id: click.id,
                    line_user_id: lineUserId,
                    platform: platform,
                    status: 'sent',
                })

            if (cvError) {
                console.error('[Webhook] コンバージョン記録エラー:', cvError)
                continue
            }

            console.log('[Webhook] コンバージョン記録成功:', {
                lineUserId,
                platform,
                matchType,
            })

            // CAPI送信
            if (click.fbclid) {
                const capiIp = click.ip_address || ipAddress
                const capiUa = click.user_agent || userAgent
                // 重複排除用のevent_id（CV IDを使用）
                const eventId = `lead_${lineUserId}_${Date.now()}`

                const result = await sendMetaConversion(click.fbclid, 'Lead', capiIp, capiUa, eventId, click.test_event_code || undefined)
                console.log('[Webhook] Meta CAPI:', result.message)
            }

            if (click.gclid) {
                const result = await sendGoogleConversion(click.gclid)
                console.log('[Webhook] Google CAPI:', result.message)
            }
        }

        // === Lメッセージに転送 ===
        // レスポンスを返す前に転送を完了させる（await）
        await forwardWebhook(bodyText, signature)

        return NextResponse.json({ success: true })
    } catch (error) {
        console.error('[Webhook] エラー:', error)
        return NextResponse.json(
            { error: '内部エラーが発生しました' },
            { status: 500 }
        )
    }
}
