import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loadProfile } from "@/lib/user-store";
import { Logo } from "@/logo";

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  head: () => ({ meta: [{ title: "Sign in — GigGuard AI" }] }),
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // If already signed in, bounce to app.
  useEffect(() => {
    let ok = true;

    async function finishPendingOAuth() {
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");

      if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) {
          setError(error.message);
          return;
        }

        window.history.replaceState({}, document.title, window.location.pathname);
      }

      const { data } = await supabase.auth.getUser();
      if (ok && data.user) navigate({ to: "/app/dashboard" });
    }

    finishPendingOAuth();

    return () => {
      ok = false;
    };
  }, [navigate]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      if (mode === "signup") {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin + "/app/dashboard",
            data: { full_name: name },
          },
        });
        if (error) throw error;
        navigate({ to: "/onboarding" });
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        navigate({ to: "/app/dashboard" });
      }
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  }

  async function google() {
    setError(null);
    setBusy(true);

    const isLocalhost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    const redirectTo = isLocalhost
      ? `http://localhost:${window.location.port || "8080"}/auth`
      : window.location.origin + "/auth";

    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo,
      },
    });

    if (error) {
      setError(error.message ?? "Google sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen gradient-canvas grid lg:grid-cols-2">
      {/* Left panel */}
      <div className="hidden lg:flex flex-col justify-between p-12 bg-primary text-primary-foreground relative overflow-hidden">
        <div className="absolute -top-24 -right-24 size-96 rounded-full bg-primary-glow/40 blur-3xl" />
        <div className="absolute bottom-0 left-0 size-80 rounded-full bg-white/10 blur-3xl" />
        <Link to="/" className="relative flex items-center gap-2.5 text-white">
          <Logo showWordmark={false} size={40} />
          <div className="leading-none">
            <div className="font-display text-xl font-bold">GigGuard</div>
            <div className="text-[10px] font-medium uppercase tracking-[0.14em] text-white/70">
              AI Protection
            </div>
          </div>
        </Link>
        <div className="relative">
          <h2 className="font-display text-5xl font-semibold leading-[1.05]">
            Every gig
            <br />
            worker deserves
            <br />a safety net.
          </h2>
          <p className="mt-6 text-white/80 max-w-md text-lg">
            Join thousands of Swiggy, Zomato, Rapido and Uber partners closing their protection gaps
            with GigGuard AI.
          </p>
          <div className="mt-10 flex gap-8">
            {[
              ["8M+", "Gig workers"],
              ["₹20", "PMSBY / yr"],
              ["6", "Languages"],
            ].map(([n, l]) => (
              <div key={l}>
                <div className="font-display text-3xl font-semibold">{n}</div>
                <div className="text-white/70 text-xs uppercase tracking-wider">{l}</div>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-xs text-white/60">
          © {new Date().getFullYear()} GigGuard AI
        </div>
      </div>

      {/* Right panel */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden mb-8 inline-block">
            <Logo />
          </Link>
          <h1 className="font-display text-4xl font-semibold">
            {mode === "signin" ? "Welcome back" : "Create your account"}
          </h1>
          <p className="mt-2 text-muted-foreground">
            {mode === "signin"
              ? "Sign in to see your Protection Score."
              : "Takes 60 seconds. No documents needed."}
          </p>

          <button
            type="button"
            onClick={google}
            disabled={busy}
            className="mt-8 w-full rounded-xl border bg-card px-4 py-3 font-medium shadow-soft hover:bg-muted flex items-center justify-center gap-3 disabled:opacity-60"
          >
            <GoogleIcon /> Continue with Google
          </button>

          <div className="my-6 flex items-center gap-3 text-xs uppercase tracking-wider text-muted-foreground">
            <div className="flex-1 h-px bg-border" /> or use email{" "}
            <div className="flex-1 h-px bg-border" />
          </div>

          <form onSubmit={submit} className="space-y-3">
            {mode === "signup" && (
              <Field label="Full name" value={name} onChange={setName} placeholder="Crystal S." />
            )}
            <Field
              icon={Mail}
              type="email"
              label="Email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
            />
            <Field
              icon={Lock}
              type="password"
              label="Password"
              value={password}
              onChange={setPassword}
              placeholder="At least 8 characters"
            />
            {error && <div className="text-sm text-destructive">{error}</div>}
            <button
              disabled={busy}
              className="w-full rounded-xl gradient-primary text-primary-foreground py-3 font-medium shadow-glow hover:opacity-95 disabled:opacity-60 inline-flex items-center justify-center gap-2"
            >
              {mode === "signin" ? "Sign in" : "Create account"} <ArrowRight className="size-4" />
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "signin" ? (
              <>
                New here?{" "}
                <button
                  className="text-primary font-medium hover:underline"
                  onClick={() => setMode("signup")}
                >
                  Create an account
                </button>
              </>
            ) : (
              <>
                Already have an account?{" "}
                <button
                  className="text-primary font-medium hover:underline"
                  onClick={() => setMode("signin")}
                >
                  Sign in
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({
  icon: Icon,
  label,
  type = "text",
  value,
  onChange,
  placeholder,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  type?: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1.5 relative">
        {Icon && (
          <Icon className="size-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
        )}
        <input
          type={type}
          value={value}
          required
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className={`w-full rounded-xl border bg-card px-3 py-3 text-sm outline-none focus:ring-2 focus:ring-ring ${Icon ? "pl-10" : ""}`}
        />
      </div>
    </label>
  );
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path
        fill="#EA4335"
        d="M24 9.5c3.5 0 6.6 1.2 9 3.6l6.7-6.7C35.6 2.5 30.2 0 24 0 14.6 0 6.4 5.4 2.6 13.3l7.9 6.1C12.3 13.7 17.6 9.5 24 9.5z"
      />
      <path
        fill="#4285F4"
        d="M46.5 24.5c0-1.7-.2-3.3-.5-4.9H24v9.3h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.5-4.2 7-10.3 7-17.5z"
      />
      <path
        fill="#FBBC05"
        d="M10.5 28.6c-.5-1.4-.8-2.9-.8-4.6s.3-3.2.8-4.6l-7.9-6.1C.9 16.8 0 20.3 0 24s.9 7.2 2.6 10.7l7.9-6.1z"
      />
      <path
        fill="#34A853"
        d="M24 48c6.5 0 11.9-2.2 15.8-5.9l-7.6-5.9c-2.1 1.4-4.9 2.3-8.2 2.3-6.4 0-11.7-4.2-13.5-9.9l-7.9 6.1C6.4 42.6 14.6 48 24 48z"
      />
    </svg>
  );
}
