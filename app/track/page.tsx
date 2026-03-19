'use client'

import { Suspense, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'

// ブラウザでUUIDを生成
function generateUUID(): string {
    return crypto.randomUUID()
}

/**
 * トラッキングロジックコンポーネント
 */
function TrackContent() {
    const searchParams = useSearchParams()

    useEffect(() => {
        const recordClickAndRedirect = async () => {
            // パラメータ取得
            const gclid = searchParams.get('gclid')
            const fbclid = searchParams.get('fbclid')
            const source = searchParams.get('source') || searchParams.get('utm_source')
            const sessionId = generateUUID()

            const lineUrl = process.env.NEXT_PUBLIC_LINE_BOT_URL || 'https://line.me/R/ti/p/@582xsdpe'

            try {
                // クリックを記録
                const res = await fetch('/api/track', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        sessionId,
                        gclid,
                        fbclid,
                        referrer: document.referrer || source,
                    }),
                })

                if (!res.ok) {
                    const errorData = await res.json().catch(() => ({ error: 'Parse failed' }))
                    console.error('[Track Page] APIエラー詳細:', { status: res.status, data: errorData })
                } else {
                    console.log('[Track Page] クリック記録成功')
                }
            } catch (error) {
                console.error('[Track Page] 通信エラー:', error)
            }

            // LINEにリダイレクト
            window.location.href = lineUrl
        }

        recordClickAndRedirect()
    }, [searchParams])

    return (
        <div className="text-center text-white">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
            <p className="text-lg">LINE友だち追加ページに移動中...</p>
        </div>
    )
}

/**
 * トラッキングリダイレクトページ
 * 広告からのアクセスを記録してLINE友だち追加ページにリダイレクトします
 */
export default function TrackPage() {
    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 flex items-center justify-center">
            <Suspense fallback={
                <div className="text-center text-white">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                    <p className="text-lg">読み込み中...</p>
                </div>
            }>
                <TrackContent />
            </Suspense>
        </div>
    )
}
