import { signIn } from "@/auth";
import { BookOpen, Chrome, ShieldCheck } from "lucide-react";
import AdminLoginForm from "@/components/auth/AdminLoginForm";

export default function LoginPanel() {
  const adminLoginEnabled = Boolean(process.env.OWNER_PASSWORD);

  return (
    <main className="atlas-login-stage">
      <section className="atlas-login-layout" aria-labelledby="owner-login-title">
        <aside className="atlas-login-story">
          <div>
            <span className="atlas-login-story-mark"><BookOpen size={26} /></span>
            <h1>তোমার পড়ার<br />নিজস্ব জায়গা।</h1>
            <p>রুটিন, লক্ষ্য, study log ও deadline—সব বাস্তব data এক জায়গায়, শুধু তোমার জন্য।</p>
          </div>
          <small><ShieldCheck size={13} /> অনুমোদিত owner ছাড়া এই workspace-এর data দেখা বা পরিবর্তন করা যায় না।</small>
        </aside>

        <div className="atlas-login-card">
          <span>Private workspace</span>
          <h2 id="owner-login-title">Owner Login</h2>
          <p>তোমার পছন্দের নিরাপদ sign-in পদ্ধতি বেছে নাও।</p>

          <AdminLoginForm enabled={adminLoginEnabled} />

          <div className="atlas-login-divider"><span>অথবা</span></div>
          <form action={async () => {
            "use server";
            await signIn("google", { redirectTo: "/manage" });
          }}>
            <button aria-label="Google দিয়ে সাইন ইন করুন" className="atlas-google-button inline-flex items-center justify-center gap-2" type="submit">
              <Chrome size={18} aria-hidden="true" /> Google দিয়ে সাইন ইন করুন
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
