import Link from 'next/link'
import { ArrowRight, Smartphone, QrCode } from 'lucide-react'

// QRコードAPIのURL生成
const getQrCodeUrl = (data: string) =>
    `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(data)}`

export default function DemoPage() {
    // 本番環境のベースURL（本来は環境変数から取得推奨だが、デモ用に固定またはwindow.location利用）
    // サーバーコンポーネントなのでリクエストから取得するのがベストだが、簡便のため相対パスでリンクしつつ
    // QRコード用にはVercelのドメインを指定する必要がある
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://line-tracker-rho.vercel.app'
    const trackUrl = `${baseUrl}/track?source=demo_lp&session_id=demo_${Date.now()}`
    const qrCodeUrl = getQrCodeUrl(trackUrl)

    return (
        <div className="min-h-screen bg-white">
            {/* スマホ表示メインのLPコンテンツ */}
            <div className="md:hidden">
                <header className="fixed top-0 w-full bg-white/90 backdrop-blur-sm border-b border-gray-100 z-50">
                    <div className="px-4 h-14 flex items-center justify-between">
                        <span className="font-bold text-lg">LINE CV Demo</span>
                        <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full">テスト用</span>
                    </div>
                </header>

                <main className="pt-20 pb-24 px-4">
                    <div className="aspect-video bg-gray-100 rounded-xl mb-6 flex items-center justify-center text-gray-400">
                        商品画像エリア
                    </div>

                    <h1 className="text-2xl font-bold mb-4 leading-snug">
                        限定クーポンをプレゼント！<br />
                        LINE友だち追加で今すぐGET
                    </h1>

                    <p className="text-gray-600 mb-8 leading-relaxed">
                        これは実機テスト用のデモページです。
                        下のボタンをタップすると、計測用APIを経由してLINE公式アカウントの友だち追加画面へ遷移します。
                        <br /><br />
                        <span className="font-bold text-gray-800">検証ポイント：</span><br />
                        1. リダイレクトがスムーズか<br />
                        2. LINEアプリが正常に開くか<br />
                        3. 追加（またはブロック解除）後にCVが計測されるか
                    </p>

                    <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-100 mb-8">
                        <h3 className="text-sm font-bold text-yellow-800 mb-1">💡 テストのヒント</h3>
                        <p className="text-xs text-yellow-700">
                            すでに友だちの場合は、一度「ブロック」してからボタンを押し、開いた画面で「ブロック解除」を押してください。
                        </p>
                    </div>
                </main>

                <div className="fixed bottom-0 w-full bg-white border-t border-gray-100 p-4 safe-area-pb space-y-2">
                    <a
                        href={`/track?source=demo_lp_mobile&session_id=demo_mobile_${Date.now()}`}
                        className="flex items-center justify-center gap-2 w-full bg-[#06C755] hover:bg-[#05b34c] text-white font-bold py-4 rounded-xl shadow-lg transition-transform active:scale-[0.98]"
                    >
                        LINEでクーポンを受け取る
                        <ArrowRight className="w-5 h-5" />
                    </a>
                    <a
                        href={`/track?source=demo_lp_meta&fbclid=test_fbclid_${Date.now()}&session_id=demo_meta_${Date.now()}`}
                        className="flex items-center justify-center gap-2 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl shadow-lg transition-transform active:scale-[0.98] text-sm"
                    >
                        📊 Meta広告テスト（fbclid付き）
                    </a>
                </div>
            </div>

            {/* PC表示用：スマホへの誘導 */}
            <div className="hidden md:flex min-h-screen items-center justify-center bg-gray-50 p-8">
                <div className="bg-white max-w-4xl w-full rounded-2xl shadow-xl overflow-hidden flex">
                    {/* 左側：説明 */}
                    <div className="flex-1 p-12 flex flex-col justify-center">
                        <h1 className="text-3xl font-bold text-gray-900 mb-6">
                            スマホ実機テスト
                        </h1>
                        <p className="text-gray-600 mb-8 leading-relaxed">
                            お手持ちのスマートフォンで右のQRコードを読み取ってください。<br />
                            デモ用LPが表示され、実際のユーザーと同じフローで<br />
                            計測とLINE遷移のテストを行えます。
                        </p>

                        <div className="flex items-start gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                            <Smartphone className="w-6 h-6 text-blue-600 mt-1" />
                            <div>
                                <h3 className="font-bold text-blue-900 mb-1">検証手順</h3>
                                <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                                    <li>QRコードをカメラで読み取る</li>
                                    <li>表示されたページのボタンをタップ</li>
                                    <li>LINEで「友だち追加」または「ブロック解除」</li>
                                    <li>管理画面でクリック数とCV数を確認</li>
                                </ol>
                            </div>
                        </div>

                        <div className="mt-8 pt-8 border-t border-gray-100">
                            <Link href="/admin" className="text-gray-500 hover:text-gray-900 text-sm flex items-center gap-1">
                                ← 管理画面に戻る
                            </Link>
                        </div>
                    </div>

                    {/* 右側：QRコード */}
                    <div className="w-[400px] bg-slate-900 flex flex-col items-center justify-center p-12 text-center text-white">
                        <div className="bg-white p-4 rounded-2xl mb-6 shadow-2xl">
                            {/* Vercel環境で動作させるため、実際のドメインを使用 */}
                            <img
                                src={qrCodeUrl}
                                alt="Demo Page QR Code"
                                width={200}
                                height={200}
                                className="w-full h-full"
                            />
                        </div>
                        <p className="font-medium text-lg mb-2">Scan to Test</p>
                        <p className="text-slate-400 text-sm">
                            iPhone / Android 対応
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}
