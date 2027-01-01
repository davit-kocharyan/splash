package com.nakogames.splash;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.IntentFilter;
import android.media.AudioAttributes;
import android.media.AudioFocusRequest;
import android.media.AudioManager;
import android.os.Build;
import android.view.HapticFeedbackConstants;
import androidx.core.content.ContextCompat;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name = "GameDevice")
public class GameDevicePlugin extends Plugin {
    private AudioManager audio;
    private AudioFocusRequest request;
    private boolean foreground;
    private boolean wanted;
    private boolean holdingFocus;
    private boolean audible;
    private boolean needsGesture;

    private final AudioManager.OnAudioFocusChangeListener focusListener = change -> {
        if (!holdingFocus) return;
        if (change == AudioManager.AUDIOFOCUS_GAIN) {
            audible = true;
        } else if (change == AudioManager.AUDIOFOCUS_LOSS) {
            needsGesture = true;
            releaseFocus();
        } else {
            audible = false;
        }
        publish(!audible);
    };

    private final BroadcastReceiver headphones = new BroadcastReceiver() {
        @Override public void onReceive(Context context, Intent intent) {
            if (!wanted || !foreground) return;
            needsGesture = true;
            releaseFocus();
            publish(true);
        }
    };

    @Override public void load() {
        audio = getContext().getSystemService(AudioManager.class);
        if (Build.VERSION.SDK_INT >= 26) {
            AudioAttributes attributes = new AudioAttributes.Builder()
                .setUsage(AudioAttributes.USAGE_GAME)
                .setContentType(AudioAttributes.CONTENT_TYPE_MUSIC)
                .build();
            request = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN)
                .setAudioAttributes(attributes)
                .setOnAudioFocusChangeListener(focusListener)
                .build();
        }
        ContextCompat.registerReceiver(getContext(), headphones,
            new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY), ContextCompat.RECEIVER_NOT_EXPORTED);
    }

    // All focus transitions run on the main thread, including activity and audio callbacks.
    @PluginMethod public void setAudio(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            wanted = Boolean.TRUE.equals(call.getBoolean("enabled"));
            if (Boolean.TRUE.equals(call.getBoolean("gesture"))) needsGesture = false;
            updateFocus();
            publish(false);
            call.resolve();
        });
    }

    @SuppressWarnings("deprecation")
    private void updateFocus() {
        if (!wanted || !foreground) {
            releaseFocus();
        } else if (!holdingFocus && !needsGesture) {
            int result = Build.VERSION.SDK_INT >= 26
                ? audio.requestAudioFocus(request)
                : audio.requestAudioFocus(focusListener, AudioManager.STREAM_MUSIC, AudioManager.AUDIOFOCUS_GAIN);
            audible = holdingFocus = result == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
            needsGesture = !holdingFocus;
        }
    }

    @SuppressWarnings("deprecation")
    private void releaseFocus() {
        if (holdingFocus) {
            holdingFocus = false;
            if (Build.VERSION.SDK_INT >= 26) audio.abandonAudioFocusRequest(request);
            else audio.abandonAudioFocus(focusListener);
        }
        audible = false;
    }

    private void publish(boolean interrupt) {
        JSObject state = new JSObject();
        state.put("audible", foreground && audible);
        state.put("interrupt", interrupt);
        bridge.triggerWindowJSEvent("splash-audio", state.toString());
    }

    @Override protected void handleOnPause() {
        foreground = false;
        releaseFocus();
        publish(true);
    }

    @Override protected void handleOnResume() {
        foreground = true;
        updateFocus();
        publish(false);
    }

    @Override protected void handleOnDestroy() {
        releaseFocus();
        getContext().unregisterReceiver(headphones);
    }

    @PluginMethod public void feedback(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            if (foreground) bridge.getWebView().performHapticFeedback(
                Boolean.TRUE.equals(call.getBoolean("impact"))
                    ? HapticFeedbackConstants.LONG_PRESS : HapticFeedbackConstants.CLOCK_TICK);
            call.resolve();
        });
    }
}
