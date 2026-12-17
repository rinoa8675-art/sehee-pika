package com.sehee.pikapark;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Context;
import android.graphics.Color;
import android.net.ConnectivityManager;
import android.net.NetworkCapabilities;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.Toast;

/**
 * 피카츄 놀이공원: 웹 게임 주소를 띄우는 앱.
 * 게임은 웹에 있으니, 웹이 바뀌면 앱을 다시 깔지 않아도 다음에 열 때 바뀝니다.
 * 가로 고정 · 전체 화면 · 소리 · 뒤로 버튼 · 인터넷 없을 때 안내 화면.
 */
public class MainActivity extends Activity {
    private static final String OFFLINE = "file:///android_asset/offline.html";
    private WebView web;
    private long lastBack = 0;
    private boolean showingOffline = false;

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(43, 42, 92));
        setContentView(web);
        hideBars();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);            // 모은 별·동전 저장
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false); // 소리
        s.setCacheMode(WebSettings.LOAD_DEFAULT);  // 웹이 바뀌면 새로 받음
        s.setLoadWithOverviewMode(true);
        s.setUseWideViewPort(true);
        s.setSupportZoom(false);
        s.setBuiltInZoomControls(false);
        s.setTextZoom(100);
        s.setAllowFileAccess(false);
        web.addJavascriptInterface(new Bridge(), "PikaApp");

        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                // 게임 사이트 밖으로는 나가지 않는다
                String host = r.getUrl().getHost();
                return host == null || !host.endsWith("github.io");
            }
            @Override
            public void onReceivedError(WebView v, WebResourceRequest r, WebResourceError e) {
                if (r.isForMainFrame()) showOffline();
            }
            @Override
            public void onPageFinished(WebView v, String url) {
                showingOffline = OFFLINE.equals(url);
            }
        });

        if (b != null) web.restoreState(b);
        else if (online()) web.loadUrl(BuildConfig.GAME_URL);
        else showOffline();
    }

    private void showOffline() {
        showingOffline = true;
        web.getSettings().setAllowFileAccess(true);
        web.loadUrl(OFFLINE);
    }

    /** 안내 화면의 "다시 해 보기" 버튼이 부른다 */
    private class Bridge {
        @JavascriptInterface
        public void retry() {
            runOnUiThread(() -> {
                if (online()) {
                    web.getSettings().setAllowFileAccess(false);
                    web.loadUrl(BuildConfig.GAME_URL);
                } else {
                    Toast.makeText(MainActivity.this, "아직 인터넷이 안 돼요", Toast.LENGTH_SHORT).show();
                }
            });
        }
    }

    private boolean online() {
        ConnectivityManager cm = (ConnectivityManager) getSystemService(Context.CONNECTIVITY_SERVICE);
        if (cm == null) return true;
        if (Build.VERSION.SDK_INT >= 23) {
            NetworkCapabilities nc = cm.getNetworkCapabilities(cm.getActiveNetwork());
            return nc != null && nc.hasCapability(NetworkCapabilities.NET_CAPABILITY_INTERNET);
        }
        return true;
    }

    private void hideBars() {
        Window w = getWindow();
        if (Build.VERSION.SDK_INT >= 30) {
            w.setDecorFitsSystemWindows(false);
            WindowInsetsController c = w.getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.statusBars() | WindowInsets.Type.navigationBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
        } else {
            w.getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f) hideBars();
    }

    /** 뒤로: 게임 안의 열린 창을 먼저 닫고, 없으면 두 번 눌러야 나간다 */
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() {
        if (showingOffline) { exitOrWarn(); return; }
        web.evaluateJavascript("(window.__appBack&&window.__appBack())?'1':'0'", r -> {
            if (r == null || !r.contains("1")) exitOrWarn();
        });
    }

    @SuppressWarnings("deprecation")
    private void exitOrWarn() {
        long now = System.currentTimeMillis();
        if (now - lastBack < 2000) { super.onBackPressed(); return; }
        lastBack = now;
        Toast.makeText(this, "한 번 더 누르면 나가요", Toast.LENGTH_SHORT).show();
    }

    @Override protected void onPause() { super.onPause(); web.onPause(); web.pauseTimers(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.resumeTimers(); hideBars(); }
    @Override protected void onSaveInstanceState(Bundle o) { super.onSaveInstanceState(o); web.saveState(o); }
    @Override protected void onDestroy() { if (web != null) web.destroy(); super.onDestroy(); }
}
