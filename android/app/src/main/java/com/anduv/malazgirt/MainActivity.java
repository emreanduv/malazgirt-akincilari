package com.anduv.malazgirt;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    // Ekran uyanık kalsın: oyun/uygulama açıkken dokunulmasa da kararmasın (maç izlerken)
    @Override
    public void onCreate(android.os.Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }
    private boolean disSes = false;
    private final Runnable disDenetim = new Runnable() {
        @Override public void run() {
            try {
                if (!disSes || getBridge() == null || getBridge().getWebView() == null) return;
                final android.webkit.WebView w = getBridge().getWebView();
                final android.media.AudioManager am = (android.media.AudioManager) getSystemService(android.content.Context.AUDIO_SERVICE);
                if (am != null && !am.isMusicActive()) { disSes = false; w.evaluateJavascript("window.sesKurtarDisSes&&window.sesKurtarDisSes(false)", null); }
                else w.postDelayed(this, 2000);
            } catch (Exception e) { }
        }
    };
    @Override
    public void onPause() {
        try { if (getBridge() != null && getBridge().getWebView() != null) getBridge().getWebView().removeCallbacks(disDenetim); } catch (Exception e) { }
        super.onPause();
    }
    // SES KORUYUCU (Mr. Anduv! standardı, 22 Kas 2026): uygulamaya dönünce web sesini uyandır
    @Override
    public void onResume() {
        super.onResume();
        try {
            if (getBridge() != null && getBridge().getWebView() != null) {
                final android.webkit.WebView w = getBridge().getWebView();
                // Dışarıda müzik (Spotify, YouTube) çalıyor mu? Oyun kendi müziğini susturur, efekt ve konuşma karışarak sürer (G140)
                final android.media.AudioManager am = (android.media.AudioManager) getSystemService(android.content.Context.AUDIO_SERVICE);
                disSes = am != null && am.isMusicActive();
                final String dis = disSes ? "true" : "false";
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtarDisSes&&window.sesKurtarDisSes(" + dis + ")", null), 300);
                // Dış müzik durunca oyun müziği geri gelsin (19 Ara 2026): yalnız "dışarıda çalıyor" durumundayken
                // 2 sn'de bir bakılır; oyunun müziği susukken ses yoksa dış müzik bitmiştir.
                w.removeCallbacks(disDenetim);
                if (disSes) w.postDelayed(disDenetim, 2000);
                w.onResume();
                w.resumeTimers();
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtar&&window.sesKurtar()", null), 250);
                w.postDelayed(() -> w.evaluateJavascript("window.sesKurtar&&window.sesKurtar()", null), 1000);
            }
        } catch (Exception e) { }
    }
}
