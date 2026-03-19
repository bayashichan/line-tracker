'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Trash2, AlertTriangle, ArrowLeft, CheckCircle, Send, Activity, XCircle, Loader2 } from 'lucide-react'

export default function SettingsPage() {
    // 既存のステート
    const [isLoading, setIsLoading] = useState(false)
    const [isSuccess, setIsSuccess] = useState(false)
    const [error, setError] = useState('')

    // テスト用のステート
    const [isTestLoading, setIsTestLoading] = useState(false)
    const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null)
    const [testParams, setTestParams] = useState({
        fbclid: 'test_fbclid_' + Math.floor(Date.now() / 1000),
        eventName: 'Lead',
        testEventCode: ''
    })

    const handleReset = async () => {
        if (!confirm('本当に全ての計測データを削除しますか？この操作は取り消せません。\n\n※この操作は開発・テスト用です。本番環境で運用開始後は使用しないでください。')) {
            return
        }

        setIsLoading(true)
        setError('')
        setIsSuccess(false)

        try {
            const res = await fetch('/api/admin/reset', {
                method: 'DELETE',
                headers: {
                    'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_API_KEY || '',
                },
            })
            if (!res.ok) throw new Error('削除に失敗しました')

            setIsSuccess(true)
        } catch (err) {
            setError('エラーが発生しました。コンソールを確認してください。')
            console.error(err)
        } finally {
            setIsLoading(false)
        }
    }

    const handleTestSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsTestLoading(true)
        setTestResult(null)

        try {
            const res = await fetch('/api/admin/test-meta-capi', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'x-admin-key': process.env.NEXT_PUBLIC_ADMIN_API_KEY || '',
                },
                body: JSON.stringify(testParams),
            })

            const data = await res.json()
            setTestResult({
                success: res.ok && data.success,
                message: data.message || data.error || '送信に失敗しました'
            })
        } catch (err) {
            setTestResult({
                success: false,
                message: '通信エラーが発生しました'
            })
        } finally {
            setIsTestLoading(false)
        }
    }

    return (
        <div className="max-w-4xl mx-auto py-10 px-6">
            <div className="mb-8">
                <Link href="/admin" className="text-gray-500 hover:text-gray-900 flex items-center gap-1 mb-4">
                    <ArrowLeft className="w-4 h-4" />
                    ダッシュボードに戻る
                </Link>
                <h1 className="text-2xl font-bold text-gray-900">設定・開発ツール</h1>
            </div>

            <div className="space-y-8">
                {/* Meta 連携テストセクション */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="bg-blue-50 p-6 border-b border-blue-100 flex items-start gap-4">
                        <div className="p-2 bg-blue-100 rounded-lg">
                            <Activity className="w-6 h-6 text-blue-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-blue-900 mb-1">Meta 連携テスト (CAPI)</h2>
                            <p className="text-blue-700 text-sm">
                                Meta イベントマネージャーでイベントが検知されるかテストします。
                            </p>
                        </div>
                    </div>

                    <div className="p-6">
                        <form onSubmit={handleTestSubmit} className="space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">fbclid (テスト用ID)</label>
                                    <input
                                        type="text"
                                        value={testParams.fbclid}
                                        onChange={(e) => setTestParams({ ...testParams, fbclid: e.target.value })}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                        placeholder="test_fbclid_xxx"
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">イベント名</label>
                                    <select
                                        value={testParams.eventName}
                                        onChange={(e) => setTestParams({ ...testParams, eventName: e.target.value })}
                                        className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white"
                                    >
                                        <option value="Lead">Lead (友だち追加)</option>
                                        <option value="ViewContent">ViewContent</option>
                                        <option value="InitiateCheckout">InitiateCheckout</option>
                                        <option value="Contact">Contact</option>
                                    </select>
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    テストイベントコード
                                    <span className="ml-2 text-xs text-gray-500 font-normal">(イベントマネージャーの「テストイベント」タブで取得)</span>
                                </label>
                                <input
                                    type="text"
                                    value={testParams.testEventCode}
                                    onChange={(e) => setTestParams({ ...testParams, testEventCode: e.target.value })}
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                                    placeholder="例: TEST12345"
                                />
                            </div>

                            <div className="flex items-center justify-between pt-2">
                                <p className="text-xs text-gray-500 max-w-md">
                                    ※送信には「META_PIXEL_ID」と「META_ACCESS_TOKEN」の環境設定が必要です。
                                </p>
                                <button
                                    type="submit"
                                    disabled={isTestLoading}
                                    className={`flex items-center gap-2 px-6 py-2.5 rounded-lg font-bold text-white transition-all shadow-md active:scale-95 ${isTestLoading
                                        ? 'bg-gray-400 cursor-not-allowed'
                                        : 'bg-blue-600 hover:bg-blue-700 shadow-blue-600/30'
                                        }`}
                                >
                                    {isTestLoading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            送信中...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="w-4 h-4" />
                                            テスト送信を実行
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>

                        {testResult && (
                            <div className={`mt-6 p-4 rounded-lg border flex items-start gap-3 animate-in fade-in slide-in-from-top-2 ${testResult.success ? 'bg-green-50 border-green-100' : 'bg-red-50 border-red-100'
                                }`}>
                                {testResult.success ? (
                                    <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                                ) : (
                                    <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                                )}
                                <div>
                                    <p className={`font-bold ${testResult.success ? 'text-green-800' : 'text-red-800'}`}>
                                        {testResult.success ? '送信成功' : '送信失敗'}
                                    </p>
                                    <p className={`text-sm ${testResult.success ? 'text-green-700' : 'text-red-700'} break-all`}>
                                        {testResult.message}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* データ初期化セクション */}
                <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                    <div className="bg-red-50 p-6 border-b border-red-100 flex items-start gap-4">
                        <div className="p-2 bg-red-100 rounded-lg">
                            <AlertTriangle className="w-6 h-6 text-red-600" />
                        </div>
                        <div>
                            <h2 className="text-lg font-bold text-red-900 mb-1">テストデータの初期化</h2>
                            <p className="text-red-700 text-sm">
                                クリックログ、コンバージョンログの全てのデータを削除します。
                            </p>
                        </div>
                    </div>

                    <div className="p-6">
                        <div className="flex items-center justify-between">
                            <div className="text-sm text-gray-600">
                                全ての計測レコードが完全に削除されます。この操作は取り消せません。
                            </div>
                            <button
                                onClick={handleReset}
                                disabled={isLoading}
                                className={`flex items-center gap-2 px-6 py-3 rounded-lg font-bold text-white transition-all shadow-md active:scale-95 ${isLoading
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-red-600 hover:bg-red-700 shadow-red-600/30'
                                    }`}
                            >
                                {isLoading ? (
                                    '処理中...'
                                ) : (
                                    <>
                                        <Trash2 className="w-5 h-5" />
                                        データを全削除する
                                    </>
                                )}
                            </button>
                        </div>

                        {isSuccess && (
                            <div className="mt-6 p-4 bg-green-50 border border-green-100 rounded-lg flex items-center gap-3 animate-in fade-in slide-in-from-top-2">
                                <CheckCircle className="w-5 h-5 text-green-600" />
                                <p className="text-green-800 font-medium">データの削除が完了しました。</p>
                            </div>
                        )}

                        {error && (
                            <div className="mt-6 p-4 bg-red-50 border border-red-100 rounded-lg text-red-700">
                                {error}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    )
}
