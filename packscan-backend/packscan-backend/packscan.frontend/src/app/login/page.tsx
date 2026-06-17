import { signIn } from "@/lib/auth";
import { Github, Chrome } from "lucide-react";

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-[#0f1117] flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-[#1a1d27] border border-white/10 mb-4">
            <span className="text-[#7ee8a2] text-xl">⬡</span>
          </div>
          <h1 className="text-white text-2xl font-semibold tracking-tight">PackScan AI</h1>
          <p className="text-slate-400 text-sm mt-1">Sign in to start extracting product data</p>
        </div>

        {/* Auth card */}
        <div className="bg-[#1a1d27] border border-white/10 rounded-2xl p-6 space-y-3">
          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/scan" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white text-slate-900 text-sm font-medium hover:bg-slate-100 transition-colors"
            >
              <Chrome className="w-4 h-4" />
              Continue with Google
            </button>
          </form>

          <form
            action={async () => {
              "use server";
              await signIn("github", { redirectTo: "/scan" });
            }}
          >
            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-white/5 text-white text-sm font-medium border border-white/10 hover:bg-white/10 transition-colors"
            >
              <Github className="w-4 h-4" />
              Continue with GitHub
            </button>
          </form>
        </div>

        <p className="text-center text-slate-500 text-xs mt-6">
          By signing in you agree to our{" "}
          <a href="/terms" className="text-slate-400 underline underline-offset-2">Terms</a>
          {" "}and{" "}
          <a href="/privacy" className="text-slate-400 underline underline-offset-2">Privacy Policy</a>
        </p>
      </div>
    </div>
  );
}
