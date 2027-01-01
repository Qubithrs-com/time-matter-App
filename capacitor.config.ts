import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.timematter.finance',
  appName: 'Time Matter Finance',
  webDir: 'dist',
  backgroundColor: '#0a0a0a',
  plugins: {
    StatusBar: {
      overlaysWebView: false,
      style: 'DARK',
      backgroundColor: '#0a0a0a',
    },
  },
};

export default config;
