import type { ExpoConfig } from "expo/config";

/**
 * Darna mobile app config.
 *
 * Env:
 *   EXPO_PUBLIC_API_URL  API base URL. Default http://localhost:8000 (on the Android emulator the
 *                        runtime default becomes http://10.0.2.2:8000, see src/config.ts).
 *   IOS_BUNDLE_ID        Override the iOS bundle id (e.g. for a free-team development build).
 *   EXPO_PUBLIC_EAS_PROJECT_ID  EAS project id, needed for Expo push tokens. Without it the app skips
 *                        push registration and settings shows "Push not configured in this build".
 */
const config: ExpoConfig = {
  name: "Darna",
  slug: "darna",
  scheme: "darna",
  version: "0.1.0",
  orientation: "portrait",
  userInterfaceStyle: "automatic",
  icon: "./assets/icon.png",
  // Brand assets are generated from packages/design-tokens/brand by scripts/brand-assets.mjs.
  ios: {
    bundleIdentifier: process.env.IOS_BUNDLE_ID ?? "com.darna.app", // placeholder: replace with the registered App ID
    supportsTablet: false,
  },
  android: {
    package: "com.darna.app", // placeholder: replace with the Play Console application id
    adaptiveIcon: { foregroundImage: "./assets/adaptive-icon.png", backgroundColor: "#073D43" },
  },
  web: { bundler: "metro", output: "single", favicon: "./assets/icon.png" },
  plugins: [
    "expo-router",
    ["expo-splash-screen", { image: "./assets/splash-icon.png", imageWidth: 220, resizeMode: "contain", backgroundColor: "#073D43" }],
    "expo-secure-store",
    // Arabic is a first-class language: the native layout may flip to RTL.
    ["expo-localization", { supportsRTL: true }],
    ["expo-notifications", { color: "#073D43" }],
    "@react-native-community/datetimepicker",
    [
      "expo-image-picker",
      {
        photosPermission: "Darna uses your photos so you can add pictures of your property and upload documents.",
        cameraPermission: "Darna uses the camera so you can photograph your property and documents.",
      },
    ],
  ],
  extra: {
    supportsRTL: true,
    apiUrl: process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:8000",
    ...(process.env.EXPO_PUBLIC_EAS_PROJECT_ID ? { eas: { projectId: process.env.EXPO_PUBLIC_EAS_PROJECT_ID } } : {}),
  },
};

export default config;
