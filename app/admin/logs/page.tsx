import { supabaseAdmin } from '@/lib/supabase/client'

export const dynamic = 'force-dynamic'

/**
 * ログ一覧ページ
 * CVの詳細ログを表形式で表示
 */

interface ConversionLog {
    id: string
    line_user_id: string
    platform: string
    status: string
    created_at: string
    click: {
        session_id: string
        gclid: string | null
        fbclid: string | null
        ip_address: string
        user_agent: string
    } | null
}

async function getConversionLogs(): Promise<ConversionLog[]> {
    try {
        const { data, error } = await supabaseAdmin
            .from('conversions')
            .select(`
        id,
        line_user_id,
        platform,
        status,
        created_at,
        click:click_id (
          session_id,
          gclid,
          fbclid,
          ip_address,
          user_agent
        )
      `)
            .order('created_at', { ascending: false })
            .limit(100)

        if (error) {
            console.error('[Logs] データ取得エラー:', error)
            return []
        }

        return (data as unknown as ConversionLog[]) || []
    } catch (error) {
        console.error('[Logs] エラー:', error)
        return []
    }
}

// プラットフォームバッジ
function PlatformBadge({ platform }: { platform: string }) {
    const config = {
        google: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Google' },
        meta: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Meta' },
        organic: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Organic' },
        unknown: { bg: 'bg-gray-100', text: 'text-gray-600', label: '不明' },
    }[platform] || { bg: 'bg-gray-100', text: 'text-gray-600', label: platform }

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
            {config.label}
        </span>
    )
}

// ステータスバッジ
function StatusBadge({ status }: { status: string }) {
    const config = {
        sent: { bg: 'bg-green-100', text: 'text-green-800', label: '送信済み' },
        failed: { bg: 'bg-red-100', text: 'text-red-800', label: '失敗' },
        no_match: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'マッチなし' },
    }[status] || { bg: 'bg-gray-100', text: 'text-gray-600', label: status }

    return (
        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
            {config.label}
        </span>
    )
}

// 日時フォーマット
function formatDate(dateStr: string) {
    const date = new Date(dateStr)
    return date.toLocaleString('ja-JP', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    })
}

export default async function LogsPage() {
    const logs = await getConversionLogs()

    return (
        <div className="space-y-6">
            {/* ページタイトル */}
            <div>
                <h2 className="text-2xl font-bold text-gray-900">ログ一覧</h2>
                <p className="text-gray-500 mt-1">コンバージョンの詳細ログを確認できます</p>
            </div>

            {/* ログテーブル */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    日時
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    プラットフォーム
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    ステータス
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    LINE User ID
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    広告パラメータ
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {logs.length > 0 ? (
                                logs.map((log) => (
                                    <tr key={log.id} className="hover:bg-gray-50">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                            {formatDate(log.created_at)}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <PlatformBadge platform={log.platform} />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <StatusBadge status={log.status} />
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-mono">
                                            {log.line_user_id.slice(0, 10)}...
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                            {log.click?.gclid && (
                                                <span className="mr-2">
                                                    gclid: <code className="text-xs bg-gray-100 px-1 rounded">{log.click.gclid.slice(0, 15)}...</code>
                                                </span>
                                            )}
                                            {log.click?.fbclid && (
                                                <span>
                                                    fbclid: <code className="text-xs bg-gray-100 px-1 rounded">{log.click.fbclid.slice(0, 15)}...</code>
                                                </span>
                                            )}
                                            {!log.click?.gclid && !log.click?.fbclid && (
                                                <span className="text-gray-400">なし</span>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-gray-400">
                                        まだログがありません
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    )
}
