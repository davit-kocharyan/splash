package com.nakogames.splash;

import android.media.AudioManager;
import android.os.Bundle;
import androidx.activity.OnBackPressedCallback;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    protected void onCreate(Bundle state) {
        androidx.core.splashscreen.SplashScreen.installSplashScreen(this);
        registerPlugin(GameDevicePlugin.class);
        super.onCreate(state);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);
        if (bridge == null) return;

        // A player gesture unlocks the shared audio engine. It can then resume after an interruption.
        bridge.getWebView().getSettings().setMediaPlaybackRequiresUserGesture(false);
        WindowInsetsControllerCompat bars = WindowCompat.getInsetsController(getWindow(), bridge.getWebView());
        bars.setSystemBarsBehavior(WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
        bars.hide(WindowInsetsCompat.Type.systemBars());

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
}
