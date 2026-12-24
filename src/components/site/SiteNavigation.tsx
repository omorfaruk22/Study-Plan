"use client";

import Link from "next/link";
import { useTransition } from "react";
import { ArrowLeft, CalendarDays, CircleHelp, House, LayoutDashboard, LogIn, LogOut } from "lucide-react";
import { logoutAction } from "@/app/actions";

type SiteNavigationProps = {
  owner?: boolean;
  publicMode?: boolean;
};

export default function SiteNavigation({ owner = false, publicMode = false }: SiteNavigationProps) {
  const [pending, startTransition] = useTransition();

  function logOut() {
    startTransition(() => { void logoutAction(); });
  }

  if (publicMode) {
    return (
      <nav aria-label="Public navigation" className="journal-navigation">
        <Link href="/" className="journal-nav-link" aria-label="হোম"><House size={16} /><span>হোম</span></Link>
        <Link href="/#routine" className="journal-nav-link"><CalendarDays size={16} /><span>রুটিন</span></Link>
        <a href="#about" className="journal-nav-link"><CircleHelp size={16} /><span>পরিচিতি</span></a>
        <Link href="/login" className="journal-owner-login"><LogIn size={16} /><span>Owner Login</span></Link>
      </nav>
    );
  }

  return (
    <nav aria-label="Login navigation" className="flex items-center gap-2">
      {owner ? (
        <>
          <Link href="/manage" className="btn btn-soft gap-1.5 px-3 text-xs"><LayoutDashboard size={16} /> Workspace</Link>
          <button type="button" disabled={pending} onClick={logOut} className="btn btn-plain gap-1.5 px-3 text-xs"><LogOut size={16} /> {pending ? "Logout…" : "Logout"}</button>
        </>
      ) : (
        <Link href="/" className="btn btn-plain gap-1.5 px-3 text-xs"><ArrowLeft size={16} /> <span className="hidden min-[390px]:inline">হোমে ফিরুন</span></Link>
      )}
    </nav>
  );
}
