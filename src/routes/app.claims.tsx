import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import claims from "@/data/claims.json";
import faq from "@/data/faq.json";
import { FileText, CheckCircle2, Clock, Lightbulb } from "lucide-react";

export const Route = createFileRoute("/app/claims")({ component: ClaimsPage });

function ClaimsPage() {
  const [activeId, setActive] = useState(claims[0].id);
  const active = claims.find((c) => c.id === activeId)!;
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const progress = Math.round(
    (active.documents.filter((d) => checked[`${active.id}:${d}`]).length /
      active.documents.length) *
      100,
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Claim Support</h1>
        <p className="text-muted-foreground">
          Documents, steps and timelines for common claim scenarios.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {claims.map((c) => (
          <button
            key={c.id}
            onClick={() => setActive(c.id)}
            className={`px-3 py-1.5 rounded-full text-sm border ${activeId === c.id ? "gradient-primary text-primary-foreground border-transparent" : "bg-card hover:bg-muted"}`}
          >
            {c.title}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-4">
        <div className="rounded-2xl bg-card border shadow-soft p-6">
          <div className="flex items-center gap-2 text-primary">
            <FileText className="size-4" />
            <div className="text-xs uppercase tracking-wider font-medium">Trigger</div>
          </div>
          <p className="mt-1 text-sm">{active.trigger}</p>

          <div className="mt-6">
            <div className="flex items-center justify-between">
              <div className="font-semibold">Documents checklist</div>
              <div className="text-xs text-muted-foreground">{progress}% ready</div>
            </div>
            <div className="mt-2 h-2 rounded-full bg-muted overflow-hidden">
              <div
                className="h-full gradient-primary rounded-full transition-all"
                style={{ width: `${progress}%` }}
              />
            </div>
            <ul className="mt-4 space-y-2">
              {active.documents.map((d) => {
                const k = `${active.id}:${d}`;
                return (
                  <li key={d}>
                    <label className="flex items-center gap-3 rounded-xl border px-3 py-2 hover:bg-muted/60 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={!!checked[k]}
                        onChange={(e) => setChecked((s) => ({ ...s, [k]: e.target.checked }))}
                      />
                      <span className="text-sm">{d}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="mt-6">
            <div className="font-semibold">Steps</div>
            <ol className="mt-3 space-y-3">
              {active.steps.map((s, i) => (
                <li key={i} className="flex gap-3">
                  <div className="size-7 rounded-lg bg-primary/10 text-primary grid place-items-center text-xs font-semibold shrink-0">
                    {i + 1}
                  </div>
                  <p className="text-sm text-foreground/90">{s}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl bg-card border shadow-soft p-6">
            <div className="flex items-center gap-2 text-primary">
              <Clock className="size-4" />
              <div className="text-xs uppercase tracking-wider font-medium">Expected timeline</div>
            </div>
            <p className="mt-2 text-sm">{active.timeline}</p>
          </div>
          <div className="rounded-2xl bg-card border shadow-soft p-6">
            <div className="flex items-center gap-2 text-primary">
              <Lightbulb className="size-4" />
              <div className="text-xs uppercase tracking-wider font-medium">Pro tips</div>
            </div>
            <ul className="mt-3 space-y-2">
              {active.tips.map((t) => (
                <li key={t} className="flex items-start gap-2 text-sm">
                  <CheckCircle2 className="size-4 text-success mt-0.5 shrink-0" /> {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="rounded-2xl bg-card border shadow-soft p-6">
        <div className="font-semibold mb-3">Frequently asked</div>
        <div className="divide-y">
          {faq.map((f) => (
            <details key={f.q} className="py-3 group">
              <summary className="cursor-pointer text-sm font-medium marker:hidden list-none flex justify-between">
                {f.q}
                <span className="text-muted-foreground group-open:rotate-45 transition-transform">
                  ＋
                </span>
              </summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </div>
  );
}
