'use client'

import { Suspense, useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'

/**
 * LIFFリダイレクトページ
 * 
 * このページはLIFFのエンドポイントURLとして設定します。
 * LIFF SDKを初期化し、ユーザーIDを取得してバックエンドと同期した後、
 * LINE友だち追加画面へリダイレクトします。
 */

function LiffRedirectContent() {
    const searchParams = useSearchParams()
    const [status, setStatus] = useState<'loading' | 'syncing' | 'redirecting' | 'error'>('loading')
    const [errorMessage, setErrorMessage] = useState('')

    useEffect(() => {
        const initLiff = async () => {
            try {
                // クエリパラメータからtracking_idを取得
                const trackingId = searchParams.get('tracking_id')

                if (!trackingId) {
                    console.warn('[LIFF] tracking_idがありません')
                }

                // LIFF SDKを動的インポート
                const liff = (await import('@line/liff')).default
                const liffId = process.env.NEXT_PUBLIC_LIFF_ID

                if (!liffId) {
                    throw new Error('LIFF_IDが設定されていません')
                }

                // LIFF初期化
                await liff.init({ liffId })
                console.log('[LIFF] 初期化完了')

                // ログインチェック
                if (!liff.isLoggedIn()) {
                    console.log('[LIFF] ログインが必要です')
                    liff.login({ redirectUri: window.location.href })
                    return
                }

                // ユーザーIDを取得
                setStatus('syncing')
                const profile = await liff.getProfile()
                const lineUserId = profile.userId
                console.log('[LIFF] ユーザーID取得:', lineUserId)

                // バックエンドと同期
                if (trackingId) {
                    const response = await fetch('/api/sync-liff', {
                        method: 'POST',
                        headers: {
                            'Content-Type': 'application/json',
                        },
                        body: JSON.stringify({
                            trackingId,
                            lineUserId,
                        }),
                    })

                    if (!response.ok) {
                        console.warn('[LIFF] 同期に失敗しました')
                    } else {
                        console.log('[LIFF] 同期成功')
                    }
                }

                // 友だち追加画面へリダイレクト
                setStatus('redirecting')
                const lineBotUrl = process.env.NEXT_PUBLIC_LINE_BOT_URL || 'https://line.me'

                // 少し待ってからリダイレクト（UIの表示のため）
                setTimeout(() => {
                    window.location.href = lineBotUrl
                }, 500)

            } catch (error) {
                console.error('[LIFF] エラー:', error)
                setStatus('error')
                setErrorMessage(error instanceof Error ? error.message : '予期しないエラーが発生しました')
            }
        }

        initLiff()
    }, [searchParams])

    return (
        <div className="min-h-screen bg-gradient-to-b from-[#00B900] to-[#00C300] flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
                {/* LINEアイコン */}
                <div className="w-20 h-20 mx-auto mb-6 bg-[#00B900] rounded-full flex items-center justify-center">
                    <svg
                        viewBox="0 0 24 24"
                        className="w-12 h-12 text-white"
                        fill="currentColor"
                    >
                        <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                    </svg>
                </div>

                {/* ステータス表示 */}
                {status === 'loading' && (
                    <>
                        <div className="animate-spin w-8 h-8 border-4 border-[#00B900] border-t-transparent rounded-full mx-auto mb-4" />
                        <h1 className="text-xl font-bold text-gray-800 mb-2">
                            LINEを起動しています...
                        </h1>
                        <p className="text-gray-500 text-sm">
                            しばらくお待ちください
                        </p>
                    </>
                )}

                {status === 'syncing' && (
                    <>
                        <div className="animate-spin w-8 h-8 border-4 border-[#00B900] border-t-transparent rounded-full mx-auto mb-4" />
                        <h1 className="text-xl font-bold text-gray-800 mb-2">
                            データを同期しています...
                        </h1>
                        <p className="text-gray-500 text-sm">
                            もう少しお待ちください
                        </p>
                    </>
                )}

                {status === 'redirecting' && (
                    <>
                        <div className="w-12 h-12 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-gray-800 mb-2">
                            友だち追加画面へ移動します
                        </h1>
                        <p className="text-gray-500 text-sm">
                            自動的に移動します
                        </p>
                    </>
                )}

                {status === 'error' && (
                    <>
                        <div className="w-12 h-12 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                            <svg className="w-6 h-6 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </div>
                        <h1 className="text-xl font-bold text-gray-800 mb-2">
                            エラーが発生しました
                        </h1>
                        <p className="text-red-500 text-sm mb-4">
                            {errorMessage}
                        </p>
                        <a
                            href={process.env.NEXT_PUBLIC_LINE_BOT_URL || 'https://line.me'}
                            className="inline-block bg-[#00B900] text-white px-6 py-2 rounded-full font-bold hover:bg-[#00A000] transition-colors"
                        >
                            友だち追加へ進む
                        </a>
                    </>
                )}
            </div>
        </div>
    )
}

// ローディングコンポーネント
function LoadingFallback() {
    return (
        <div className="min-h-screen bg-gradient-to-b from-[#00B900] to-[#00C300] flex items-center justify-center">
            <div className="bg-white rounded-2xl shadow-xl p-8 max-w-sm w-full mx-4 text-center">
                <div className="w-20 h-20 mx-auto mb-6 bg-[#00B900] rounded-full flex items-center justify-center">
                    <svg
                        viewBox="0 0 24 24"
                        className="w-12 h-12 text-white"
                        fill="currentColor"
                    >
                        <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63h2.386c.349 0 .63.285.63.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.627-.63.349 0 .631.285.631.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.281.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                    </svg>
                </div>
                <div className="animate-spin w-8 h-8 border-4 border-[#00B900] border-t-transparent rounded-full mx-auto mb-4" />
                <h1 className="text-xl font-bold text-gray-800 mb-2">
                    読み込み中...
                </h1>
            </div>
        </div>
    )
}

export default function LiffRedirectPage() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <LiffRedirectContent />
        </Suspense>
    )
}
