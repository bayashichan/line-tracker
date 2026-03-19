/**
 * Meta Conversion API
 * 
 * LINE友だち追加時にMeta広告にコンバージョンイベントを送信します。
 * 
 * 必要な環境変数:
 * - META_PIXEL_ID: Meta Pixel ID
 * - META_ACCESS_TOKEN: Conversion API アクセストークン
 */

interface MetaConversionEvent {
    event_name: string
    event_time: number
    event_id: string
    action_source: string
    user_data: {
        fbc?: string  // fbclid から生成
        client_ip_address?: string
        client_user_agent?: string
    }
    custom_data?: {
        value?: number
        currency?: string
    }
}

export async function sendMetaConversion(
    fbclid: string,
    eventName: string = 'Lead',
    ipAddress?: string,
    userAgent?: string,
    eventId?: string,
    testEventCode?: string
): Promise<{ success: boolean; message: string }> {
    const pixelId = process.env.META_PIXEL_ID
    const accessToken = process.env.META_ACCESS_TOKEN

    if (!pixelId || !accessToken) {
        console.warn('[Meta CAPI] META_PIXEL_ID または META_ACCESS_TOKEN が設定されていません')
        return {
            success: false,
            message: 'Meta CAPI: 環境変数が設定されていません',
        }
    }

    // fbc パラメータを生成（fb.1.{timestamp}.{fbclid}）
    const fbc = `fb.1.${Date.now()}.${fbclid}`

    const event: MetaConversionEvent = {
        event_name: eventName,
        event_time: Math.floor(Date.now() / 1000),
        event_id: eventId || `evt_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
        action_source: 'website',
        user_data: {
            fbc,
            client_ip_address: ipAddress,
            client_user_agent: userAgent,
        },
    }

    try {
        console.log('[Meta CAPI] イベント送信中:', eventName, 'fbclid:', fbclid.slice(0, 20) + '...')

        const response = await fetch(
            `https://graph.facebook.com/v18.0/${pixelId}/events`,
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    data: [event],
                    access_token: accessToken,
                    test_event_code: testEventCode || 'TEST77246', // リアルタイムテスト用
                }),
            }
        )

        const result = await response.json()

        if (response.ok) {
            console.log('🎉 [Meta CAPI] ✅ 送信成功!')
            console.log('[Meta CAPI] レスポンス:', JSON.stringify(result))
            return {
                success: true,
                message: `Meta CAPI: ${eventName} イベント送信成功`,
            }
        } else {
            console.error('[Meta CAPI] 送信失敗:', result)
            return {
                success: false,
                message: `Meta CAPI: エラー - ${result.error?.message || JSON.stringify(result)}`,
            }
        }
    } catch (error) {
        console.error('[Meta CAPI] 送信エラー:', error)
        return {
            success: false,
            message: `Meta CAPI: 送信エラー - ${error}`,
        }
    }
}

