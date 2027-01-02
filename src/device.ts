import {Capacitor, registerPlugin} from '@capacitor/core';

interface GameDevice {
  setAudio(options: {enabled: boolean; gesture: boolean}): Promise<void>;
  feedback(options: {impact: boolean}): Promise<void>;
}

const device = registerPlugin<GameDevice>('GameDevice');
document.documentElement.classList.toggle('ios-app', Capacitor.getPlatform() === 'ios');
export const inNativeApp = Capacitor.isNativePlatform();
export const onAndroid = Capacitor.getPlatform() === 'android';
document.documentElement.classList.toggle('android-app', onAndroid);
let lastAudioRequest: boolean | undefined;

export function requestDeviceAudio(enabled: boolean, gesture = false) {
  if (!onAndroid || (lastAudioRequest === enabled && !gesture)) return;
  lastAudioRequest = enabled;
  void device.setAudio({enabled, gesture}).catch(() => { lastAudioRequest = undefined; });
}

export function haptic(pattern: number | number[]) {
  if (onAndroid) void device.feedback({impact: pattern === 70}).catch(() => {});
  else navigator.vibrate?.(pattern);
}
