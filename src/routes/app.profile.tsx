import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useUser, updateUser, type UserProfile } from "@/lib/user-store";
import { calculateProtectionScore } from "@/lib/protection-score";
import { FileText, Wallet } from "lucide-react";

export const Route = createFileRoute("/app/profile")({ component: ProfilePage });

function ProfilePage() {
  const user = useUser();
  const [draft, setDraft] = useState<UserProfile | null>(user);
  useEffect(() => setDraft(user), [user]);
  if (!draft) return null;
  const score = calculateProtectionScore(draft);

  function save() {
    if (!draft) return;
    updateUser(draft);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Your Profile</h1>
        <p className="text-muted-foreground">
          Update your details — your Protection Score recalculates live.
        </p>
      </div>

      <div className="grid lg:grid-cols-[1fr_320px] gap-6">
        <div className="rounded-3xl bg-card border shadow-soft p-6 grid md:grid-cols-2 gap-4">
          <Row label="Name" value={draft.name} onChange={(v) => setDraft({ ...draft, name: v })} />
          <Row label="City" value={draft.city} onChange={(v) => setDraft({ ...draft, city: v })} />
          <Row
            label="Phone"
            value={draft.phone}
            onChange={(v) => setDraft({ ...draft, phone: v })}
          />
          <Row
            label="Email"
            value={draft.email}
            onChange={(v) => setDraft({ ...draft, email: v })}
          />
          <NumRow label="Age" value={draft.age} onChange={(v) => setDraft({ ...draft, age: v })} />
          <NumRow
            label="Monthly income (₹)"
            value={draft.monthlyIncome}
            onChange={(v) => setDraft({ ...draft, monthlyIncome: v })}
          />
          <NumRow
            label="Dependents"
            value={draft.dependents ?? 0}
            onChange={(v) => setDraft({ ...draft, dependents: v })}
          />
          <NumRow
            label="Savings (₹)"
            value={draft.savings ?? 0}
            onChange={(v) => setDraft({ ...draft, savings: v })}
          />
          <NumRow
            label="Emergency fund (₹)"
            value={draft.emergencyFund ?? 0}
            onChange={(v) => setDraft({ ...draft, emergencyFund: v })}
          />
          <NumRow
            label="Working hours / day"
            value={draft.workingHoursPerDay ?? 8}
            onChange={(v) => setDraft({ ...draft, workingHoursPerDay: v })}
          />

          <ToggleRow
            label="Health insurance"
            value={!!draft.hasHealthInsurance}
            onChange={(v) => setDraft({ ...draft, hasHealthInsurance: v })}
          />
          <ToggleRow
            label="Accident insurance"
            value={!!draft.hasAccidentInsurance}
            onChange={(v) => setDraft({ ...draft, hasAccidentInsurance: v })}
          />

          <div className="md:col-span-2 flex justify-end">
            <button
              onClick={save}
              className="rounded-xl gradient-primary text-primary-foreground px-5 py-2.5 shadow-glow"
            >
              Save changes
            </button>
          </div>
        </div>

        <div className="rounded-3xl bg-card border shadow-soft p-6 h-fit space-y-4">
          <div>
            <div className="text-xs uppercase tracking-wider text-muted-foreground">
              Live Protection Score
            </div>
            <div className="mt-2 font-display text-6xl font-semibold">
              {score.overall}
              <span className="text-2xl text-muted-foreground">/100</span>
            </div>
          </div>
          <ul className="space-y-2 text-sm">
            {score.categories.map((c) => (
              <li key={c.key} className="flex justify-between">
                <span className="text-muted-foreground">{c.label}</span>
                <span className="font-medium">
                  {c.score}/{c.max}
                </span>
              </li>
            ))}
          </ul>
          <div className="pt-2 border-t space-y-2">
            <Link
              to="/app/claims"
              className="w-full rounded-xl gradient-primary text-primary-foreground px-4 py-3 shadow-glow inline-flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <FileText className="size-4" /> Claim a policy
            </Link>
            <Link
              to="/app/wallet"
              className="w-full rounded-xl border bg-card px-4 py-3 inline-flex items-center justify-center gap-2 text-sm font-semibold"
            >
              <Wallet className="size-4" /> Open wallet
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Row({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
      />
    </label>
  );
}
function NumRow({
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
        className="mt-1.5 w-full rounded-xl border bg-background px-3 py-2.5 text-sm"
      />
    </label>
  );
}
function ToggleRow({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border bg-background px-4 py-3">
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
