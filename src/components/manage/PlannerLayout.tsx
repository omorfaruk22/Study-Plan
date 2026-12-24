"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition, type ReactNode } from "react";
import {
  BarChart3,
  Bell,
  BookOpen,
  CalendarDays,
  ChevronRight,
  ClipboardList,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Moon,
  NotebookPen,
  RefreshCw,
  Search,
  Settings,
  Sun,
  Target,
  X,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/actions";
import { getDhakaDateKey } from "@/lib/routine-time";
import type { OwnerWorkspaceData } from "@/lib/types";
import type { WorkspaceTab } from "@/components/manage/WorkspaceTabs";

export type PlannerProfile = { name: string | null; email: string; image: string | null };

type Props = {
  activeTab: WorkspaceTab;
  profile: PlannerProfile;
  workspace: OwnerWorkspaceData;
  selectedDate: string;
  onSelectedDateChange: (value: string) => void;
  onRefresh: () => void;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  children: ReactNode;
};

type NavItem = { label: string; href: string; tab: WorkspaceTab; icon: LucideIcon };
type SearchResult = { label: string; detail: string; href: string; icon: LucideIcon };

const navigation: NavItem[] = [
  { label: "Overview", href: "/manage", tab: "dashboard", icon: LayoutDashboard },
  { label: "Calendar", href: "/manage/calendar", tab: "calendar", icon: CalendarDays },
  { label: "Routine", href: "/manage/routine", tab: "routine", icon: CalendarDays },
  { label: "Academic", href: "/manage/academic", tab: "academic", icon: BookOpen },
  { label: "DUET", href: "/manage/duet", tab: "duet", icon: GraduationCap },
  { label: "Tasks", href: "/manage/tasks", tab: "tasks", icon: ClipboardList },
  { label: "Notes", href: "/manage/notes", tab: "notes", icon: NotebookPen },
  { label: "Progress", href: "/manage/progress", tab: "progress", icon: Target },
  { label: "Analytics", href: "/manage/analytics", tab: "analytics", icon: BarChart3 },
  { label: "Settings", href: "/manage/settings", tab: "settings", icon: Settings },
];

function isTaskDone(status: string) { return status === "সম্পন্ন" || status === "জমা হয়েছে"; }
function dateDifference(from: string, to: string) { return Math.round((new Date(`${to}T12:00:00Z`).getTime() - new Date(`${from}T12:00:00Z`).getTime()) / 86_400_000); }
function displayDate(value: string) { return value ? new Intl.DateTimeFormat("bn-BD", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(`${value}T12:00:00Z`)) : "তারিখ বেছে নিন"; }
function profileInitials(value: string) { return value.split(/[\s@._-]+/).filter(Boolean).slice(0, 2).map((part) => part[0]?.toUpperCase()).join("") || "SP"; }

function WorkspaceSearch({ workspace }: { workspace: OwnerWorkspaceData }) {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const normalized = query.trim().toLocaleLowerCase();
  useEffect(() => { const close = (event: KeyboardEvent) => { if (event.key === "Escape") { setOpen(false); setQuery(""); } }; window.addEventListener("keydown", close); return () => window.removeEventListener("keydown", close); }, []);
  const results = useMemo(() => {
    if (!normalized) return [] as SearchResult[];
    const matches = (value?: string | null) => value?.toLocaleLowerCase().includes(normalized);
    const list: SearchResult[] = [];
    workspace.subjects.forEach((item) => { if (matches(item.name) || matches(item.code)) list.push({ label: item.name, detail: item.category, href: "/manage/academic", icon: BookOpen }); });
    workspace.tasks.forEach((item) => { const note = matches(item.notes); if (matches(item.title) || matches(item.subject_name) || note) list.push({ label: item.title, detail: note ? "task note" : item.task_type, href: note ? "/manage/notes" : "/manage/tasks", icon: ClipboardList }); });
    workspace.routine.forEach((item) => { const note = matches(item.notes); if (matches(item.title) || matches(item.subject_name) || note) list.push({ label: item.title, detail: note ? "routine note" : `${item.day} · ${item.start_time}`, href: note ? "/manage/notes" : "/manage/routine", icon: CalendarDays }); });
    workspace.logs.forEach((item) => { const note = matches(item.notes); if (matches(item.topic) || matches(item.subject_name) || note) list.push({ label: item.topic, detail: note ? "study note" : `${item.study_date} · study log`, href: note ? "/manage/notes" : "/manage/academic", icon: NotebookPen }); });
    return list.slice(0, 7);
  }, [normalized, workspace]);

  return <div className="atlas-search"><Search size={19} aria-hidden="true" /><input value={query} onFocus={() => setOpen(true)} onChange={(event) => { setQuery(event.target.value); setOpen(true); }} placeholder="রুটিন, বিষয় বা নোট খুঁজুন…" aria-label="Study data search" />{query && <button type="button" aria-label="খোঁজা মুছুন" onClick={() => { setQuery(""); setOpen(false); }}><X size={15} /></button>}{open && normalized && <div className="atlas-search-menu" role="listbox">{results.length ? results.map(({ label, detail, href, icon: Icon }, index) => <Link key={`${label}-${index}`} href={href} role="option" onClick={() => setOpen(false)} className="atlas-search-result"><span><Icon size={15} /></span><span><strong>{label}</strong><small>{detail}</small></span><ChevronRight size={15} /></Link>) : <p className="atlas-search-empty">এই শব্দে কোনো live data পাওয়া যায়নি।</p>}</div>}</div>;
}

function Notifications({ workspace }: { workspace: OwnerWorkspaceData }) {
  const [open, setOpen] = useState(false);
  const today = getDhakaDateKey();
  const items = useMemo(() => {
    const list: { title: string; detail: string; type: "review" | "task" }[] = [];
    workspace.logs.forEach((log) => { if (log.review_due_date && dateDifference(today, log.review_due_date) >= 0) list.push({ title: log.topic, detail: "আবার পড়ার সময় হয়েছে", type: "review" }); });
    workspace.tasks.forEach((task) => { if (!isTaskDone(task.status) && task.due_date) { const days = dateDifference(today, task.due_date); if (days <= 1) list.push({ title: task.title, detail: days < 0 ? `${Math.abs(days)} দিন overdue` : days === 0 ? "আজ deadline" : "আগামীকাল deadline", type: "task" }); } });
    return list.slice(0, 6);
  }, [today, workspace]);
  return <div className="atlas-notifications"><button type="button" className="atlas-icon-button" aria-label="Notifications" aria-expanded={open} onClick={() => setOpen((value) => !value)}><Bell size={19} />{items.length > 0 && <span>{items.length > 9 ? "9+" : items.length}</span>}</button>{open && <section className="atlas-notification-menu" aria-label="Study reminders"><header><strong>মনে রাখুন</strong><button type="button" aria-label="Notifications বন্ধ করুন" onClick={() => setOpen(false)}><X size={15} /></button></header>{items.length ? items.map((item, index) => <article key={`${item.title}-${index}`} className={`atlas-notification ${item.type}`}><span>{item.type === "review" ? <NotebookPen size={15} /> : <CalendarDays size={15} />}</span><div><strong>{item.title}</strong><small>{item.detail}</small></div></article>) : <p className="atlas-notification-empty">এখন কোনো reminder নেই।</p>}</section>}</div>;
}

export default function PlannerLayout({ activeTab, profile, workspace, selectedDate, onSelectedDateChange, onRefresh, darkMode, onToggleDarkMode, children }: Props) {
  const [loggingOut, startLogout] = useTransition();
  const displayName = profile.name?.trim() || "Omor Faruk";
  return <div className={`atlas-shell${darkMode ? " atlas-dark" : ""}`}>
    <header className="atlas-header">
      <div className="atlas-identity"><span className="atlas-identity-mark">{profile.image ? <img src={profile.image} alt="" className="h-full w-full rounded-[inherit] object-cover" referrerPolicy="no-referrer" /> : profileInitials(displayName)}</span><div className="atlas-identity-copy"><strong>{displayName}</strong><span>Personal study workspace</span></div></div>
      <WorkspaceSearch workspace={workspace} />
      <div className="atlas-actions"><button type="button" className="atlas-refresh" aria-label="Live data refresh করুন" title="Refresh" onClick={onRefresh}><RefreshCw size={17} /></button><Notifications workspace={workspace} /><label className="atlas-date-picker" title="Study plan date"><CalendarDays size={16} /><span>{displayDate(selectedDate)}</span><input type="date" value={selectedDate} onChange={(event) => onSelectedDateChange(event.target.value)} aria-label="Study plan date" /></label><button type="button" className="atlas-theme-toggle" aria-pressed={darkMode} onClick={onToggleDarkMode}>{darkMode ? <Sun size={16} /> : <Moon size={16} />}<span>{darkMode ? "Light" : "Dark"}</span></button><button type="button" className="atlas-logout" disabled={loggingOut} onClick={() => startLogout(() => { void logoutAction(); })}>{<LogOut size={16} />}<span>{loggingOut ? "…" : "Logout"}</span></button></div>
    </header>
    <nav className="atlas-nav" aria-label="Study planner navigation">{navigation.map(({ label, href, tab, icon: Icon }) => <Link key={tab} href={href} aria-current={activeTab === tab ? "page" : undefined} className={`atlas-nav-link${activeTab === tab ? " is-active" : ""}`}><Icon size={15} /><span>{label}</span></Link>)}</nav>
    <main className="atlas-main">{children}</main>
  </div>;
}
