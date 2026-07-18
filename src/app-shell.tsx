import { Link, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  LayoutDashboard,
  ShieldCheck,
  Landmark,
  Sparkles,
  FileText,
  MessageCircle,
  UserRound,
  LogOut,
  BellRing,
  Menu,
  X,
  Wallet,
  MessageSquare,
  ClipboardList,
  Wand2,
} from "lucide-react";
import { auth, onAuthChange, signOut as firebaseSignOut } from "@/lib/firebase";
import { useUser, loadProfile, setUser, getUser } from "@/lib/user-store";
import { cn } from "@/lib/utils";
import { Logo, LogoMark } from "@/logo";
import { LanguageSwitcher } from "@/language-switcher";
import { useT } from "@/lib/i18n";

const nav = [
  { to: "/app/dashboard", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { to: "/app/analyzer", labelKey: "nav.analyzer", icon: Wand2 },
  { to: "/app/policies", labelKey: "nav.policies", icon: ShieldCheck },
  { to: "/app/benefits", labelKey: "nav.benefits", icon: ShieldCheck },
  { to: "/app/schemes", labelKey: "nav.schemes", icon: Landmark },
  { to: "/app/recommendations", labelKey: "nav.coach", icon: Sparkles },
  { to: "/app/documents", labelKey: "nav.documents", icon: ClipboardList },
  { to: "/app/claims", labelKey: "nav.claims", icon: FileText },
  { to: "/app/wallet", labelKey: "nav.wallet", icon: Wallet },
  { to: "/app/chat", labelKey: "nav.chat", icon: MessageCircle },
  { to: "/app/whatsapp", labelKey: "nav.whatsapp", icon: MessageSquare },
  { to: "/app/profile", labelKey: "nav.profile", icon: UserRound },
] as const;

export function AppShell() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const navigate = useNavigate();
  const user = useUser();
  const t = useT();
  // If profile is already cached and onboarded, skip the loading state
  const [checked, setChecked] = useState(() => {
    const cached = getUser();
    return !!(cached && cached.onboarded);
  });
  const [mobileOpen, setMobileOpen] = useState(false);

  // Auth + onboarding guard
  useEffect(() => {
    let ok = true;

    const unsubscribe = onAuthChange(async (firebaseUser) => {
      if (!ok) return;
      if (!firebaseUser) {
        navigate({ to: "/auth" });
        return;
      }
      const profile = await loadProfile();
      if (!ok) return;
      if (!profile) {
        navigate({ to: "/onboarding" });
        return;
      }
      if (!profile.onboarded) {
        navigate({ to: "/onboarding" });
        return;
      }
      setChecked(true);
    });

    return () => {
      ok = false;
      unsubscribe();
    };
  }, [navigate]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  if (!checked || !user) {
    return (
      <div className="min-h-screen grid place-items-center gradient-canvas" suppressHydrationWarning>
        <div className="flex flex-col items-center gap-3">
          <LogoMark size={48} />
          <div className="text-sm text-muted-foreground">Loading your protection…</div>
        </div>
      </div>
    );
  }

  async function signOut() {
    await setUser(null);
    await firebaseSignOut();
    navigate({ to: "/" });
  }

  return (
    <div className="min-h-screen flex bg-background">
      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:sticky top-0 z-40 h-screen w-72 shrink-0 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border transition-transform md:translate-x-0",
          mobileOpen ? "translate-x-0 flex" : "-translate-x-full hidden md:flex",
        )}
      >
        <div className="px-6 pt-6 pb-6 flex items-center justify-between">
          <Link to="/">
            <Logo />
          </Link>
          <button onClick={() => setMobileOpen(false)} className="md:hidden">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 px-3 space-y-1 overflow-y-auto">
          {nav.map((n) => {
            const active = pathname === n.to;
            const Icon = n.icon;
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                  active
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <Icon className="size-4" /> {t(n.labelKey)}
              </Link>
            );
          })}
        </nav>
        <div className="p-4 border-t border-sidebar-border space-y-2">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="size-9 rounded-full gradient-primary grid place-items-center text-primary-foreground font-semibold text-sm">
              {(user.name || user.email).slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0">
              <div className="text-sm font-semibold truncate">
                {user.name || user.email.split("@")[0]}
              </div>
              <div className="text-xs text-muted-foreground truncate">{user.platform} Partner</div>
            </div>
          </div>
          <button
            onClick={signOut}
            className="w-full flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-sidebar-foreground/75 hover:bg-sidebar-accent"
          >
            <LogOut className="size-4" /> Sign out
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/30 md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-16 border-b bg-card/70 backdrop-blur flex items-center justify-between px-4 md:px-8 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="md:hidden -ml-1 p-2">
              <Menu className="size-5" />
            </button>
            <div>
              <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
                Welcome back
              </div>
              <div className="font-display text-base font-semibold">
                Hi {(user.name || user.email.split("@")[0]).split(" ")[0]}{" "}
                <span className="opacity-70">👋</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <LanguageSwitcher />
            <Link
              to="/app/chat"
              className="hidden sm:inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-2 text-xs font-medium shadow-soft hover:bg-muted"
            >
              <Sparkles className="size-3.5 text-primary" /> {t("common.askAi")}
            </Link>
            <button
              className="relative rounded-full size-10 grid place-items-center bg-muted text-foreground hover:bg-secondary"
              aria-label="Notifications"
            >
              <BellRing className="size-4" />
              <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-destructive" />
            </button>
          </div>
        </header>
        <main className="flex-1 p-4 md:p-8 overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
