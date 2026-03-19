'use client'

import { Suspense } from 'react'
import Script from 'next/script'

function TestContent() {
    const lineBotUrl = process.env.NEXT_PUBLIC_LINE_BOT_URL || 'https://line.me'
    const liffId = process.env.NEXT_PUBLIC_LIFF_ID || ''

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: '100vh',
            padding: '20px',
            backgroundColor: '#f8fafc',
            fontFamily: 'sans-serif'
        }}>
            {/* 計測タグの読み込み */}
            <Script
                src="/tracker.js?v=2"
                data-liff-id={liffId}
                strategy="afterInteractive"
            />

            <div style={{
                backgroundColor: 'white',
                padding: '40px',
                borderRadius: '24px',
                boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1)',
                textAlign: 'center',
                maxWidth: '400px',
                width: '100%'
            }}>
                <h1 style={{ fontSize: '24px', fontWeight: 'bold', marginBottom: '16px' }}>
                    LINE登録テスト
                </h1>
                <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '32px', lineHeight: '1.6' }}>
                    下のボタンを押して、実際に友だち登録が計測されるかテストしてください。
                </p>

                {/* 
                    data-line-add 属性により tracker.js がクリックを検知し、
                    自動的に /track -> LIFF 経由の計測フローを実行します。
                */}
                <a
                    href={lineBotUrl}
                    data-line-add
                    style={{
                        display: 'block',
                        backgroundColor: '#06C755',
                        color: 'white',
                        textDecoration: 'none',
                        fontWeight: 'bold',
                        padding: '20px',
                        borderRadius: '16px',
                        fontSize: '18px',
                        transition: 'opacity 0.2s'
                    }}
                    onMouseOver={(e) => e.currentTarget.style.opacity = '0.9'}
                    onMouseOut={(e) => e.currentTarget.style.opacity = '1'}
                >
                    LINE友だち登録する
                </a>

                <div style={{ marginTop: '24px', borderTop: '1px solid #f1f5f9', paddingTop: '24px' }}>
                    <p style={{ fontSize: '12px', color: '#94a3b8' }}>
                        ※このページには計測タグが埋め込まれています。
                    </p>
                </div>
            </div>
        </div>
    )
}

export default function SimpleTestPage() {
    return (
        <Suspense>
            <TestContent />
        </Suspense>
    )
}
