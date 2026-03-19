import Link from 'next/link'
import { LineChart, Shield, Zap, ArrowRight, Smartphone } from 'lucide-react'

/**
 * トップページ
 * 管理画面へのリンクと機能紹介
 */
export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900">
      {/* ヘッダー */}
      <header className="container mx-auto px-6 py-6">
        <nav className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <LineChart className="w-8 h-8 text-blue-400" />
            <span className="text-xl font-bold text-white">LINE CV Tracker Admin</span>
          </div>
          <div className="flex gap-4">
            <a
              href="/demo"
              target="_blank"
              className="flex items-center gap-2 px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors border border-white/20"
            >
              <Smartphone className="w-4 h-4" />
              実機テスト
            </a>
          </div>
        </nav>
      </header>

      {/* ヒーローセクション */}
      <main className="container mx-auto px-6 py-20">
        <div className="text-center max-w-4xl mx-auto">
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            LINE友だち追加を
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-cyan-400">
              100%正確に計測
            </span>
          </h1>
          <p className="text-xl text-gray-300 mb-10 leading-relaxed">
            Web広告からLINE公式アカウントへのコンバージョンを
            <br />
            LIFF連携で確実に追跡し、CAPIで広告媒体に送信します
          </p>
          <div className="flex gap-4 justify-center">
            <Link
              href="/admin"
              className="inline-flex items-center gap-2 px-8 py-4 bg-blue-600 hover:bg-blue-500 text-white text-lg font-semibold rounded-xl transition-colors shadow-lg shadow-blue-600/30"
            >
              ダッシュボードを見る
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              href="/admin/tags"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white/10 hover:bg-white/20 text-white text-lg font-semibold rounded-xl transition-colors border border-white/20"
            >
              タグを発行する
            </Link>
          </div>
        </div>

        {/* 機能カード */}
        <div className="grid md:grid-cols-3 gap-6 mt-24">
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
            <div className="w-14 h-14 bg-blue-500/20 rounded-xl flex items-center justify-center mb-6">
              <Shield className="w-7 h-7 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">LIFF連携計測</h3>
            <p className="text-gray-400 leading-relaxed">
              LIFFを使用してブラウザのトラッキングIDとLINE UserIDを直接紐付け。100%正確な計測を実現します。
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
            <div className="w-14 h-14 bg-green-500/20 rounded-xl flex items-center justify-center mb-6">
              <Zap className="w-7 h-7 text-green-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">CAPI自動送信</h3>
            <p className="text-gray-400 leading-relaxed">
              コンバージョン発生時に、Meta/GoogleのConversion APIへ自動的にデータを送信します。
            </p>
          </div>

          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8 hover:bg-white/10 transition-colors">
            <div className="w-14 h-14 bg-purple-500/20 rounded-xl flex items-center justify-center mb-6">
              <LineChart className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-3">リアルタイム分析</h3>
            <p className="text-gray-400 leading-relaxed">
              ダッシュボードでクリック数、CV数、CVRをリアルタイムで確認。日別推移も一目で把握できます。
            </p>
          </div>
        </div>
      </main>

      {/* フッター */}
      <footer className="container mx-auto px-6 py-8 border-t border-white/10">
        <p className="text-center text-gray-500 text-sm">
          LINE Conversion Tracker - MVP Version
        </p>
      </footer>
    </div>
  )
}
