import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { updateUser } from "@/lib/user-store";
import { supabase } from "@/integrations/supabase/client";
import { LogoMark } from "@/logo";

export const Route = createFileRoute("/onboarding")({
  component: Onboarding,
  head: () => ({ meta: [{ title: "Complete your profile — GigGuard AI" }] }),
});

const PLATFORMS = ["Swiggy", "Zomato", "Blinkit", "Rapido", "Uber", "Ola", "Other"] as const;

function Onboarding() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);

  const [f, setF] = useState({
    name: "",
    age: 28,
    phone: "",
    city: "",
    platform: "Swiggy" as (typeof PLATFORMS)[number],
    monthlyIncome: 25000,
    maritalStatus: "single" as "single" | "married",
    dependents: 0,
    savings: 0,
    loans: 0,
    hasHealthInsurance: false,
    hasAccidentInsurance: false,
    workingHoursPerDay: 8,
    employmentType: "full-time" as "full-time" | "part-time",
    language: "English" as "English" | "Hindi" | "Tamil" | "Kannada" | "Telugu" | "Bengali",
    emergencyFund: 0,
    savingsGoal: 54000,
  });

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => {
      if (!data.user) {
        navigate({ to: "/auth" });
        return;
      }
      const meta = data.user.user_metadata as { full_name?: string; name?: string };
      setF((x) => ({
        ...x,
        name: meta.full_name || meta.name || data.user!.email?.split("@")[0] || "",
      }));
      setReady(true);
    });
  }, [navigate]);

  if (!ready) return null;

  async function finish() {
    setBusy(true);
    try {
      await updateUser({ ...f, onboarded: true });
      navigate({ to: "/app/dashboard" });
    } finally {
      setBusy(false);
    }
  }

  const steps = [
    <StepOne key="1" f={f} setF={setF} />,
    <StepTwo key="2" f={f} setF={setF} />,
    <StepThree key="3" f={f} setF={setF} />,
  ];

  return (
    <div className="min-h-screen gradient-canvas flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        <div className="flex items-center gap-3 mb-6">
          <LogoMark size={40} />
          <div>
            <div className="font-display text-lg font-semibold">GigGuard AI</div>
            <div className="text-xs text-muted-foreground">Setup — Step {step + 1} of 3</div>
          </div>
        </div>

        <div className="h-1.5 rounded-full bg-muted overflow-hidden mb-6">
          <div
            className="h-full gradient-primary transition-all"
            style={{ width: `${((step + 1) / 3) * 100}%` }}
          />
        </div>

        <div className="rounded-3xl bg-card border shadow-soft p-6 md:p-8">
          {steps[step]}
          <div className="mt-8 flex justify-between gap-3">
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
              className="rounded-xl border px-5 py-2.5 text-sm hover:bg-muted disabled:opacity-40"
            >
              Back
            </button>
            {step < 2 ? (
              <button
                type="button"
                onClick={() => setStep((s) => s + 1)}
                className="rounded-xl gradient-primary text-primary-foreground px-6 py-2.5 text-sm shadow-glow"
              >
                Continue →
              </button>
            ) : (
              <button
                type="button"
                onClick={finish}
                disabled={busy}
                className="rounded-xl gradient-primary text-primary-foreground px-6 py-2.5 text-sm shadow-glow disabled:opacity-60"
              >
                {busy ? "Saving…" : "See my Protection Score →"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

type FState = {
  name: string;
  age: number;
  phone: string;
  city: string;
  platform: (typeof PLATFORMS)[number];
  monthlyIncome: number;
  maritalStatus: "single" | "married";
  dependents: number;
  savings: number;
  loans: number;
  hasHealthInsurance: boolean;
  hasAccidentInsurance: boolean;
  workingHoursPerDay: number;
  employmentType: "full-time" | "part-time";
  language: "English" | "Hindi" | "Tamil" | "Kannada" | "Telugu" | "Bengali";
  emergencyFund: number;
  savingsGoal: number;
};

function StepOne({ f, setF }: { f: FState; setF: (v: FState) => void }) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Tell us about you</h1>
      <p className="mt-2 text-muted-foreground">
        Basic details so we can personalise your Protection Score.
      </p>
      <div className="mt-6 grid md:grid-cols-2 gap-4">
        <Text label="Full name" value={f.name} onChange={(v) => setF({ ...f, name: v })} />
        <Num label="Age" value={f.age} onChange={(v) => setF({ ...f, age: v })} />
        <Text
          label="Phone"
          value={f.phone}
          onChange={(v) => setF({ ...f, phone: v })}
          placeholder="+91 98xxx xxxxx"
        />
        <Text
          label="City"
          value={f.city}
          onChange={(v) => setF({ ...f, city: v })}
          placeholder="Bengaluru"
        />
        <Select
          label="Primary platform"
          value={f.platform}
          onChange={(v) => setF({ ...f, platform: v as FState["platform"] })}
          options={[...PLATFORMS]}
        />
        <Select
          label="Preferred language"
          value={f.language}
          onChange={(v) => setF({ ...f, language: v as FState["language"] })}
          options={["English", "Hindi", "Tamil", "Kannada", "Telugu", "Bengali"]}
        />
      </div>
    </>
  );
}

function StepTwo({ f, setF }: { f: FState; setF: (v: FState) => void }) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Your income & family</h1>
      <p className="mt-2 text-muted-foreground">
        Helps us prioritise the right cover for your situation.
      </p>
      <div className="mt-6 grid md:grid-cols-2 gap-4">
        <Num
          label="Monthly income (₹)"
          value={f.monthlyIncome}
          onChange={(v) => setF({ ...f, monthlyIncome: v })}
        />
        <Select
          label="Employment type"
          value={f.employmentType}
          onChange={(v) => setF({ ...f, employmentType: v as FState["employmentType"] })}
          options={["full-time", "part-time"]}
        />
        <Num
          label="Working hours / day"
          value={f.workingHoursPerDay}
          onChange={(v) => setF({ ...f, workingHoursPerDay: v })}
        />
        <Select
          label="Marital status"
          value={f.maritalStatus}
          onChange={(v) => setF({ ...f, maritalStatus: v as FState["maritalStatus"] })}
          options={["single", "married"]}
        />
        <Num
          label="Dependents"
          value={f.dependents}
          onChange={(v) => setF({ ...f, dependents: v })}
        />
        <Num
          label="Savings goal (₹)"
          value={f.savingsGoal}
          onChange={(v) => setF({ ...f, savingsGoal: v })}
        />
      </div>
    </>
  );
}

function StepThree({ f, setF }: { f: FState; setF: (v: FState) => void }) {
  return (
    <>
      <h1 className="font-display text-3xl font-semibold">Your current cover</h1>
      <p className="mt-2 text-muted-foreground">
        We'll flag gaps and stop recommending what you already have.
      </p>
      <div className="mt-6 grid md:grid-cols-2 gap-4">
        <Num label="Savings (₹)" value={f.savings} onChange={(v) => setF({ ...f, savings: v })} />
        <Num
          label="Emergency fund (₹)"
          value={f.emergencyFund}
          onChange={(v) => setF({ ...f, emergencyFund: v })}
        />
        <Num
          label="Outstanding loans (₹)"
          value={f.loans}
          onChange={(v) => setF({ ...f, loans: v })}
        />
        <Toggle
          label="I have health insurance"
          value={f.hasHealthInsurance}
          onChange={(v) => setF({ ...f, hasHealthInsurance: v })}
        />
        <Toggle
          label="I have personal accident insurance"
          value={f.hasAccidentInsurance}
          onChange={(v) => setF({ ...f, hasAccidentInsurance: v })}
        />
      </div>
    </>
  );
}

function Text({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}
function Num({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        type="number"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-1.5 w-full rounded-xl border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring"
      />
    </label>
  );
}
function Select({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring capitalize"
      >
        {options.map((o) => (
          <option key={o} value={o} className="capitalize">
            {o}
          </option>
        ))}
      </select>
    </label>
  );
}
function Toggle({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border bg-card px-4 py-3">
      <span className="text-sm font-medium">{label}</span>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative h-6 w-11 rounded-full transition-colors ${value ? "bg-primary" : "bg-muted"}`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform ${value ? "translate-x-5" : "translate-x-0.5"}`}
        />
      </button>
    </label>
  );
}
