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

        return NextResponse.json({ success: true, id: data.id })
    } catch (error) {
        console.error('[Sync LIFF API] エラー:', error)
        return NextResponse.json(
            { error: '内部エラーが発生しました' },
            { status: 500 }
        )
    }
}
