import { createContext, useContext } from "react";
import type { Dispatch, SetStateAction } from "react";
import type { AppScreen, MobileSession, MobileSnapshot, StudyGoals } from "./types";

export type OwnerCollection = "weekly_routine" | "study_logs" | "study_tasks" | "subjects";

export type PlannerContextValue = {
  snapshot: MobileSnapshot | null;
  session: MobileSession | null;
  online: boolean;
  syncing: boolean;
  syncError: string | null;
  activeScreen: AppScreen;
  setActiveScreen: Dispatch<SetStateAction<AppScreen>>;
  refresh: () => Promise<void>;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
  saveRecord: (collection: OwnerCollection, id: string | null, data: Record<string, unknown>) => Promise<void>;
  deleteRecord: (collection: OwnerCollection, id: string) => Promise<void>;
  saveGoals: (goals: StudyGoals) => Promise<void>;
};

const PlannerContext = createContext<PlannerContextValue | null>(null);

export function PlannerProvider({ value, children }: { value: PlannerContextValue; children: React.ReactNode }) {
  return <PlannerContext.Provider value={value}>{children}</PlannerContext.Provider>;
}

export function usePlanner() {
  const context = useContext(PlannerContext);
  if (!context) throw new Error("usePlanner must be used inside PlannerProvider");
  return context;
}
