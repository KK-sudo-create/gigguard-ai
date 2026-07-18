import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import benefits from "@/data/employer_benefits.json";
import { useUser } from "@/lib/user-store";
import { ShieldCheck, ChevronDown, FileCheck2 } from "lucide-react";

export const Route = createFileRoute("/app/benefits")({ component: BenefitsPage });

function BenefitsPage() {
  const user = useUser();
  const [platform, setPlatform] = useState<string>(user?.platform ?? "All");
  const platforms = ["All", ...Array.from(new Set(benefits.map((b) => b.platform)))];
  const list = platform === "All" ? benefits : benefits.filter((b) => b.platform === platform);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Employer Benefits</h1>
        <p className="text-muted-foreground">Verified benefits your platform already provides.</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {platforms.map((p) => (
          <button
            key={p}
            onClick={() => setPlatform(p)}
            className={`px-3 py-1.5 rounded-full text-sm border ${platform === p ? "gradient-primary text-primary-foreground border-transparent" : "bg-card hover:bg-muted"}`}
          >
            {p}
          </button>
        ))}
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {list.map((b) => (
          <BenefitCard key={b.id} b={b} />
        ))}
      </div>
    </div>
  );
}

function BenefitCard({ b }: { b: (typeof benefits)[number] }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl bg-card border shadow-soft p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs text-primary font-medium">{b.platform}</div>
          <div className="mt-1 font-semibold">{b.name}</div>
          <div className="mt-1 text-sm text-muted-foreground">{b.coverage}</div>
        </div>
        <div className="size-10 rounded-xl bg-primary/10 text-primary grid place-items-center">
          <ShieldCheck className="size-5" />
        </div>
      </div>
      <div className="mt-4 text-xs text-muted-foreground">
        <b className="text-foreground">Eligibility:</b> {b.eligibility}
      </div>
      <button
        onClick={() => setOpen((v) => !v)}
        className="mt-4 w-full inline-flex items-center justify-between rounded-xl bg-muted px-3 py-2 text-sm"
      >
        View details{" "}
        <ChevronDown className={`size-4 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="mt-4 space-y-3 text-sm">
          <div>
            <div className="text-xs uppercase text-muted-foreground tracking-wider">
              Documents required
            </div>
            <ul className="mt-2 space-y-1">
              {b.documents.map((d) => (
                <li key={d} className="flex items-center gap-2">
                  <FileCheck2 className="size-3.5 text-primary" /> {d}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <div className="text-xs uppercase text-muted-foreground tracking-wider">
              How to claim
            </div>
            <p className="mt-2 text-foreground/90">{b.claim_process}</p>
          </div>
        </div>
      )}
    </div>
  );
}
