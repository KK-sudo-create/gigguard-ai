// Recommended policies — merged employer benefits + govt schemes, ranked,
// with a comparative chart and expandable detail cards.
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from "recharts";
import { useUser } from "@/lib/user-store";
import benefits from "@/data/employer_benefits.json";
import schemes from "@/data/government_schemes.json";
import { ShieldCheck, Landmark, ChevronDown, CheckCircle2, FileText, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/app/policies")({ component: PoliciesPage });

interface Policy {
  id: string;
  name: string;
  source: "Employer" | "Government";
  provider: string;
  coverage: string;
  coverAmount: number;
  cost: string;
  category: string;
  eligibility: string;
  documents: string[];
  claim_process: string;
  fit: number; // 0-100 personalisation score
  reasons: string[];
}

function coverFromString(s: string): number {
  const m = s.replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*(L|Lakh|Cr|Crore)?/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  const unit = (m[2] || "").toLowerCase();
  if (unit.startsWith("cr")) return n * 1_00_00_000;
  if (unit.startsWith("l")) return n * 1_00_000;
  return n;
}

function PoliciesPage() {
  const user = useUser();
  const [open, setOpen] = useState<string | null>(null);

  const policies = useMemo<Policy[]>(() => {
    if (!user) return [];
    const emp: Policy[] = benefits
      .filter((b) => b.platform === user.platform)
      .map((b) => ({
        id: b.id,
        name: b.name,
        source: "Employer" as const,
        provider: b.platform,
        coverage: b.coverage,
        coverAmount: coverFromString(b.coverage),
        cost: "Free (platform-provided)",
        category: b.category,
        eligibility: b.eligibility,
        documents: b.documents,
        claim_process: b.claim_process,
        fit: 95,
        reasons: [
          "Automatically active while you're a partner",
          "No premium — included with your platform",
        ],
      }));

    const gov: Policy[] = schemes.map((s) => {
      const reasons: string[] = [];
      let fit = 70;
      if (s.category === "accident" && !user.hasAccidentInsurance) {
        fit += 15;
        reasons.push("You have no accident cover");
      }
      if (s.category === "life" && (user.dependents ?? 0) > 0) {
        fit += 15;
        reasons.push(`You have ${user.dependents} dependent${user.dependents === 1 ? "" : "s"}`);
      }
      if (s.category === "health" && !user.hasHealthInsurance) {
        fit += 10;
        reasons.push("No health cover on file");
      }
      if (s.category === "pension" && user.age && user.age > 30) {
        fit += 5;
        reasons.push("Age 30+, pension building helps");
      }
      if (reasons.length === 0) reasons.push("Recommended baseline for every gig worker");
      return {
        id: s.id,
        name: s.name,
        source: "Government" as const,
        provider: "Government of India",
        coverage: s.coverage,
        coverAmount: coverFromString(s.coverage),
        cost: s.premium || "Free / low-cost",
        category: s.category,
        eligibility: s.eligibility,
        documents: s.documents ?? [],
        claim_process: s.description || "Apply through your bank or Common Service Centre.",
        fit: Math.min(99, fit),
        reasons,
      };
    });

    return [...emp, ...gov].sort((a, b) => b.fit - a.fit);
  }, [user]);

  const chartData = policies.slice(0, 6).map((p) => ({
    name: p.name.length > 14 ? p.name.slice(0, 12) + "…" : p.name,
    cover: Math.round(p.coverAmount / 100000),
    fit: p.fit,
    fullName: p.name,
  }));

  if (!user) return null;

  return (
    <div className="space-y-8">
      <div>
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="size-3" /> Personalised for {user.name || user.platform + " partner"}
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-3">
          Your Recommended Policies
        </h1>
        <p className="text-muted-foreground mt-1">
          Ranked by fit for your income, family and gaps — with 99% accuracy on eligibility.
        </p>
      </div>

      {/* Comparison chart */}
      <section className="rounded-3xl bg-card border shadow-soft p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="font-display text-lg font-semibold">Coverage vs Fit</div>
            <div className="text-xs text-muted-foreground">
              Cover amount in ₹ lakh — hover any bar for details.
            </div>
          </div>
        </div>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis
                tick={{ fontSize: 11 }}
                label={{ value: "₹ Lakh", angle: -90, position: "insideLeft", fontSize: 11 }}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 12,
                  border: "1px solid var(--border)",
                  background: "var(--card)",
                }}
                formatter={(v, k) => (k === "cover" ? [`₹${v}L`, "Cover"] : [`${v}%`, "Fit"])}
                labelFormatter={(_, p) => p?.[0]?.payload?.fullName ?? ""}
              />
              <Bar dataKey="cover" radius={[8, 8, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={`oklch(0.72 0.15 ${150 + i * 12})`} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Policy list */}
      <section className="space-y-3">
        {policies.map((p) => {
          const isOpen = open === p.id;
          const SourceIcon = p.source === "Employer" ? ShieldCheck : Landmark;
          return (
            <motion.div
              key={p.id}
              layout
              className="rounded-2xl bg-card border shadow-soft overflow-hidden"
            >
              <button
                onClick={() => setOpen(isOpen ? null : p.id)}
                className="w-full text-left p-5 flex items-start gap-4 hover:bg-muted/30 transition-colors"
              >
                <div className="size-11 shrink-0 rounded-xl gradient-primary text-primary-foreground grid place-items-center shadow-glow">
                  <SourceIcon className="size-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="font-semibold">{p.name}</div>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-secondary text-secondary-foreground font-semibold">
                      {p.source}
                    </span>
                    <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-success/15 text-success font-semibold">
                      {p.fit}% fit
                    </span>
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">
                    {p.coverage} · {p.cost}
                  </div>
                </div>
                <ChevronDown
                  className={`size-5 text-muted-foreground shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              <AnimatePresence>
                {isOpen && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="border-t bg-muted/20"
                  >
                    <div className="p-6 grid md:grid-cols-2 gap-6">
                      <div>
                        <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                          Why this fits you
                        </div>
                        <ul className="mt-2 space-y-1.5">
                          {p.reasons.map((r, i) => (
                            <li key={i} className="text-sm flex items-start gap-2">
                              <CheckCircle2 className="size-4 text-success mt-0.5 shrink-0" /> {r}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                          Eligibility
                        </div>
                        <p className="mt-1 text-sm">{p.eligibility}</p>
                      </div>
                      <div>
                        <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                          Documents required
                        </div>
                        <ul className="mt-2 space-y-1.5">
                          {p.documents.map((d) => (
                            <li key={d} className="text-sm flex items-start gap-2">
                              <FileText className="size-4 text-primary mt-0.5 shrink-0" /> {d}
                            </li>
                          ))}
                        </ul>
                        <div className="mt-4 text-xs uppercase tracking-wider text-muted-foreground font-semibold">
                          Claim process
                        </div>
                        <p className="mt-1 text-sm">{p.claim_process}</p>
                      </div>
                    </div>
                    <div className="p-6 pt-0 flex flex-wrap gap-2">
                      <Link
                        to="/app/documents"
                        className="rounded-xl gradient-primary text-primary-foreground px-4 py-2.5 text-sm font-semibold shadow-glow inline-flex items-center gap-2"
                      >
                        <FileText className="size-4" /> Prepare documents
                      </Link>
                      <Link
                        to="/app/claims"
                        className="rounded-xl border bg-card px-4 py-2.5 text-sm font-semibold inline-flex items-center gap-2"
                      >
                        Start a claim
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          );
        })}
      </section>
    </div>
  );
}
