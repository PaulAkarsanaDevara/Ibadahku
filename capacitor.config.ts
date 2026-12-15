import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.ibadahku.app',
  appName: 'Ibadahku',
  webDir: 'dist',
  backgroundColor: '#f6f3ec',
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_ibadahku',
      iconColor: '#2f5743',
    },
  },
};

export default config;
