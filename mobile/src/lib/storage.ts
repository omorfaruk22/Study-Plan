import AsyncStorage from "@react-native-async-storage/async-storage";
import * as SecureStore from "expo-secure-store";
import type { MobileSession, MobileSnapshot } from "../types";

const SNAPSHOT_KEY = "omor-faruk-study-cache-v1";
const SESSION_KEY = "omor-faruk-study-session-v1";
const AUTHORIZED_KEY = "omor-faruk-study-authorized-v1";

export async function loadSnapshot(): Promise<MobileSnapshot | null> {
  const raw = await AsyncStorage.getItem(SNAPSHOT_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as MobileSnapshot;
    if (!parsed || !Array.isArray(parsed.routine) || !Array.isArray(parsed.logs) || !Array.isArray(parsed.tasks) || !Array.isArray(parsed.subjects)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveSnapshot(snapshot: MobileSnapshot) {
  await AsyncStorage.setItem(SNAPSHOT_KEY, JSON.stringify(snapshot));
}

export async function clearSnapshot() {
  await AsyncStorage.removeItem(SNAPSHOT_KEY);
}

export async function loadSession(): Promise<MobileSession | null> {
  const raw = await SecureStore.getItemAsync(SESSION_KEY);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as MobileSession;
    if (!parsed?.accessToken || !parsed?.expiresAt || !parsed?.email) return null;
    return parsed;
  } catch {
    return null;
  }
}

export async function saveSession(session: MobileSession) {
  await SecureStore.setItemAsync(SESSION_KEY, JSON.stringify(session), { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  await SecureStore.setItemAsync(AUTHORIZED_KEY, "yes", { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
}

export async function clearSession() {
  await SecureStore.deleteItemAsync(SESSION_KEY);
  await SecureStore.deleteItemAsync(AUTHORIZED_KEY);
}

export async function hasAuthorizedDevice() {
  return (await SecureStore.getItemAsync(AUTHORIZED_KEY)) === "yes";
}
