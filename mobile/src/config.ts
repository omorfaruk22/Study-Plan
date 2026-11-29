import Constants from "expo-constants";

const extra = (Constants.expoConfig?.extra || {}) as Record<string, unknown>;

function normalize(value: unknown) {
  return typeof value === "string" ? value.trim().replace(/\/$/, "") : "";
}

// Expo replaces only statically named EXPO_PUBLIC_* expressions in production.
// Keep these accesses explicit so the APK receives configuration but never secrets.
const apiBaseUrl = normalize(process.env.EXPO_PUBLIC_STUDY_API_URL || extra.EXPO_PUBLIC_STUDY_API_URL);
const googleAndroidClientId = normalize(process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || extra.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID);
const googleExpoClientId = normalize(process.env.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID || extra.EXPO_PUBLIC_GOOGLE_EXPO_CLIENT_ID);

export const APP_CONFIG = {
  apiBaseUrl,
  googleAndroidClientId,
  googleExpoClientId,
  packageName: "com.omorfaruk.personalstudyplanner",
  appName: "Omor Faruk",
};

export const isApiConfigured = /^https:\/\//i.test(APP_CONFIG.apiBaseUrl);
