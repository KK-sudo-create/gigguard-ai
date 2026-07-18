import { createFileRoute } from "@tanstack/react-router";
import { useMemo } from "react";
import { useUser } from "@/lib/user-store";
import { calculateProtectionScore } from "@/lib/protection-score";
import { AlertTriangle, ArrowRight, TrendingUp } from "lucide-react";

export const Route = createFileRoute("/app/recommendations")({ component: RecoPage });

function RecoPage() {
  const user = useUser();
  const score = useMemo(() => calculateProtectionScore(user), [user]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Recommendations</h1>
        <p className="text-muted-foreground">
          Ranked by which gap costs you the most, and how much score you'll recover.
        </p>
      </div>
      {score.recommendations.length === 0 && (
        <div className="rounded-2xl bg-card border shadow-soft p-8 text-center">
          <div className="font-semibold">You have no urgent gaps.</div>
          <p className="text-sm text-muted-foreground">
            Keep your cover updated as your income grows.
          </p>
        </div>
      )}
      <div className="grid md:grid-cols-2 gap-4">
        {score.recommendations.map((r) => (
          <div key={r.priority} className="rounded-2xl bg-card border shadow-soft p-6">
            <div className="flex items-center justify-between">
              <div className="inline-flex items-center gap-2 rounded-full bg-destructive/10 text-destructive px-3 py-1 text-xs font-medium">
                Priority {r.priority}
              </div>
              <div className="inline-flex items-center gap-1 text-xs text-success font-medium">
                <TrendingUp className="size-3.5" /> {r.impact}
              </div>
            </div>
            <div className="mt-3 font-display text-xl font-semibold">{r.title}</div>
            <p className="mt-2 text-sm text-muted-foreground">{r.reason}</p>
            <div className="mt-4 rounded-xl bg-accent/60 p-3 text-sm text-accent-foreground flex gap-2">
              <AlertTriangle className="size-4 shrink-0 mt-0.5" /> <span>{r.risk}</span>
            </div>
            <div className="mt-4">
              <div className="text-xs uppercase text-muted-foreground tracking-wider">
                Suggested action
              </div>
              <p className="mt-1 text-sm">{r.action}</p>
            </div>
            <button className="mt-5 inline-flex items-center gap-2 text-sm rounded-xl gradient-primary text-primary-foreground px-4 py-2 shadow-glow">
              Take action <ArrowRight className="size-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
