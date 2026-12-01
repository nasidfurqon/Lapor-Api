import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lapor_api.app',
  appName: 'lapor_api',
  webDir: 'dist',
  plugins: {
    // UC-07 R-02 / P-2: notifikasi tampil juga saat aplikasi di layar depan (T-07)
    PushNotifications: {
      presentationOptions: ['alert', 'sound']
    }
  }
};

export default config;
