/**
 * Google Ads Conversion API モック
 * 
 * 本番環境では、Google Ads APIを使用してオフラインコンバージョンを送信します。
 * 現在はモック関数として、ログ出力のみ行います。
 * 
 * 必要な環境変数（本番用）:
 * - GOOGLE_ADS_CUSTOMER_ID: Google Ads 顧客ID
 * - GOOGLE_ADS_CONVERSION_ACTION_ID: コンバージョンアクションID
 * - GOOGLE_ADS_DEVELOPER_TOKEN: 開発者トークン
 * - GOOGLE_ADS_REFRESH_TOKEN: OAuth リフレッシュトークン
 */

interface GoogleConversionEvent {
    gclid: string
    conversionAction: string
    conversionDateTime: string
    conversionValue?: number
    currencyCode?: string
}

export async function sendGoogleConversion(
    gclid: string,
    conversionAction: string = 'LINE_Friend_Add',
    additionalData?: Partial<GoogleConversionEvent>
): Promise<{ success: boolean; message: string }> {
    // モック: 本番環境ではGoogle Ads APIにデータを送信

    const now = new Date()
    const conversionDateTime = now.toISOString().replace('T', ' ').slice(0, 19) + '+09:00'

    const event: GoogleConversionEvent = {
        gclid,
        conversionAction,
        conversionDateTime,
        ...additionalData,
    }

    console.log('[Google Ads CAPI Mock] Conversion event would be sent:', JSON.stringify(event, null, 2))

    // 本番環境での実装例:
    // Google Ads APIクライアントを使用してオフラインコンバージョンをアップロード
    // const googleAdsClient = new GoogleAdsApi({...})
    // await googleAdsClient.uploadClickConversions({
    //   customerId: process.env.GOOGLE_ADS_CUSTOMER_ID,
    //   conversions: [event],
    // })

    return {
        success: true,
        message: '[Mock] Google Ads Conversion API - イベント送信成功（モック）',
    }
}
