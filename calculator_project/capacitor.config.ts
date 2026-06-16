import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: "com.kidchart.carehub",
  appName: "KidChart CareHub",
  webDir: "dist",
  server: {
    androidScheme: "https"
  }
};

export default config;
