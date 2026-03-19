/**
 * LINE Conversion Tracker - トラッキングスクリプト
 * 
 * このスクリプトをLPに埋め込むことで、広告パラメータの取得と
 * LINE友だち追加ボタンのクリックトラッキングを行います。
 * 
 * 使用方法:
 * <script src="https://your-domain.com/tracker.js" data-liff-id="YOUR_LIFF_ID"></script>
 */

(function () {
    'use strict';

    // 設定
    var CONFIG = {
        COOKIE_NAME: 'lct_session',
        STORAGE_KEY: 'lct_params',
        COOKIE_DAYS: 30,
        TRACKER_DOMAIN: document.currentScript?.getAttribute('data-tracker-domain') || window.location.origin,
        LIFF_ID: document.currentScript?.getAttribute('data-liff-id') || '',
    };

    // ユーティリティ関数
    function generateSessionId() {
        return 'lct_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    function setCookie(name, value, days) {
        var expires = '';
        if (days) {
            var date = new Date();
            date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
            expires = '; expires=' + date.toUTCString();
        }
        document.cookie = name + '=' + encodeURIComponent(value) + expires + '; path=/; SameSite=Lax';
    }

    function getCookie(name) {
        var nameEQ = name + '=';
        var cookies = document.cookie.split(';');
        for (var i = 0; i < cookies.length; i++) {
            var cookie = cookies[i].trim();
            if (cookie.indexOf(nameEQ) === 0) {
                return decodeURIComponent(cookie.substring(nameEQ.length));
            }
        }
        return null;
    }

    function getUrlParams() {
        var params = {};
        var searchParams = new URLSearchParams(window.location.search);

        // 広告パラメータを取得
        ['gclid', 'fbclid', 'utm_source', 'utm_medium', 'utm_campaign', 'test_code'].forEach(function (param) {
            var value = searchParams.get(param);
            if (value) {
                params[param] = value;
            }
        });

        return params;
    }

    function saveToStorage(sessionId, params) {
        var data = {
            sessionId: sessionId,
            params: params,
            timestamp: Date.now(),
            referrer: document.referrer,
        };

        try {
            localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(data));
        } catch (e) {
            console.warn('[LCT] LocalStorage保存失敗:', e);
        }
    }

    function getFromStorage() {
        try {
            var data = localStorage.getItem(CONFIG.STORAGE_KEY);
            return data ? JSON.parse(data) : null;
        } catch (e) {
            return null;
        }
    }

    // クリックをバックエンドに送信
    function sendClickEvent(sessionId, params) {
        var payload = {
            sessionId: sessionId,
            gclid: params.gclid || null,
            fbclid: params.fbclid || null,
            test_event_code: params.test_code || null,
            referrer: document.referrer,
        };

        fetch(CONFIG.TRACKER_DOMAIN + '/api/track', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        }).then(function (response) {
            if (!response.ok) {
                console.warn('[LCT] クリックイベント送信失敗');
            }
        }).catch(function (error) {
            console.warn('[LCT] クリックイベント送信エラー:', error);
        });
    }

    // LINE追加ボタンのクリックハンドラー
    function handleLineButtonClick(event) {
        event.preventDefault();

        var storedData = getFromStorage();
        if (!storedData) {
            console.warn('[LCT] セッションデータが見つかりません');
            // フォールバック: 通常のリンクとして開く
            window.location.href = event.currentTarget.href;
            return;
        }

        // DBのレコードが手動削除された後などにリロードせずボタンを押した場合への対策として、
        // ボタンクリック時にも再度レコード保存APIを叩く
        sendClickEvent(storedData.sessionId, storedData.params);

        // fetchがキャンセルされないよう、少し待ってからLIFFへリダイレクト
        setTimeout(function() {
            var liffUrl = 'https://liff.line.me/' + CONFIG.LIFF_ID + '?tracking_id=' + encodeURIComponent(storedData.sessionId);
            window.location.href = liffUrl;
        }, 300);
    }

    // 初期化
    function init() {
        console.log('[LCT] LINE Conversion Tracker 初期化中...');

        // 既存セッションを確認または新規作成
        var sessionId = getCookie(CONFIG.COOKIE_NAME);
        var params = getUrlParams();

        if (!sessionId) {
            sessionId = generateSessionId();
            setCookie(CONFIG.COOKIE_NAME, sessionId, CONFIG.COOKIE_DAYS);
        }

        // 新しい広告パラメータがある場合は更新
        if (Object.keys(params).length > 0) {
            saveToStorage(sessionId, params);
            sendClickEvent(sessionId, params);
        }

        // LINE追加ボタンにイベントリスナーを追加
        var lineButtons = document.querySelectorAll('[data-line-add], a[href*="line.me/R/ti/p/"]');
        lineButtons.forEach(function (button) {
            button.addEventListener('click', handleLineButtonClick);
        });

        console.log('[LCT] 初期化完了 - セッションID:', sessionId);
    }

    // DOMContentLoaded後に初期化
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // グローバルオブジェクトとして公開
    window.LineConversionTracker = {
        getSessionId: function () {
            return getCookie(CONFIG.COOKIE_NAME);
        },
        getParams: function () {
            var data = getFromStorage();
            return data ? data.params : null;
        },
    };

})();
