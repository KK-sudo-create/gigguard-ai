// AI Analyzer — multi-step questionnaire with a loading screen that then
// redirects to /app/policies (personalised recommendations).
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useUser, updateUser } from "@/lib/user-store";
import { useT } from "@/lib/i18n";
import { Sparkles, Loader2, ShieldCheck, HeartPulse, Users, Wallet, Briefcase } from "lucide-react";

export const Route = createFileRoute("/app/analyzer")({ component: AnalyzerPage });

interface Answers {
  maritalStatus: "single" | "married";
  dependents: number;
  employmentType: "full-time" | "part-time";
  workingHoursPerDay: number;
  monthlyIncome: number;
  hasHealthInsurance: boolean;
  hasAccidentInsurance: boolean;
  savings: number;
  loans: number;
}

function AnalyzerPage() {
  const user = useUser();
  const t = useT();
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [a, setA] = useState<Answers>({
    maritalStatus: user?.maritalStatus ?? "single",
    dependents: user?.dependents ?? 0,
    employmentType: user?.employmentType ?? "full-time",
    workingHoursPerDay: user?.workingHoursPerDay ?? 8,
    monthlyIncome: user?.monthlyIncome ?? 20000,
    hasHealthInsurance: user?.hasHealthInsurance ?? false,
    hasAccidentInsurance: user?.hasAccidentInsurance ?? false,
    savings: user?.savings ?? 0,
    loans: user?.loans ?? 0,
  });

  const steps = [
    {
      icon: Users,
      title: "Tell us about your family",
      fields: (
        <div className="space-y-4">
          <Field label="Marital status">
            <div className="grid grid-cols-2 gap-2">
              {(["single", "married"] as const).map((v) => (
                <Chip
                  key={v}
                  active={a.maritalStatus === v}
                  onClick={() => setA({ ...a, maritalStatus: v })}
                >
                  {v === "single" ? "Unmarried" : "Married"}
                </Chip>
              ))}
            </div>
          </Field>
          {a.maritalStatus === "married" && (
            <Field label="How many children / dependents?">
              <NumberInput
                value={a.dependents}
                onChange={(v) => setA({ ...a, dependents: v })}
                max={10}
              />
            </Field>
          )}
        </div>
      ),
    },
    {
      icon: Briefcase,
      title: "Your gig work pattern",
      fields: (
        <div className="space-y-4">
          <Field label="Is gig work full-time or part-time?">
            <div className="grid grid-cols-2 gap-2">
              {(["full-time", "part-time"] as const).map((v) => (
                <Chip
                  key={v}
                  active={a.employmentType === v}
                  onClick={() => setA({ ...a, employmentType: v })}
                >
                  {v === "full-time" ? "Full-time" : "Part-time"}
                </Chip>
              ))}
            </div>
          </Field>
          <Field label="Hours you work per day">
            <NumberInput
              value={a.workingHoursPerDay}
              onChange={(v) => setA({ ...a, workingHoursPerDay: v })}
              max={16}
            />
          </Field>
        </div>
      ),
    },
    {
      icon: Wallet,
      title: "Your money",
      fields: (
        <div className="space-y-4">
          <Field label="Monthly income (₹)">
            <NumberInput
              value={a.monthlyIncome}
              onChange={(v) => setA({ ...a, monthlyIncome: v })}
              step={1000}
              max={200000}
            />
          </Field>
          <Field label="Current savings (₹)">
            <NumberInput
              value={a.savings}
              onChange={(v) => setA({ ...a, savings: v })}
              step={1000}
              max={1000000}
            />
          </Field>
          <Field label="Active loans / EMIs (₹/mo)">
            <NumberInput
              value={a.loans}
              onChange={(v) => setA({ ...a, loans: v })}
              step={500}
              max={100000}
            />
          </Field>
        </div>
      ),
    },
    {
      icon: HeartPulse,
      title: "Existing protection",
      fields: (
        <div className="space-y-4">
          <Field label="Do you have health insurance?">
            <div className="grid grid-cols-2 gap-2">
              <Chip
                active={a.hasHealthInsurance}
                onClick={() => setA({ ...a, hasHealthInsurance: true })}
              >
                Yes
              </Chip>
              <Chip
                active={!a.hasHealthInsurance}
                onClick={() => setA({ ...a, hasHealthInsurance: false })}
              >
                No
              </Chip>
            </div>
          </Field>
          <Field label="Do you have accident insurance?">
            <div className="grid grid-cols-2 gap-2">
              <Chip
                active={a.hasAccidentInsurance}
                onClick={() => setA({ ...a, hasAccidentInsurance: true })}
              >
                Yes
              </Chip>
              <Chip
                active={!a.hasAccidentInsurance}
                onClick={() => setA({ ...a, hasAccidentInsurance: false })}
              >
                No
              </Chip>
            </div>
          </Field>
        </div>
      ),
    },
  ];

  async function submit() {
    setLoading(true);
    await updateUser({ ...a });
    // Give the loading animation a moment (also debounces the DB write)
    await new Promise((r) => setTimeout(r, 2200));
    navigate({ to: "/app/policies" });
  }

  if (loading) return <LoadingScreen text={t("common.loading")} />;

  const S = steps[step];
  const Icon = S.icon;
  const isLast = step === steps.length - 1;

  return (
    <div className="max-w-2xl mx-auto">
      <div className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 text-primary px-3 py-1 text-xs font-semibold uppercase tracking-wider">
          <Sparkles className="size-3" /> {t("analyzer.title")}
        </div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold mt-3">
          {t("analyzer.subtitle")}
        </h1>
      </div>

      <div className="mt-6 flex items-center gap-2">
        {steps.map((_, i) => (
          <div
            key={i}
            className={`h-1.5 flex-1 rounded-full ${i <= step ? "bg-primary" : "bg-muted"}`}
          />
        ))}
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="mt-6 rounded-3xl bg-card border shadow-soft p-6 md:p-8"
        >
          <div className="flex items-center gap-3">
            <div className="size-11 rounded-2xl gradient-primary text-primary-foreground grid place-items-center shadow-glow">
              <Icon className="size-5" />
            </div>
            <h2 className="font-display text-xl font-semibold">{S.title}</h2>
          </div>
          <div className="mt-6">{S.fields}</div>

          <div className="mt-8 flex items-center justify-between">
            <button
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="rounded-xl border bg-card px-4 py-2.5 text-sm font-medium disabled:opacity-40"
            >
              {t("common.back")}
            </button>
            {!isLast ? (
              <button
                onClick={() => setStep((s) => s + 1)}
                className="rounded-xl gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-glow inline-flex items-center gap-2"
              >
                {t("common.next")} <ShieldCheck className="size-4" />
              </button>
            ) : (
              <button
                onClick={submit}
                className="rounded-xl gradient-primary text-primary-foreground px-5 py-2.5 text-sm font-semibold shadow-glow inline-flex items-center gap-2"
              >
                <Sparkles className="size-4" /> {t("common.submit")}
              </button>
            )}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <div className="text-sm font-semibold mb-2">{label}</div>
      {children}
    </label>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-xl px-4 py-2.5 text-sm font-medium border transition-all ${active ? "gradient-primary text-primary-foreground border-transparent shadow-glow" : "bg-card hover:bg-muted"}`}
    >
      {children}
    </button>
  );
}

function NumberInput({
  value,
  onChange,
  max = 100,
  step = 1,
}: {
  value: number;
  onChange: (v: number) => void;
  max?: number;
  step?: number;
}) {
  return (
    <input
      type="number"
      min={0}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value) || 0)}
      className="w-full rounded-xl border bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
    />
  );
}

function LoadingScreen({ text }: { text: string }) {
  const bullets = [
    "Reading your profile",
    "Checking platform benefits",
    "Matching government schemes",
    "Scoring gaps",
    "Ranking recommendations",
  ];
  return (
    <div className="min-h-[70vh] grid place-items-center">
      <div className="text-center max-w-md">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: "linear" }}
          className="mx-auto size-20 rounded-full gradient-primary grid place-items-center shadow-glow"
        >
          <Sparkles className="size-8 text-primary-foreground" />
        </motion.div>
        <div className="mt-6 font-display text-2xl font-semibold">{text}</div>
        <ul className="mt-6 space-y-2 text-sm text-muted-foreground">
          {bullets.map((b, i) => (
            <motion.li
              key={b}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.35 * i }}
              className="flex items-center gap-2 justify-center"
            >
              <Loader2 className="size-3.5 animate-spin text-primary" /> {b}
            </motion.li>
          ))}
        </ul>
      </div>
    </div>
  );
}
