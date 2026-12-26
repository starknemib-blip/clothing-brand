package com.nemiraj.myapp;

import android.graphics.Color;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.View;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.activity.EdgeToEdge;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import com.getcapacitor.Bridge;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    private static final int MAX_AUTO_RETRIES = 2;
    private final Handler retryHandler = new Handler(Looper.getMainLooper());
    private int consecutiveRetries = 0;
    private String lastTargetUrl = null;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        try {
            EdgeToEdge.enable(this);

            // Keep light status bar with crisp dark icons on white background
            View decorView = getWindow().getDecorView();
            decorView.setBackgroundColor(Color.WHITE);
            androidx.core.view.WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(getWindow(), decorView);
            if (insetsController != null) {
                insetsController.setAppearanceLightStatusBars(true);
            }

            // Pad root view with exact Android system bar insets so status bar never overlaps header
            View contentView = findViewById(android.R.id.content);
            if (contentView != null) {
                ViewCompat.setOnApplyWindowInsetsListener(contentView, (view, windowInsets) -> {
                    Insets bars = windowInsets.getInsets(WindowInsetsCompat.Type.systemBars());
                    view.setPadding(bars.left, bars.top, bars.right, bars.bottom);
                    return WindowInsetsCompat.CONSUMED;
                });
            }
        } catch (Throwable ignored) {
            // Keep app running even if a device OEM throws on edge-to-edge/insets setup
        }

        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                WebView webView = getBridge().getWebView();
                WebSettings settings = webView.getSettings();
                settings.setDomStorageEnabled(true);
                settings.setCacheMode(WebSettings.LOAD_DEFAULT);

                // Signal web layer that native insets are already applied (prevents double top spacing)
                String currentUa = settings.getUserAgentString();
                if (currentUa != null && !currentUa.contains("MahyamNativeInsets")) {
                    settings.setUserAgentString(currentUa + " MahyamNativeInsets/1");
                }

                // Install resilient WebViewClient to auto-retry transient mobile network glitches
                // and avoid replacing normal 4xx HTTP pages with the offline fallback screen.
                getBridge().setWebViewClient(new ResilientBridgeWebViewClient(getBridge()));
            }
        } catch (Throwable ignored) {
            // Fall back to default Capacitor WebViewClient if customization fails on any OEM
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                WebView webView = getBridge().getWebView();
                String errorUrl = getBridge().getErrorUrl();
                String currentUrl = webView.getUrl();
                String targetUrl = lastTargetUrl != null ? lastTargetUrl : getBridge().getServerUrl();

                // If user returned after enabling Wi-Fi / mobile data while on the offline fallback,
                // automatically reload the live storefront instead of staying stuck on errorPath.
                if (errorUrl != null && errorUrl.equals(currentUrl) && targetUrl != null && !targetUrl.isEmpty()) {
                    consecutiveRetries = 0;
                    retryHandler.removeCallbacksAndMessages(null);
                    webView.loadUrl(targetUrl);
                }
            }
        } catch (Throwable ignored) {
            // Never crash on resume
        }
    }

    @Override
    public void onDestroy() {
        retryHandler.removeCallbacksAndMessages(null);
        super.onDestroy();
    }

    private class ResilientBridgeWebViewClient extends BridgeWebViewClient {

        private final Bridge appBridge;

        ResilientBridgeWebViewClient(Bridge bridge) {
            super(bridge);
            this.appBridge = bridge;
        }

        @Override
        public void onPageFinished(WebView view, String url) {
            super.onPageFinished(view, url);
            String errorUrl = appBridge.getErrorUrl();
            if (url != null && url.startsWith("http") && (errorUrl == null || !url.equals(errorUrl))) {
                consecutiveRetries = 0;
                lastTargetUrl = url;
            }
        }

        @Override
        public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
            if (request == null || !request.isForMainFrame()) {
                super.onReceivedError(view, request, error);
                return;
            }

            // Ignore unsupported custom schemes (e.g. UPI / payment intents) so they never trigger offline screen
            if (error != null && error.getErrorCode() == WebViewClient.ERROR_UNSUPPORTED_SCHEME) {
                return;
            }

            String failedUrl = request.getUrl() != null ? request.getUrl().toString() : appBridge.getServerUrl();
            String errorUrl = appBridge.getErrorUrl();
            if (failedUrl != null && failedUrl.equals(errorUrl)) {
                return;
            }

            if (failedUrl != null && failedUrl.startsWith("http")) {
                lastTargetUrl = failedUrl;
            }

            if (consecutiveRetries < MAX_AUTO_RETRIES && failedUrl != null && failedUrl.startsWith("http")) {
                consecutiveRetries++;
                long delayMs = consecutiveRetries == 1 ? 900L : 2000L;
                final String retryTarget = failedUrl;
                retryHandler.removeCallbacksAndMessages(null);
                retryHandler.postDelayed(() -> {
                    if (!isFinishing() && !isDestroyed()) {
                        view.loadUrl(retryTarget);
                    }
                }, delayMs);
                return;
            }

            super.onReceivedError(view, request, error);
        }

        @Override
        public void onReceivedHttpError(
            WebView view,
            WebResourceRequest request,
            WebResourceResponse errorResponse
        ) {
            if (request == null || !request.isForMainFrame() || errorResponse == null) {
                return;
            }

            int statusCode = errorResponse.getStatusCode();
            // Let standard 4xx application pages (e.g. Next.js 404 page) render normally
            // instead of Capacitor replacing them with the Offline Mode screen.
            if (statusCode < 502 || statusCode > 504) {
                return;
            }

            String failedUrl = request.getUrl() != null ? request.getUrl().toString() : appBridge.getServerUrl();
            if (failedUrl != null && failedUrl.startsWith("http")) {
                lastTargetUrl = failedUrl;
            }

            if (consecutiveRetries < 1 && failedUrl != null && failedUrl.startsWith("http")) {
                consecutiveRetries++;
                final String retryTarget = failedUrl;
                retryHandler.removeCallbacksAndMessages(null);
                retryHandler.postDelayed(() -> {
                    if (!isFinishing() && !isDestroyed()) {
                        view.loadUrl(retryTarget);
                    }
                }, 1200L);
                return;
            }

            super.onReceivedHttpError(view, request, errorResponse);
        }
    }
}
