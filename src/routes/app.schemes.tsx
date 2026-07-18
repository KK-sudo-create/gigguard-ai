import { createFileRoute } from "@tanstack/react-router";
import schemes from "@/data/government_schemes.json";
import { Landmark, ArrowUpRight, FileCheck2 } from "lucide-react";

export const Route = createFileRoute("/app/schemes")({ component: SchemesPage });

function SchemesPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl font-semibold">Government Schemes</h1>
        <p className="text-muted-foreground">
          Verified central schemes for gig & unorganised workers.
        </p>
      </div>
      <div className="grid md:grid-cols-2 gap-4">
        {schemes.map((s) => (
          <div key={s.id} className="rounded-2xl bg-card border shadow-soft p-6">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs text-primary uppercase tracking-wider font-medium">
                  {s.category}
                </div>
                <div className="mt-1 font-display text-xl font-semibold">{s.name}</div>
              </div>
              <div className="size-11 rounded-xl bg-primary/10 text-primary grid place-items-center">
                <Landmark className="size-5" />
              </div>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">{s.description}</p>

            <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div>
                <div className="text-xs text-muted-foreground">Coverage</div>
                <div className="font-medium">{s.coverage}</div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground">Premium</div>
                <div className="font-medium">{s.premium}</div>
              </div>
              <div className="col-span-2">
                <div className="text-xs text-muted-foreground">Eligibility</div>
                <div className="font-medium">{s.eligibility}</div>
              </div>
            </div>

            <div className="mt-4">
              <div className="text-xs text-muted-foreground mb-1">Required documents</div>
              <div className="flex flex-wrap gap-2">
                {s.documents.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-full bg-muted"
                  >
                    <FileCheck2 className="size-3" /> {d}
                  </span>
                ))}
              </div>
            </div>

            <a
              href={s.apply_url}
              target="_blank"
              rel="noreferrer"
              className="mt-5 inline-flex items-center gap-2 rounded-xl gradient-primary text-primary-foreground px-4 py-2 text-sm shadow-glow"
            >
              Apply now <ArrowUpRight className="size-4" />
            </a>
          </div>
        ))}
      </div>
    </div>
  );
}
