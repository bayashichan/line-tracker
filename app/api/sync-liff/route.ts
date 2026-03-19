import { NextRequest, NextResponse } from 'next/server'
import { supabaseAdmin } from '@/lib/supabase/client'

/**
 * LIFF同期API
 * LIFFページからtracking_idとlineUserIdを受け取り、紐付けを保存します
 */
export async function POST(request: NextRequest) {
    try {
        const body = await request.json()
        const { trackingId, lineUserId } = body

        if (!trackingId || !lineUserId) {
            return NextResponse.json(
                { error: 'trackingIdとlineUserIdは必須です' },
                { status: 400 }
            )
        }

        // clicksテーブルのsession_idでレコードを検索し、line_user_idを更新
        const { data, error } = await supabaseAdmin
            .from('clicks')
            .update({ line_user_id: lineUserId })
            .eq('session_id', trackingId)
            .select()
            .single()

        if (error) {
            // レコードが見つからない場合は新規作成
            if (error.code === 'PGRST116') {
                const { data: newData, error: insertError } = await supabaseAdmin
                    .from('clicks')
                    .insert({
                        session_id: trackingId,
                        line_user_id: lineUserId,
                    })
                    .select()
                    .single()

                if (insertError) {
                    console.error('[Sync LIFF API] 新規作成エラー:', insertError)
                    return NextResponse.json(
                        { error: '紐付け保存に失敗しました' },
                        { status: 500 }
                    )
                }

                console.log('[Sync LIFF API] 新規紐付け作成:', {
                    trackingId,
                    lineUserId,
                })

                return NextResponse.json({ success: true, id: newData.id, created: true })
            }

            console.error('[Sync LIFF API] 更新エラー:', error)
            return NextResponse.json(
                { error: '紐付け保存に失敗しました' },
                { status: 500 }
            )
        }

        console.log('[Sync LIFF API] 紐付け更新成功:', {
            trackingId,
            lineUserId,
            clickId: data.id,
        })

        // WebhookがLIFF処理より先に到達し、オーガニックCVとして記録されていた場合の遡求処理（Race Condition対応）
        const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()
        const { data: recentConversions } = await supabaseAdmin
            .from('conversions')
            .select('*')
            .eq('line_user_id', lineUserId)
            .eq('status', 'no_match') // まだクリックと紐付いていないオーガニックCV
            .gte('created_at', fiveMinutesAgo)
            .order('created_at', { ascending: false })
            .limit(1)

        if (recentConversions && recentConversions.length > 0) {
            const conversion = recentConversions[0]
            console.log(`[Sync LIFF API] 先行したWebhookのCVを発見 (ID: ${conversion.id})。CAPIへ遡及送信を試みます...`)
            
            let platform = 'unknown'
            if (data.gclid) platform = 'google'
            else if (data.fbclid) platform = 'meta'

            // DB上のCV記録をアップデート
            await supabaseAdmin
                .from('conversions')
                .update({ click_id: data.id, platform: platform, status: 'sent' })
                .eq('id', conversion.id)
                
            // 各プラットフォームへ送信
            if (data.fbclid) {
                const { sendMetaConversion } = await import('@/lib/capi/meta')
                const capiIp = data.ip_address || ''
                const capiUa = data.user_agent || ''
                const eventId = `lead_${lineUserId}_${Date.now()}_retro`
                const result = await sendMetaConversion(data.fbclid, 'Lead', capiIp, capiUa, eventId, data.test_event_code || undefined)
                console.log('[Sync LIFF API] 遡及 Meta CAPI 送信結果:', result.message)
            }

            if (data.gclid) {
                const { sendGoogleConversion } = await import('@/lib/capi/google')
                const result = await sendGoogleConversion(data.gclid)
                console.log('[Sync LIFF API] 遡及 Google CAPI 送信結果:', result.message)
            }
        }

        return NextResponse.json({ success: true, id: data.id })
    } catch (error) {
        console.error('[Sync LIFF API] エラー:', error)
        return NextResponse.json(
            { error: '内部エラーが発生しました' },
            { status: 500 }
        )
    }
}
