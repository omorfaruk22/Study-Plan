"use client";

import { useActionState } from "react";
import { LogIn } from "lucide-react";
import { adminLoginAction, type AdminLoginState } from "@/app/login/actions";

const initialState: AdminLoginState = { error: "" };

export default function AdminLoginForm({ enabled }: { enabled: boolean }) {
  const [state, formAction, pending] = useActionState(adminLoginAction, initialState);

  if (!enabled) {
    return <p className="atlas-login-disabled">Password login এখন বন্ধ আছে। Google owner account দিয়ে নিরাপদে sign-in করুন।</p>;
  }

  return (
    <form action={formAction} className="mt-6 grid gap-4">
      <label className="block">
        <span className="label">Owner email</span>
        <input className="field" type="email" name="email" autoComplete="username" placeholder="you@example.com" required />
      </label>
      <label className="block">
        <span className="label">Password</span>
        <input className="field" type="password" name="password" autoComplete="current-password" placeholder="আপনার password" required />
      </label>
      {state.error && <p role="alert" className="text-sm font-semibold text-red-600">{state.error}</p>}
      <button className="btn btn-primary mt-1 w-full" disabled={pending}>
        <LogIn size={18} aria-hidden="true" /> {pending ? "লগইন হচ্ছে…" : "Workspace-এ প্রবেশ করুন"}
      </button>
    </form>
  );
}
