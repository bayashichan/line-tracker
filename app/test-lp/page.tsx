'use client'

import { useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useState } from 'react'
import { CheckCircle2, Info, ArrowRight, ShieldCheck, Smartphone } from 'lucide-react'
import Script from 'next/script'

function TestLPContent() {
    const searchParams = useSearchParams()
    const [mounted, setMounted] = useState(false)

    // パラメータ取得
    const fbclid = searchParams.get('fbclid') || ''
    const testCode = searchParams.get('test_code') || ''
    const liffId = process.env.NEXT_PUBLIC_LIFF_ID || ''

    useEffect(() => {
        setMounted(true)
    }, [])

    if (!mounted) return null

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* トラッキングスクリプトの読み込み */}
            <Script
                src="/tracker.js?v=2"
                data-liff-id={liffId}
                strategy="afterInteractive"
            />

            <main className="max-w-md mx-auto px-6 py-12">
                {/* ヘッダー・解説 */}
                <div className="text-center mb-10">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-600 text-white rounded-2xl shadow-lg mb-6 shadow-blue-200">
                        <ShieldCheck className="w-8 h-8" />
                    </div>
                    <h1 className="text-2xl font-black mb-3 text-slate-800 tracking-tight">
                        実機計測テストページ
                    </h1>
                    <p className="text-slate-500 text-sm leading-relaxed">
                        このページは、広告クリックからLINE友だち追加、Meta CAPI送信までのフローを検証するためのテスト用LPです。
                    </p>
                </div>

                {/* デバッグ情報カード */}
                <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 mb-8">
                    <div className="flex items-center gap-2 mb-4 text-xs font-bold text-slate-400 uppercase tracking-widest">
                        <Info className="w-4 h-4 text-blue-500" />
                        取得中のパラメータ
                    </div>
                    <div className="space-y-4">
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-bold mb-1">FBCLID (広告ID)</p>
                            <p className="text-sm font-mono break-all text-blue-600">
                                {fbclid || <span className="text-slate-300 italic">未指定（URLに ?fbclid=xxx を追加してください）</span>}
                            </p>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                            <p className="text-[10px] text-slate-400 font-bold mb-1">TEST CODE (Metaテストコード)</p>
                            <p className="text-sm font-mono text-indigo-600">
                                {testCode || <span className="text-slate-300 italic">未指定（?test_code=xxx）</span>}
                            </p>
                        </div>
                    </div>
                </div>

                {/* メインアクション */}
                <div className="space-y-6">
                    <div className="text-center space-y-2">
                        <p className="text-sm font-bold text-slate-700">👇 下のボタンから友だち追加してください</p>
                        <p className="text-xs text-slate-400">LIFF経由で自動的にパラメータが引き継がれます</p>
                    </div>

                    <a
                        href="/track"
                        data-line-add
                        className="flex items-center justify-center gap-3 w-full bg-[#06C755] hover:bg-[#05b34c] text-white font-black py-5 rounded-2xl shadow-xl shadow-green-100 transition-all hover:scale-[1.02] active:scale-[0.98] text-lg group"
                    >
                        LINE友だち追加をテスト
                        <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </a>

                    <div className="flex items-center justify-center gap-4 py-4">
                        <div className="h-px bg-slate-200 flex-1"></div>
                        <span className="text-[10px] font-bold text-slate-300 uppercase tracking-widest">Verification Flow</span>
                        <div className="h-px bg-slate-200 flex-1"></div>
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                        <div className="text-center p-3 bg-white rounded-xl border border-slate-100">
                            <div className="w-8 h-8 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center mx-auto mb-2 text-xs font-bold">1</div>
                            <p className="text-[9px] font-bold text-slate-500">クリック記録</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-xl border border-slate-100">
                            <div className="w-8 h-8 bg-green-50 text-green-600 rounded-lg flex items-center justify-center mx-auto mb-2 text-xs font-bold">2</div>
                            <p className="text-[9px] font-bold text-slate-500">LIFF紐付け</p>
                        </div>
                        <div className="text-center p-3 bg-white rounded-xl border border-slate-100">
                            <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-lg flex items-center justify-center mx-auto mb-2 text-xs font-bold">3</div>
                            <p className="text-[9px] font-bold text-slate-500">CAPI送信</p>
                        </div>
                    </div>
                </div>

                {/* PC誘導（念のため） */}
                <div className="mt-12 p-4 bg-amber-50 rounded-xl border border-amber-100 flex gap-3">
                    <Smartphone className="w-5 h-5 text-amber-600 shrink-0" />
                    <p className="text-xs text-amber-800 leading-relaxed">
                        このテストは必ず **スマートフォンの実際のブラウザ（Safari/Chrome等）** からアクセスし、LINEアプリが開くことを確認してください。
                    </p>
                </div>
            </main>

            <footer className="py-10 text-center">
                <p className="text-[10px] font-bold text-slate-300 uppercase tracking-[0.2em]">
                    &copy; 2025 LINE Conversion Tracker
                </p>
            </footer>
        </div>
    )
}

export default function TestLPPage() {
    return (
        <Suspense fallback={
            <div className="min-h-screen flex items-center justify-center bg-slate-50">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
        }>
            <TestLPContent />
        </Suspense>
    )
}
