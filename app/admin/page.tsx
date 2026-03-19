import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/client'
import { MousePointer, UserPlus, TrendingUp, Activity, Settings } from 'lucide-react'

export const dynamic = 'force-dynamic'

/**
 * ダッシュボードページ
 * KPI（クリック数、CV数、CVR）を表示
 */

// 統計データを取得
async function getStats() {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const todayStr = today.toISOString()

    const sevenDaysAgo = new Date(today)
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7)
    const sevenDaysAgoStr = sevenDaysAgo.toISOString()

    try {
        // 全期間のクリック数
        const { count: totalClicks } = await supabaseAdmin
            .from('clicks')
            .select('*', { count: 'exact', head: true })

        // 全期間のCV数
        const { count: totalConversions } = await supabaseAdmin
            .from('conversions')
            .select('*', { count: 'exact', head: true })

        // 今日のクリック数
        const { count: todayClicks } = await supabaseAdmin
            .from('clicks')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', todayStr)

        // 今日のCV数
        const { count: todayConversions } = await supabaseAdmin
            .from('conversions')
            .select('*', { count: 'exact', head: true })
            .gte('created_at', todayStr)

        // 過去7日間の日別データ
        const { data: dailyClicks } = await supabaseAdmin
            .from('clicks')
            .select('created_at')
            .gte('created_at', sevenDaysAgoStr)

        const { data: dailyConversions } = await supabaseAdmin
            .from('conversions')
            .select('created_at')
            .gte('created_at', sevenDaysAgoStr)

        // 日別に集計
        const dailyData: { date: string; clicks: number; conversions: number }[] = []
        for (let i = 6; i >= 0; i--) {
            const date = new Date(today)
            date.setDate(date.getDate() - i)
            const dateStr = date.toISOString().split('T')[0]

            const clicks = dailyClicks?.filter(c =>
                c.created_at.split('T')[0] === dateStr
            ).length || 0

            const conversions = dailyConversions?.filter(c =>
                c.created_at.split('T')[0] === dateStr
            ).length || 0

            dailyData.push({
                date: `${date.getMonth() + 1}/${date.getDate()}`,
                clicks,
                conversions,
            })
        }

        return {
            totalClicks: totalClicks || 0,
            totalConversions: totalConversions || 0,
            todayClicks: todayClicks || 0,
            todayConversions: todayConversions || 0,
            dailyData,
        }
    } catch (error) {
        console.error('[Dashboard] 統計データ取得エラー:', error)
        return {
            totalClicks: 0,
            totalConversions: 0,
            todayClicks: 0,
            todayConversions: 0,
            dailyData: [],
        }
    }
}

// KPIカードコンポーネント
function StatsCard({
    title,
    value,
    subValue,
    icon: Icon,
    color,
}: {
    title: string
    value: number | string
    subValue?: string
    icon: React.ElementType
    color: 'blue' | 'green' | 'purple' | 'orange'
}) {
    const colorClasses = {
        blue: 'bg-blue-500',
        green: 'bg-green-500',
        purple: 'bg-purple-500',
        orange: 'bg-orange-500',
    }

    return (
        <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500">{title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{value}</p>
                    {subValue && (
                        <p className="text-sm text-gray-400 mt-1">{subValue}</p>
                    )}
                </div>
                <div className={`w-14 h-14 ${colorClasses[color]} rounded-xl flex items-center justify-center`}>
                    <Icon className="w-7 h-7 text-white" />
                </div>
            </div>
        </div>
    )
}

export default async function AdminDashboard() {
    const stats = await getStats()
    const cvr = stats.totalClicks > 0
        ? ((stats.totalConversions / stats.totalClicks) * 100).toFixed(2)
        : '0.00'

    return (
        <div className="space-y-8">
            {/* ページタイトル */}
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">ダッシュボード</h2>
                    <p className="text-gray-500 mt-1">リアルタイムのコンバージョン計測データ</p>
                </div>
                <div className="flex gap-2">
                    <a
                        href="/demo"
                        target="_blank"
                        className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                    >
                        <span className="text-lg">📱</span>
                        <span className="text-sm font-medium">実機テスト</span>
                    </a>
                    <Link
                        href="/admin/settings"
                        className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors shadow-sm"
                        title="開発者設定"
                    >
                        <Settings className="w-5 h-5" />
                    </Link>
                </div>
            </div>

            {/* KPIカード */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                    title="総クリック数"
                    value={stats.totalClicks.toLocaleString()}
                    subValue={`本日: ${stats.todayClicks}`}
                    icon={MousePointer}
                    color="blue"
                />
                <StatsCard
                    title="総CV数"
                    value={stats.totalConversions.toLocaleString()}
                    subValue={`本日: ${stats.todayConversions}`}
                    icon={UserPlus}
                    color="green"
                />
                <StatsCard
                    title="CVR"
                    value={`${cvr}%`}
                    icon={TrendingUp}
                    color="purple"
                />
                <StatsCard
                    title="本日のアクティビティ"
                    value={stats.todayClicks + stats.todayConversions}
                    subValue="クリック + CV"
                    icon={Activity}
                    color="orange"
                />
            </div>

            {/* 日別推移グラフ */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-6">過去7日間の推移</h3>

                {stats.dailyData.length > 0 ? (
                    <div className="space-y-4">
                        {/* 簡易グラフ（棒グラフ風） */}
                        <div className="flex items-end justify-between gap-4 h-48">
                            {stats.dailyData.map((day, index) => {
                                const maxValue = Math.max(
                                    ...stats.dailyData.map(d => Math.max(d.clicks, d.conversions)),
                                    1
                                )
                                const clicksHeight = (day.clicks / maxValue) * 100
                                const cvsHeight = (day.conversions / maxValue) * 100

                                return (
                                    <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                        <div className="flex gap-1 items-end h-32 w-full">
                                            <div
                                                className="flex-1 bg-blue-200 rounded-t transition-all"
                                                style={{ height: `${clicksHeight}%`, minHeight: day.clicks > 0 ? '8px' : '0' }}
                                            />
                                            <div
                                                className="flex-1 bg-green-500 rounded-t transition-all"
                                                style={{ height: `${cvsHeight}%`, minHeight: day.conversions > 0 ? '8px' : '0' }}
                                            />
                                        </div>
                                        <div className="text-center">
                                            <p className="text-xs text-gray-500">{day.date}</p>
                                            <p className="text-xs font-medium text-gray-700">
                                                {day.clicks}/{day.conversions}
                                            </p>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {/* 凡例 */}
                        <div className="flex justify-center gap-6 pt-4 border-t border-gray-100">
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-blue-200 rounded" />
                                <span className="text-sm text-gray-600">クリック</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="w-3 h-3 bg-green-500 rounded" />
                                <span className="text-sm text-gray-600">CV</span>
                            </div>
                        </div>
                    </div>
                ) : (
                    <div className="h-48 flex items-center justify-center text-gray-400">
                        データがありません
                    </div>
                )}
            </div>
        </div>
    )
}
