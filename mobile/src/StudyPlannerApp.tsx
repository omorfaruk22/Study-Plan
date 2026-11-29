import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AppState, SafeAreaView, StyleSheet, View } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { BottomNavigation } from "./components/BottomNavigation";
import { AuthorizationGate, LockScreen, StartupScreen } from "./components/AccessScreens";
import { PlannerProvider, type OwnerCollection } from "./PlannerContext";
import { HomeScreen } from "./screens/HomeScreen";
import { RoutineScreen } from "./screens/RoutineScreen";
import { SubjectsScreen } from "./screens/SubjectsScreen";
import { TasksScreen } from "./screens/TasksScreen";
import { NotesScreen } from "./screens/NotesScreen";
import { ProgressScreen } from "./screens/ProgressScreen";
import { SettingsScreen } from "./screens/SettingsScreen";
import { authorizeOwnerWithGoogle } from "./lib/auth";
import { deleteOwnerRecord, fetchSnapshot, revokeMobileSession, updateGoals, updateOwnerRecord, createOwnerRecord } from "./lib/api";
import { verifyDeviceOwner } from "./lib/biometric";
import { cancelStudyReminders, scheduleStudyReminders } from "./lib/notifications";
import { clearSession, clearSnapshot, hasAuthorizedDevice, loadSession, loadSnapshot, saveSession, saveSnapshot } from "./lib/storage";
import type { AppScreen, MobileSession, MobileSnapshot, StudyGoals } from "./types";
import { colors } from "./theme";

function messageFrom(error: unknown) { return error instanceof Error ? error.message : "কাজটি সম্পূর্ণ করা যায়নি।"; }
function sessionIsUsable(session: MobileSession | null) { return Boolean(session && new Date(session.expiresAt).getTime() > Date.now()); }

export function StudyPlannerApp() {
  const [ready, setReady] = useState(false);
  const [deviceAuthorized, setDeviceAuthorized] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [session, setSession] = useState<MobileSession | null>(null);
  const [snapshot, setSnapshot] = useState<MobileSnapshot | null>(null);
  const [online, setOnline] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [accessBusy, setAccessBusy] = useState(false);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [activeScreen, setActiveScreen] = useState<AppScreen>("home");
  const appState = useRef(AppState.currentState || "active");

  useEffect(() => {
    let live = true;
    void Promise.all([loadSnapshot(), loadSession(), hasAuthorizedDevice()]).then(([savedSnapshot, savedSession, authorized]) => {
      if (!live) return;
      setSnapshot(savedSnapshot);
      setSession(sessionIsUsable(savedSession) ? savedSession : null);
      setDeviceAuthorized(authorized);
      setReady(true);
    }).catch(() => { if (live) setReady(true); });
    const unsubscribeNetwork = NetInfo.addEventListener((state) => setOnline(Boolean(state.isConnected && state.isInternetReachable !== false)));
    const subscription = AppState.addEventListener("change", (nextState) => {
      const returning = appState.current.match(/inactive|background/) && nextState === "active";
      appState.current = nextState;
      if (returning && deviceAuthorized) setUnlocked(false);
    });
    return () => { live = false; unsubscribeNetwork(); subscription.remove(); };
  }, [deviceAuthorized]);

  const refresh = useCallback(async () => {
    if (!session || !online) return;
    setSyncing(true); setSyncError(null);
    try {
      const next = await fetchSnapshot(session);
      setSnapshot(next);
      await saveSnapshot(next);
      // Reminders are based only on the successful live snapshot, never on
      // placeholder data or an offline edit queue.
      await scheduleStudyReminders(next).catch(() => undefined);
    } catch (error) {
      const message = messageFrom(error);
      setSyncError(message);
      if ((error as { status?: number }).status === 401) {
        await clearSession();
        setSession(null);
      }
      throw error;
    } finally { setSyncing(false); }
  }, [online, session]);

  useEffect(() => {
    if (!ready || !unlocked || !session || !online) return;
    void refresh().catch(() => undefined);
  }, [online, ready, refresh, session, unlocked]);

  const unlock = useCallback(async () => {
    setAccessBusy(true); setAccessError(null);
    try {
      const result = await verifyDeviceOwner();
      if (!result.success) throw new Error(result.message);
      setUnlocked(true);
    } catch (error) { setAccessError(messageFrom(error)); }
    finally { setAccessBusy(false); }
  }, []);

  const signIn = useCallback(async () => {
    if (!online) { setAccessError("ইন্টারনেট ছাড়া Google owner sign-in করা যায় না।"); return; }
    setAccessBusy(true); setAccessError(null);
    try {
      const nextSession = await authorizeOwnerWithGoogle();
      // Require a local credential before persisting any private access token.
      const result = await verifyDeviceOwner();
      if (!result.success) throw new Error(result.message);
      await saveSession(nextSession);
      setSession(nextSession);
      setDeviceAuthorized(true);
      setUnlocked(true);
      setActiveScreen("home");
      const next = await fetchSnapshot(nextSession);
      setSnapshot(next);
      await saveSnapshot(next);
      await scheduleStudyReminders(next).catch(() => undefined);
    } catch (error) { setAccessError(messageFrom(error)); }
    finally { setAccessBusy(false); }
  }, [online]);

  const signOut = useCallback(async () => {
    try { if (session && online) await revokeMobileSession(session); } catch { /* local wipe still protects this device */ }
    await Promise.all([clearSession(), clearSnapshot(), cancelStudyReminders().catch(() => undefined)]);
    setSession(null); setSnapshot(null); setDeviceAuthorized(false); setUnlocked(false); setSyncError(null); setAccessError(null); setActiveScreen("home");
  }, [online, session]);

  const saveRecord = useCallback(async (collection: OwnerCollection, id: string | null, data: Record<string, unknown>) => {
    if (!session) throw new Error("Owner session শেষ হয়েছে। আবার Google sign-in করুন।");
    if (!online) throw new Error("অফলাইনে পরিবর্তন সংরক্ষণ করা যায় না।");
    if (id) await updateOwnerRecord(session, collection, id, data); else await createOwnerRecord(session, collection, data);
    await refresh();
  }, [online, refresh, session]);

  const deleteRecord = useCallback(async (collection: OwnerCollection, id: string) => {
    if (!session) throw new Error("Owner session শেষ হয়েছে। আবার Google sign-in করুন।");
    if (!online) throw new Error("অফলাইনে পরিবর্তন সংরক্ষণ করা যায় না।");
    await deleteOwnerRecord(session, collection, id);
    await refresh();
  }, [online, refresh, session]);

  const saveGoals = useCallback(async (goals: StudyGoals) => {
    if (!session) throw new Error("Owner session শেষ হয়েছে। আবার Google sign-in করুন।");
    if (!online) throw new Error("অফলাইনে পরিবর্তন সংরক্ষণ করা যায় না।");
    await updateGoals(session, goals);
    await refresh();
  }, [online, refresh, session]);

  const context = useMemo(() => ({ snapshot, session, online, syncing, syncError, activeScreen, setActiveScreen, refresh, signIn, signOut, saveRecord, deleteRecord, saveGoals }), [activeScreen, deleteRecord, online, refresh, saveGoals, saveRecord, session, signIn, signOut, snapshot, syncError, syncing]);

  if (!ready) return <StartupScreen />;
  if (!deviceAuthorized) return <AuthorizationGate busy={accessBusy} error={accessError} onAuthorize={() => void signIn()} />;
  if (!unlocked) return <LockScreen busy={accessBusy} error={accessError} onUnlock={() => void unlock()} cache={snapshot} />;

  return <PlannerProvider value={context}><SafeAreaView style={styles.safe}><View style={styles.app}>{renderScreen(activeScreen)}<BottomNavigation active={activeScreen} onChange={setActiveScreen} /></View></SafeAreaView></PlannerProvider>;
}

function renderScreen(screen: AppScreen) {
  if (screen === "routine") return <RoutineScreen />;
  if (screen === "subjects") return <SubjectsScreen />;
  if (screen === "tasks") return <TasksScreen />;
  if (screen === "notes") return <NotesScreen />;
  if (screen === "progress") return <ProgressScreen />;
  if (screen === "settings") return <SettingsScreen />;
  return <HomeScreen />;
}

const styles = StyleSheet.create({ safe: { flex: 1, backgroundColor: colors.background }, app: { flex: 1, backgroundColor: colors.background } });
