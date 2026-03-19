'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense } from 'react'

function LPContent() {
    const searchParams = useSearchParams()

    // URLからfbclidとgclidを取得（Meta広告/Google広告からの流入を想定）
    const fbclid = searchParams.get('fbclid') || ''
    const gclid = searchParams.get('gclid') || ''
    const source = searchParams.get('utm_source') || 'direct'

    // トラッキングURLを生成
    const baseTrackUrl = '/track'
    const trackParams = new URLSearchParams({
        source: source,
        ...(fbclid && { fbclid }),
        ...(gclid && { gclid }),
    })
    const trackUrl = `${baseTrackUrl}?${trackParams.toString()}`

    return (
        <div className="min-h-screen bg-gradient-to-br from-orange-50 to-pink-50">
            {/* ヘッダー */}
            <header className="bg-white/80 backdrop-blur-sm border-b border-orange-100 sticky top-0 z-50">
                <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
                    <span className="font-bold text-xl text-orange-600">Sample LP</span>
                    <span className="text-xs bg-orange-100 text-orange-700 px-3 py-1 rounded-full">
                        テスト用
                    </span>
                </div>
            </header>

            {/* メインビジュアル */}
            <section className="relative py-20 px-4">
                <div className="max-w-4xl mx-auto text-center">
                    <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
                        LINE登録で<br />
                        <span className="text-orange-600">特別クーポン</span>プレゼント！
                    </h1>
                    <p className="text-lg text-gray-600 mb-8">
                        今だけ限定！LINE友だち追加で<br />
                        すぐに使える割引クーポンをお届けします
                    </p>

                    {/* CTA ボタン */}
                    <a
                        href={trackUrl}
                        className="inline-flex items-center gap-3 bg-[#06C755] hover:bg-[#05b34c] text-white text-xl font-bold px-10 py-5 rounded-2xl shadow-xl shadow-green-500/30 transition-all hover:scale-105 active:scale-100"
                    >
                        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M19.365 9.863c.349 0 .63.285.63.631 0 .345-.281.63-.63.63H17.61v1.125h1.755c.349 0 .63.283.63.63 0 .344-.281.629-.63.629h-2.386c-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63h2.386c.346 0 .627.285.627.63 0 .349-.281.63-.63.63H17.61v1.125h1.755zm-3.855 3.016c0 .27-.174.51-.432.596-.064.021-.133.031-.199.031-.211 0-.391-.09-.51-.25l-2.443-3.317v2.94c0 .344-.279.629-.631.629-.346 0-.626-.285-.626-.629V8.108c0-.27.173-.51.43-.595.06-.023.136-.033.194-.033.195 0 .375.104.495.254l2.462 3.33V8.108c0-.345.282-.63.63-.63.345 0 .63.285.63.63v4.771zm-5.741 0c0 .344-.282.629-.631.629-.345 0-.627-.285-.627-.629V8.108c0-.345.282-.63.63-.63.346 0 .628.285.628.63v4.771zm-2.466.629H4.917c-.345 0-.63-.285-.63-.629V8.108c0-.345.285-.63.63-.63.348 0 .63.285.63.63v4.141h1.756c.348 0 .629.283.629.63 0 .344-.282.629-.629.629M24 10.314C24 4.943 18.615.572 12 .572S0 4.943 0 10.314c0 4.811 4.27 8.842 10.035 9.608.391.082.923.258 1.058.59.12.301.079.766.038 1.08l-.164 1.02c-.045.301-.24 1.186 1.049.645 1.291-.539 6.916-4.078 9.436-6.975C23.176 14.393 24 12.458 24 10.314" />
                        </svg>
                        LINEで友だちになる
                    </a>
                </div>
            </section>

            {/* 特典セクション */}
            <section className="py-16 px-4 bg-white">
                <div className="max-w-4xl mx-auto">
                    <h2 className="text-2xl font-bold text-center text-gray-900 mb-10">
                        LINE登録で受け取れる特典
                    </h2>
                    <div className="grid md:grid-cols-3 gap-6">
                        {[
                            { icon: '🎁', title: '初回限定クーポン', desc: '10%OFFクーポンをプレゼント' },
                            { icon: '📢', title: '最新情報', desc: 'セール情報をいち早くお届け' },
                            { icon: '💬', title: 'LINEで相談', desc: '気軽にお問い合わせ' },
                        ].map((item, i) => (
                            <div key={i} className="bg-orange-50 rounded-2xl p-6 text-center">
                                <div className="text-4xl mb-4">{item.icon}</div>
                                <h3 className="font-bold text-gray-900 mb-2">{item.title}</h3>
                                <p className="text-sm text-gray-600">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* デバッグ情報（テスト用） */}
            <section className="py-8 px-4 bg-gray-900 text-white">
                <div className="max-w-4xl mx-auto">
                    <h3 className="text-sm font-bold mb-4 text-gray-400">📊 デバッグ情報（テスト用）</h3>
                    <div className="bg-gray-800 rounded-lg p-4 font-mono text-sm space-y-2">
                        <p>fbclid: <span className="text-green-400">{fbclid || '(なし)'}</span></p>
                        <p>gclid: <span className="text-blue-400">{gclid || '(なし)'}</span></p>
                        <p>source: <span className="text-yellow-400">{source}</span></p>
                        <p className="pt-2 border-t border-gray-700">
                            Track URL: <span className="text-purple-400 break-all">{trackUrl}</span>
                        </p>
                    </div>
                    <p className="text-xs text-gray-500 mt-4">
                        ※ 実際のLPでは、このデバッグ情報は非表示にしてください
                    </p>
                </div>
            </section>

            {/* フッター */}
            <footer className="py-8 px-4 bg-gray-100 text-center text-gray-500 text-sm">
                <p>© 2025 Sample LP - テスト用ページ</p>
            </footer>
        </div>
    )
}

export default function TestLPPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600"></div>
            </div>
        }>
            <LPContent />
        </Suspense>
    )
}
