import { NextRequest, NextResponse } from 'next/server'

/**
 * 管理画面認証ミドルウェア
 * /admin 配下のページにBasic認証を適用
 * 
 * 環境変数:
 * - ADMIN_USER: 管理画面ユーザー名（デフォルト: admin）
 * - ADMIN_PASSWORD: 管理画面パスワード
 */

export function middleware(request: NextRequest) {
    const adminPassword = process.env.ADMIN_PASSWORD

    // ADMIN_PASSWORDが未設定の場合は認証をスキップ（開発用）
    if (!adminPassword) {
        return NextResponse.next()
    }

    const adminUser = process.env.ADMIN_USER || 'admin'

    // Authorizationヘッダーを確認
    const authHeader = request.headers.get('authorization')

    if (!authHeader || !authHeader.startsWith('Basic ')) {
        return new NextResponse('認証が必要です', {
            status: 401,
            headers: {
                'WWW-Authenticate': 'Basic realm="LINE CV Tracker Admin"',
            },
        })
    }

    // Base64デコードしてユーザー名:パスワードを取得
    const base64Credentials = authHeader.split(' ')[1]
    const credentials = atob(base64Credentials)
    const [user, password] = credentials.split(':')

    if (user === adminUser && password === adminPassword) {
        return NextResponse.next()
    }

    return new NextResponse('認証に失敗しました', {
        status: 401,
        headers: {
            'WWW-Authenticate': 'Basic realm="LINE CV Tracker Admin"',
        },
    })
}

// /admin 配下のページにのみ適用
export const config = {
    matcher: '/admin/:path*',
}
