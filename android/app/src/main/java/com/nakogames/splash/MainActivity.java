package com.nakogames.splash;

import android.media.AudioManager;
import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.Window;
import androidx.activity.OnBackPressedCallback;
import androidx.core.splashscreen.SplashScreen;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle state) {
        SplashScreen launchScreen = SplashScreen.installSplashScreen(this);
        registerPlugin(GameDevicePlugin.class);
        super.onCreate(state);
        launchScreen.setOnExitAnimationListener(provider -> provider.remove());
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (bridge == null) return;

        // A player gesture unlocks the shared audio engine. It can then resume after an interruption.
        bridge.getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                bridge.getWebView().evaluateJavascript(
                    "window.dispatchEvent(new Event('splash-back', {cancelable: true}))",
                    result -> {
                        if ("false".equals(result) || isFinishing()) return;
                        setEnabled(false);
                        getOnBackPressedDispatcher().onBackPressed();
                        setEnabled(true);
                    }
                );
            }
        });
    }

    @Override
    protected void load() {
        // Establish the fullscreen viewport before Capacitor starts the web loader.
        Window window = getWindow();
        WindowCompat.enableEdgeToEdge(window);
        // Keep transient navigation buttons readable against the bright sky and sand.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.setNavigationBarContrastEnforced(true);
        } else {
            window.setNavigationBarColor(Color.argb(128, 7, 30, 43));
        }
        hideGameBars();
        super.load();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus && bridge != null) hideGameBars();
    }

    private void hideGameBars() {
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.statusBars() | WindowInsetsCompat.Type.navigationBars());
    }
}
