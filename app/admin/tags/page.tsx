'use client'

import { useState } from 'react'
import { Copy, Check, Code2 } from 'lucide-react'

/**
 * タグ発行ページ
 * LPに埋め込むJavaScriptタグを表示・コピー
 */

export default function TagsPage() {
    const [copied, setCopied] = useState(false)

    const trackerDomain = process.env.NEXT_PUBLIC_TRACKER_DOMAIN || 'https://your-domain.com'
    const liffId = process.env.NEXT_PUBLIC_LIFF_ID || 'YOUR_LIFF_ID'

    const trackingCode = `<!-- LINE Conversion Tracker -->
<script 
  src="${trackerDomain}/tracker.js" 
  data-tracker-domain="${trackerDomain}"
  data-liff-id="${liffId}"
  async>
</script>`

    const buttonCode = `<!-- LINE友だち追加ボタン（例） -->
<a 
  href="https://line.me/R/ti/p/@your-bot-id" 
  data-line-add
  class="line-add-button"
>
  LINE友だち追加
</a>`

    const handleCopy = async (code: string) => {
        try {
            await navigator.clipboard.writeText(code)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch (error) {
            console.error('コピーに失敗しました:', error)
        }
    }

    return (
        <div className="space-y-8">
            {/* ページタイトル */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">タグ発行</h2>
                <p className="text-gray-500 mt-1">LPに埋め込むトラッキングタグを発行します</p>
            </div>

            {/* ステップ1: トラッキングタグ */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-start gap-4 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Code2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            ステップ1: トラッキングタグを埋め込む
                        </h3>
                        <p className="text-gray-500 text-sm mt-1">
                            以下のコードをLPの<code className="bg-gray-100 px-1 rounded">&lt;head&gt;</code>タグ内、
                            または<code className="bg-gray-100 px-1 rounded">&lt;/body&gt;</code>タグの直前に貼り付けてください。
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <pre className="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto text-sm">
                        <code>{trackingCode}</code>
                    </pre>
                    <button
                        onClick={() => handleCopy(trackingCode)}
                        className="absolute top-3 right-3 p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        title="コピー"
                    >
                        {copied ? (
                            <Check className="w-4 h-4 text-green-400" />
                        ) : (
                            <Copy className="w-4 h-4 text-gray-300" />
                        )}
                    </button>
                </div>
            </div>

            {/* ステップ2: LINE追加ボタン */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <div className="flex items-start gap-4 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                        <span className="text-green-600 font-bold">2</span>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                            ステップ2: LINE友だち追加ボタンを設置
                        </h3>
                        <p className="text-gray-500 text-sm mt-1">
                            LINE友だち追加ボタンに<code className="bg-gray-100 px-1 rounded">data-line-add</code>属性を追加するか、
                            LINEの公式URLを含むリンクを設置してください。
                        </p>
                    </div>
                </div>

                <div className="relative">
                    <pre className="bg-gray-900 text-gray-100 rounded-lg p-4 overflow-x-auto text-sm">
                        <code>{buttonCode}</code>
                    </pre>
                    <button
                        onClick={() => handleCopy(buttonCode)}
                        className="absolute top-3 right-3 p-2 bg-gray-700 hover:bg-gray-600 rounded-lg transition-colors"
                        title="コピー"
                    >
                        <Copy className="w-4 h-4 text-gray-300" />
                    </button>
                </div>
            </div>

            {/* 設定情報 */}
            <div className="bg-blue-50 rounded-xl border border-blue-100 p-6">
                <h3 className="text-lg font-semibold text-blue-900 mb-4">現在の設定</h3>
                <dl className="space-y-3">
                    <div className="flex gap-4">
                        <dt className="text-sm font-medium text-blue-700 w-40">トラッカードメイン</dt>
                        <dd className="text-sm text-blue-900 font-mono">{trackerDomain}</dd>
                    </div>
                    <div className="flex gap-4">
                        <dt className="text-sm font-medium text-blue-700 w-40">LIFF ID</dt>
                        <dd className="text-sm text-blue-900 font-mono">{liffId}</dd>
                    </div>
                </dl>
            </div>

            {/* 注意事項 */}
            <div className="bg-yellow-50 rounded-xl border border-yellow-100 p-6">
                <h3 className="text-lg font-semibold text-yellow-900 mb-3">📋 注意事項</h3>
                <ul className="space-y-2 text-sm text-yellow-800">
                    <li className="flex gap-2">
                        <span>•</span>
                        <span>トラッキングタグは、ページの読み込み完了前に実行されるよう<code className="bg-yellow-100 px-1 rounded">&lt;head&gt;</code>内への設置を推奨します。</span>
                    </li>
                    <li className="flex gap-2">
                        <span>•</span>
                        <span>LINE Developersコンソールで、LIFFアプリのエンドポイントURLを<code className="bg-yellow-100 px-1 rounded">{trackerDomain}/liff/redirect</code>に設定してください。</span>
                    </li>
                    <li className="flex gap-2">
                        <span>•</span>
                        <span>Webhookの配信先URLは<code className="bg-yellow-100 px-1 rounded">{trackerDomain}/api/webhook</code>に設定してください。</span>
                    </li>
                </ul>
            </div>
        </div>
    )
}
