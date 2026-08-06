package com.pulsex.app;

import android.os.Bundle;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import androidx.appcompat.app.AppCompatActivity;
import java.io.File;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import android.webkit.WebResourceResponse;
import android.net.Uri;

public class MainActivity extends AppCompatActivity {
    private WebView webView;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        webView = new WebView(this);
        setContentView(webView);

        WebSettings settings = webView.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setDatabaseEnabled(true);
        settings.setAllowFileAccess(true);
        settings.setAllowUniversalAccessFromFileURLs(true);

        webView.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, String url) {
                if (url.startsWith("https://app.local/")) {
                    String assetPath = url.replace("https://app.local/", "");
                    if (assetPath.isEmpty()) assetPath = "index.html";
                    try {
                        InputStream is = getAssets().open("public/" + assetPath);
                        String mimeType = "text/html";
                        if (assetPath.endsWith(".js")) mimeType = "application/javascript";
                        else if (assetPath.endsWith(".css")) mimeType = "text/css";
                        else if (assetPath.endsWith(".png")) mimeType = "image/png";
                        else if (assetPath.endsWith(".jpg")) mimeType = "image/jpeg";
                        return new WebResourceResponse(mimeType, "UTF-8", is);
                    } catch (IOException e) {
                        // إعادة توجيه الـ Routes إلى index.html لدعم الـ SPA Router
                        try {
                            InputStream is = getAssets().open("public/index.html");
                            return new WebResourceResponse("text/html", "UTF-8", is);
                        } catch (IOException ex) {
                            return null;
                        }
                    }
                }
                return super.shouldInterceptRequest(view, url);
            }
        });

        webView.loadUrl("https://app.local/index.html");
    }
}
