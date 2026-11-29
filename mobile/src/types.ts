export type StudyTrack = "academic" | "duet_department" | "duet_non_department";

export type Subject = {
  id: string;
  name: string;
  category: string;
  code?: string | null;
  color?: string | null;
};

export type RoutineItem = {
  id: string;
  day: string;
  start_time: string;
  end_time: string;
  title: string;
  subject_id?: string | null;
  subject_name?: string | null;
  category: string;
  notes?: string | null;
  sort_order: number;
};

export type StudyLog = {
  id: string;
  study_date: string;
  subject_id?: string | null;
  subject_name?: string | null;
  study_track?: StudyTrack | null;
  topic: string;
  planned_minutes: number;
  actual_minutes: number;
  status: string;
  understanding?: number | null;
  notes?: string | null;
  review_due_date?: string | null;
  last_reviewed_date?: string | null;
};

export type StudyTask = {
  id: string;
  title: string;
  subject_id?: string | null;
  subject_name?: string | null;
  task_type: string;
  due_date?: string | null;
  priority: string;
  status: string;
  notes?: string | null;
};

export type StudyGoals = {
  academic_minutes: number;
  duet_department_minutes: number;
  duet_non_department_minutes: number;
};

export type OwnerWorkspaceData = {
  routine: RoutineItem[];
  logs: StudyLog[];
  tasks: StudyTask[];
  subjects: Subject[];
};

export type MobileSnapshot = OwnerWorkspaceData & {
  goals: StudyGoals;
  syncedAt: string;
};

export type MobileSession = {
  accessToken: string;
  expiresAt: string;
  email: string;
};

export type AppScreen = "home" | "routine" | "subjects" | "tasks" | "notes" | "progress" | "settings";
