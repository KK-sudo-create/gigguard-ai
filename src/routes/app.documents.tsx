// Document collection center — checklist of docs the user needs to gather
// before starting a claim or enrolling in a scheme.
import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useUser } from "@/lib/user-store";
import benefits from "@/data/employer_benefits.json";
import schemes from "@/data/government_schemes.json";
import { FileText, CheckCircle2, Circle, Download, ArrowRight } from "lucide-react";

export const Route = createFileRoute("/app/documents")({ component: DocsPage });

const universal = [
  { key: "aadhaar", label: "Aadhaar card", why: "Identity & KYC for every scheme." },
  { key: "pan", label: "PAN card", why: "Required for tax and higher-value payouts." },
  {
    key: "bank",
    label: "Bank passbook / cancelled cheque",
    why: "For direct benefit transfer (DBT).",
  },
  {
    key: "aadhaar-bank",
    label: "Aadhaar–bank linkage",
    why: "Mandatory for PMSBY, PMJJBY and DBT.",
  },
  { key: "photo", label: "Passport-size photograph", why: "Required for enrolment forms." },
  { key: "phone", label: "Mobile number linked to Aadhaar", why: "For OTP-based enrolment." },
];

function DocsPage() {
  const user = useUser();
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  function toggle(k: string) {
    setChecked((c) => ({ ...c, [k]: !c[k] }));
  }

  const platformDocs = user
    ? benefits
        .filter((b) => b.platform === user.platform)
        .flatMap((b) => b.documents.map((d) => ({ key: `${b.id}:${d}`, label: d, why: b.name })))
    : [];
  const schemeDocs = schemes.flatMap((s) =>
    (s.documents ?? []).map((d) => ({ key: `${s.id}:${d}`, label: d, why: s.name })),
  );

  const all = [...universal.map((u) => ({ ...u })), ...platformDocs, ...schemeDocs];
  const done = all.filter((d) => checked[d.key]).length;
  const pct = Math.round((done / Math.max(all.length, 1)) * 100);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl md:text-4xl font-semibold">Document Collection</h1>
        <p className="text-muted-foreground mt-1">
          Everything you'll need to enrol or file a claim — in one checklist.
        </p>
      </div>

      <div className="rounded-3xl gradient-primary text-primary-foreground p-6 shadow-glow">
        <div className="text-xs uppercase tracking-wider font-semibold opacity-90">Progress</div>
        <div className="mt-1 font-display text-3xl font-bold">
          {done} of {all.length} ready
        </div>
        <div className="mt-3 h-2.5 rounded-full bg-white/25 overflow-hidden">
          <div className="h-full bg-white transition-all" style={{ width: `${pct}%` }} />
        </div>
        <div className="mt-3 text-sm opacity-90">Once you have these, jump to the claim page.</div>
        <Link
          to="/app/claims"
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-background text-foreground px-4 py-2.5 text-sm font-semibold shadow-soft"
        >
          Go to Claim <ArrowRight className="size-4" />
        </Link>
      </div>

      <Section title="Universal documents" items={universal} checked={checked} onToggle={toggle} />

      {platformDocs.length > 0 && (
        <Section
          title={`${user?.platform} benefit documents`}
          items={platformDocs}
          checked={checked}
          onToggle={toggle}
        />
      )}

      <Section
        title="Government scheme documents"
        items={schemeDocs}
        checked={checked}
        onToggle={toggle}
      />
    </div>
  );
}

function Section({
  title,
  items,
  checked,
  onToggle,
}: {
  title: string;
  items: { key: string; label: string; why: string }[];
  checked: Record<string, boolean>;
  onToggle: (k: string) => void;
}) {
  return (
    <section className="rounded-2xl bg-card border shadow-soft p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{title}</h2>
        <button className="inline-flex items-center gap-2 rounded-xl border bg-card px-3 py-1.5 text-xs font-medium">
          <Download className="size-3.5" /> Checklist PDF
        </button>
      </div>
      <ul className="mt-4 space-y-2">
        {items.map((d) => {
          const on = !!checked[d.key];
          return (
            <li key={d.key}>
              <button
                onClick={() => onToggle(d.key)}
                className={`w-full flex items-start gap-3 rounded-xl border px-3 py-3 text-left transition-all ${on ? "bg-success/10 border-success/30" : "bg-background hover:bg-muted"}`}
              >
                {on ? (
                  <CheckCircle2 className="size-5 text-success mt-0.5 shrink-0" />
                ) : (
                  <Circle className="size-5 text-muted-foreground mt-0.5 shrink-0" />
                )}
                <div className="flex-1">
                  <div className="text-sm font-medium">{d.label}</div>
                  <div className="text-xs text-muted-foreground">{d.why}</div>
                </div>
                <FileText className="size-4 text-muted-foreground shrink-0 mt-1" />
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
