import * as LocalAuthentication from "expo-local-authentication";

export type DeviceLockResult = { success: true; method: "biometric" | "pin" } | { success: false; message: string };

/** Android falls back to the device PIN/pattern/password when biometrics are unavailable. */
export async function verifyDeviceOwner(): Promise<DeviceLockResult> {
  const enrolled = await LocalAuthentication.isEnrolledAsync();
  const hasHardware = await LocalAuthentication.hasHardwareAsync();
  const result = await LocalAuthentication.authenticateAsync({
    promptMessage: "Omor Faruk খুলুন",
    promptSubtitle: "আপনার ব্যক্তিগত study planner",
    cancelLabel: "এখন নয়",
    disableDeviceFallback: false,
    biometricsSecurityLevel: "strong",
  });
  if (result.success) return { success: true, method: enrolled && hasHardware ? "biometric" : "pin" };
  const message = result.error === "not_enrolled"
    ? "ফোনের Settings থেকে একটি screen lock বা biometric সেট করে আবার চেষ্টা করুন।"
    : "পরিচয় যাচাই সম্পূর্ণ হয়নি।";
  return { success: false, message };
}
