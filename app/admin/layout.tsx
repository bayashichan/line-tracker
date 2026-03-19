import Link from 'next/link'
import { LayoutDashboard, List, Code2, LineChart } from 'lucide-react'

/**
 * 管理画面共通レイアウト
 */
export default function AdminLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-gray-50">
            {/* サイドバー */}
            <aside className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 shadow-sm">
                {/* ロゴ */}
                <div className="h-16 flex items-center px-6 border-b border-gray-200">
                    <LineChart className="w-8 h-8 text-blue-600" />
                    <span className="ml-3 font-bold text-xl text-gray-800">
                        LINE CV Tracker
                    </span>
                </div>

                {/* ナビゲーション */}
                <nav className="p-4">
                    <ul className="space-y-2">
                        <li>
                            <Link
                                href="/admin"
                                className="flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            >
                                <LayoutDashboard className="w-5 h-5" />
                                <span className="font-medium">ダッシュボード</span>
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/admin/logs"
                                className="flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            >
                                <List className="w-5 h-5" />
                                <span className="font-medium">ログ一覧</span>
                            </Link>
                        </li>
                        <li>
                            <Link
                                href="/admin/tags"
                                className="flex items-center gap-3 px-4 py-3 text-gray-700 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors"
                            >
                                <Code2 className="w-5 h-5" />
                                <span className="font-medium">タグ発行</span>
                            </Link>
                        </li>
                    </ul>
                </nav>

                {/* フッター */}
                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500 text-center">
                        LINE Conversion Tracker
                    </p>
                </div>
            </aside>

            {/* メインコンテンツ */}
            <main className="ml-64">
                {/* ヘッダー */}
                <header className="h-16 bg-white border-b border-gray-200 flex items-center px-8">
                    <h1 className="text-lg font-semibold text-gray-800">
                        管理画面
                    </h1>
                </header>

                {/* コンテンツ */}
                <div className="p-8">
                    {children}
                </div>
            </main>
        </div>
    )
}
