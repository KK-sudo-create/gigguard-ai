import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { motion } from "framer-motion";
import { useUser } from "@/lib/user-store";
import { calculateProtectionScore } from "@/lib/protection-score";
import { ScoreRing } from "@/score-ring";
import benefits from "@/data/employer_benefits.json";
import schemes from "@/data/government_schemes.json";
import {
  ShieldCheck,
  HeartPulse,
  PiggyBank,
  Users,
  Activity,
  Wallet,
  ArrowRight,
  AlertTriangle,
  Sparkles,
  MessageCircle,
  FileText,
  UserRound,
  CheckCircle2,
  TrendingUp,
} from "lucide-react";

export const Route = createFileRoute("/app/dashboard")({ component: Dashboard });

const catIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  accident: ShieldCheck,
  health: HeartPulse,
  income: PiggyBank,
  family: Users,
  stability: Activity,
  emergency: Wallet,
};

function Dashboard() {
  const user = useUser();
  const score = useMemo(() => calculateProtectionScore(user), [user]);
  if (!user) return null;

  const platformBenefits = benefits.filter((b) => b.platform === user.platform);
  const goal = user.savingsGoal || 54000;
  const current = user.savings || 0;
  const goalPct = Math.min(100, Math.round((current / Math.max(goal, 1)) * 100));

  // Today's insight — pick the highest-priority recommendation
  const todaysInsight = score.recommendations[0];

  return (
    <div className="space-y-6">
      {/* Today's Insight — hero */}
      {todaysInsight && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-3xl gradient-primary text-primary-foreground shadow-glow p-6 md:p-8 grid md:grid-cols-[1fr_auto] gap-6 items-center relative overflow-hidden"
        >
          <div className="absolute -top-24 -right-24 size-72 rounded-full bg-white/10 blur-3xl" />
          <div className="relative">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider">
              <Sparkles className="size-3" /> Today's Insight
            </div>
            <h2 className="mt-3 font-display text-2xl md:text-3xl font-semibold max-w-xl leading-tight">
              {todaysInsight.title}
            </h2>
            <p className="mt-2 text-primary-foreground/90 max-w-xl">{todaysInsight.reason}</p>
            <div className="mt-4 flex flex-wrap gap-2">
              <Link
                to="/app/recommendations"
                className="rounded-xl bg-background text-foreground px-4 py-2 text-sm font-semibold shadow-soft inline-flex items-center gap-2"
              >
                Take action <ArrowRight className="size-4" />
              </Link>
              <span className="rounded-xl bg-white/15 text-primary-foreground px-3 py-2 text-xs font-semibold inline-flex items-center gap-1">
                <TrendingUp className="size-3.5" /> {todaysInsight.impact}
              </span>
            </div>
          </div>
          <div className="relative flex items-center justify-center">
            <div className="rounded-2xl bg-white/15 backdrop-blur p-4 flex flex-col items-center">
              <ScoreRing score={score} />
            </div>
          </div>
        </motion.div>
      )}

      {/* Qualifying + Savings goal row */}
      <div className="grid lg:grid-cols-[1fr_1fr] gap-4">
        <QualifyingCard platform={user.platform} score={score.overall} />
        <SavingsGoalCard current={current} goal={goal} monthlyIncome={user.monthlyIncome} />
      </div>

      {/* Category breakdown */}
      <section>
        <SectionTitle
          title="Protection Breakdown"
          subtitle="Category-wise score across your safety net."
        />
        <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {score.categories.map((c, i) => {
            const Icon = catIcons[c.key] ?? ShieldCheck;
            const tone =
              c.status === "strong"
                ? "text-success bg-success/10"
                : c.status === "ok"
                  ? "text-warning bg-warning/15"
                  : "text-destructive bg-destructive/10";
            return (
              <motion.div
                key={c.key}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.03 * i }}
                className="rounded-2xl bg-card border p-5 shadow-soft hover:shadow-glow transition-shadow"
              >
                <div className="flex items-center justify-between">
                  <div className={`size-10 rounded-xl grid place-items-center ${tone}`}>
                    <Icon className="size-5" />
                  </div>
                  <div className="text-xs px-2 py-1 rounded-full bg-muted capitalize font-medium">
                    {c.status}
                  </div>
                </div>
                <div className="mt-4 font-semibold">{c.label}</div>
                <div className="mt-1 text-sm text-muted-foreground">{c.reason}</div>
                <div className="mt-4 flex items-end justify-between">
                  <div className="font-display text-2xl font-semibold">
                    {c.score}
                    <span className="text-muted-foreground text-sm">/{c.max}</span>
                  </div>
                  <div className="w-24 h-2 rounded-full bg-muted overflow-hidden">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${(c.score / c.max) * 100}%`,
                        background:
                          c.status === "strong"
                            ? "var(--success)"
                            : c.status === "ok"
                              ? "var(--warning)"
                              : "var(--destructive)",
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-card border p-5 shadow-soft lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="size-4 text-warning" />
            <div className="font-semibold">Recent Alerts</div>
          </div>
          <ul className="space-y-3">
            {score.recommendations.slice(0, 3).map((r) => (
              <li key={r.priority} className="flex items-start gap-3">
                <div className="size-7 rounded-lg bg-destructive/10 text-destructive grid place-items-center text-xs font-semibold">
                  {r.priority}
                </div>
                <div className="flex-1">
                  <div className="font-medium">{r.title}</div>
                  <div className="text-sm text-muted-foreground">{r.reason}</div>
                </div>
                <div className="text-xs text-success font-semibold whitespace-nowrap">
                  {r.impact}
                </div>
              </li>
            ))}
            {score.recommendations.length === 0 && (
              <li className="text-sm text-muted-foreground">
                No urgent alerts. You're doing great.
              </li>
            )}
          </ul>
        </div>

        <div className="rounded-2xl bg-card border p-5 shadow-soft">
          <div className="font-semibold mb-3">Quick actions</div>
          <div className="space-y-2">
            <Quick to="/app/chat" icon={MessageCircle} label="Ask AI a question" />
            <Quick to="/app/claims" icon={FileText} label="Start a claim" />
            <Quick to="/app/profile" icon={UserRound} label="Update profile" />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        <PanelList
          title={`Your ${user.platform} Benefits`}
          subtitle="Auto-matched from your platform."
          items={platformBenefits.map((b) => ({ id: b.id, title: b.name, meta: b.coverage }))}
          href="/app/benefits"
        />
        <PanelList
          title="Recommended Govt Schemes"
          subtitle="Ranked by your eligibility & impact."
          items={schemes.slice(0, 3).map((s) => ({ id: s.id, title: s.name, meta: s.coverage }))}
          href="/app/schemes"
        />
      </div>
    </div>
  );
}

function QualifyingCard({ platform, score }: { platform: string; score: number }) {
  const qualifies = [
    { name: "PMSBY", tag: "₹20/yr → ₹2L cover" },
    { name: "PMJJBY", tag: "₹436/yr → ₹2L life" },
    { name: "e-Shram", tag: "Free registration" },
  ];
  return (
    <div className="rounded-2xl bg-card border p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            You qualify for
          </div>
          <div className="mt-1 font-semibold">Government schemes matched to your profile</div>
        </div>
        <div className="text-xs font-semibold px-2 py-1 rounded-full bg-primary/10 text-primary">
          {platform}
        </div>
      </div>
      <ul className="mt-4 space-y-2">
        {qualifies.map((q) => (
          <li
            key={q.name}
            className="flex items-center gap-3 rounded-xl border px-3 py-2.5 bg-background"
          >
            <CheckCircle2 className="size-5 text-success shrink-0" />
            <div className="flex-1">
              <div className="text-sm font-semibold">{q.name}</div>
              <div className="text-xs text-muted-foreground">{q.tag}</div>
            </div>
          </li>
        ))}
      </ul>
      <div className="mt-3 text-xs text-muted-foreground">
        Protection Score: <b className="text-foreground">{score}/100</b>
      </div>
    </div>
  );
}

function SavingsGoalCard({
  current,
  goal,
  monthlyIncome,
}: {
  current: number;
  goal: number;
  monthlyIncome: number;
}) {
  const pct = Math.min(100, Math.round((current / Math.max(goal, 1)) * 100));
  const monthly = Math.max(500, Math.round(monthlyIncome * 0.1));
  return (
    <div className="rounded-2xl bg-card border p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <div className="text-xs text-muted-foreground uppercase tracking-wider font-medium">
            Savings goal
          </div>
          <div className="mt-1 font-semibold">6-month emergency fund</div>
        </div>
        <PiggyBank className="size-6 text-primary" />
      </div>
      <div className="mt-4 flex items-baseline gap-2">
        <div className="font-display text-3xl font-bold">₹{current.toLocaleString("en-IN")}</div>
        <div className="text-muted-foreground text-sm">of ₹{goal.toLocaleString("en-IN")}</div>
      </div>
      <div className="mt-3 h-2.5 rounded-full bg-muted overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.7 }}
          className="h-full gradient-primary"
        />
      </div>
      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
        <span>{pct}% complete</span>
        <span>~₹{monthly.toLocaleString("en-IN")}/mo to stay on track</span>
      </div>
    </div>
  );
}

function SectionTitle({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <div>
      <h2 className="font-display text-xl font-semibold">{title}</h2>
      <p className="text-sm text-muted-foreground">{subtitle}</p>
    </div>
  );
}

function Quick({
  to,
  icon: Icon,
  label,
}: {
  to: string;
  icon: React.ComponentType<{ className?: string }>;
  label: string;
}) {
  return (
    <Link
      to={to}
      className="flex items-center gap-3 rounded-xl border px-3 py-2.5 text-sm hover:bg-muted"
    >
      <Icon className="size-4 text-primary" /> {label}
      <ArrowRight className="size-4 ml-auto text-muted-foreground" />
    </Link>
  );
}

function PanelList({
  title,
  subtitle,
  items,
  href,
}: {
  title: string;
  subtitle: string;
  items: { id: string; title: string; meta: string }[];
  href: string;
}) {
  return (
    <div className="rounded-2xl bg-card border p-5 shadow-soft">
      <div className="flex items-center justify-between">
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-xs text-muted-foreground">{subtitle}</div>
        </div>
        <Link
          to={href}
          className="text-xs text-primary hover:underline inline-flex items-center gap-1"
        >
          View all <ArrowRight className="size-3" />
        </Link>
      </div>
      <ul className="mt-4 space-y-3">
        {items.length === 0 && (
          <li className="text-sm text-muted-foreground">Nothing found for your platform yet.</li>
        )}
        {items.map((it) => (
          <li key={it.id} className="flex items-start gap-3">
            <Sparkles className="size-4 text-primary mt-0.5 shrink-0" />
            <div>
              <div className="text-sm font-medium">{it.title}</div>
              <div className="text-xs text-muted-foreground">{it.meta}</div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
