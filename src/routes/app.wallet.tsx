// Protection Wallet — daily savings jar that accrues towards the monthly
// premium. Real UPI auto-debit isn't wired here; the accrual is simulated
// locally so the demo is honest and works offline.
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useUser } from "@/lib/user-store";
import { useWallet, updateWallet, payPremium, nextPaymentInDays } from "@/lib/wallet-store";
import { useT } from "@/lib/i18n";
import { Wallet, PiggyBank, Calendar, TrendingUp, BellRing, Check } from "lucide-react";

export const Route = createFileRoute("/app/wallet")({ component: WalletPage });

function WalletPage() {
  const user = useUser();
  const t = useT();
  const w = useWallet(user?.id);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (notice) {
      const id = setTimeout(() => setNotice(null), 4000);
      return () => clearTimeout(id);
    }
  }, [notice]);

  if (!user) return null;

  const pct = Math.min(100, Math.round((w.balance / Math.max(w.monthlyPremium, 1)) * 100));
  const daysLeft = nextPaymentInDays(w);

  function handlePay() {
    const res = payPremium(user!.id);
    setNotice(
      res.ok
        ? `₹${w.monthlyPremium.toLocaleString("en-IN")} paid to your insurance provider. Receipt sent.`
        : `Balance short. Keep saving — ${daysLeft} day${daysLeft === 1 ? "" : "s"} to go.`,
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="font-display text-3xl md:text-4xl font-semibold">{t("wallet.title")}</h1>
          <p className="text-muted-foreground mt-1">{t("wallet.subtitle")}</p>
        </div>
        <div className="inline-flex items-center gap-2 rounded-full bg-warning/15 text-warning px-3 py-1 text-xs font-semibold">
          Demo mode · simulated auto-debit
        </div>
      </div>

      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl bg-success/10 text-success border border-success/30 px-4 py-3 text-sm flex items-center gap-2"
        >
          <BellRing className="size-4" /> {notice}
        </motion.div>
      )}

      {/* Balance hero */}
      <div className="rounded-3xl gradient-primary text-primary-foreground shadow-glow p-8 relative overflow-hidden">
        <div className="absolute -top-20 -right-20 size-64 rounded-full bg-white/10 blur-3xl" />
        <div className="relative">
          <div className="text-xs uppercase tracking-wider font-semibold opacity-90">
            {t("wallet.balance")}
          </div>
          <div className="mt-2 font-display text-5xl font-bold">
            ₹{w.balance.toLocaleString("en-IN")}
          </div>
          <div className="mt-2 text-sm opacity-90">
            of ₹{w.monthlyPremium.toLocaleString("en-IN")} monthly premium
          </div>
          <div className="mt-4 h-3 rounded-full bg-white/25 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 0.8 }}
              className="h-full bg-white"
            />
          </div>
          <div className="mt-4 flex flex-wrap gap-3">
            <button
              onClick={handlePay}
              className="rounded-xl bg-background text-foreground px-4 py-2.5 text-sm font-semibold shadow-soft inline-flex items-center gap-2"
            >
              <Check className="size-4" /> {t("wallet.pay")}
            </button>
            <div className="rounded-xl bg-white/15 px-4 py-2.5 text-sm inline-flex items-center gap-2">
              <Calendar className="size-4" /> {t("wallet.nextPayment")} in {daysLeft} day
              {daysLeft === 1 ? "" : "s"}
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="grid md:grid-cols-3 gap-4">
        <StatCard
          icon={PiggyBank}
          label={t("wallet.daily")}
          value={`₹${w.dailyAmount.toLocaleString("en-IN")}`}
        >
          <input
            type="range"
            min={5}
            max={100}
            step={5}
            value={w.dailyAmount}
            onChange={(e) => updateWallet(user!.id, { dailyAmount: Number(e.target.value) })}
            className="w-full mt-3 accent-primary"
          />
          <div className="text-xs text-muted-foreground mt-1">
            Adjust how much you set aside every day.
          </div>
        </StatCard>

        <StatCard
          icon={TrendingUp}
          label="Monthly premium"
          value={`₹${w.monthlyPremium.toLocaleString("en-IN")}`}
        >
          <select
            value={w.monthlyPremium}
            onChange={(e) => updateWallet(user!.id, { monthlyPremium: Number(e.target.value) })}
            className="mt-3 w-full rounded-xl border bg-background px-3 py-2 text-sm"
          >
            <option value={20}>PMSBY — ₹20/yr (₹2/mo)</option>
            <option value={436}>PMJJBY — ₹436/yr (₹36/mo)</option>
            <option value={500}>Basic Health top-up — ₹500/mo</option>
            <option value={1200}>Comprehensive — ₹1,200/mo</option>
          </select>
        </StatCard>

        <StatCard icon={Wallet} label="Days to next payment" value={`${daysLeft}d`}>
          <div className="text-xs text-muted-foreground mt-3">
            At ₹{w.dailyAmount}/day, we'll auto-notify you the day the premium is sent.
          </div>
        </StatCard>
      </div>

      {/* History */}
      <section className="rounded-2xl bg-card border shadow-soft p-6">
        <h2 className="font-display text-lg font-semibold">Activity</h2>
        <ul className="mt-4 divide-y">
          {w.history.length === 0 && (
            <li className="py-4 text-sm text-muted-foreground">
              No activity yet. Your daily jar starts today.
            </li>
          )}
          {w.history.slice(0, 20).map((h, i) => (
            <li key={i} className="py-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div
                  className={`size-9 rounded-xl grid place-items-center ${h.type === "payment" ? "bg-primary/10 text-primary" : "bg-success/10 text-success"}`}
                >
                  {h.type === "payment" ? (
                    <Check className="size-4" />
                  ) : (
                    <PiggyBank className="size-4" />
                  )}
                </div>
                <div>
                  <div className="text-sm font-medium capitalize">
                    {h.type === "payment" ? "Premium paid" : "Daily accrual"}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    {new Date(h.date).toDateString()}
                  </div>
                </div>
              </div>
              <div
                className={`text-sm font-semibold ${h.type === "payment" ? "text-primary" : "text-success"}`}
              >
                {h.type === "payment" ? "−" : "+"}₹{h.amount.toLocaleString("en-IN")}
              </div>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  children,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl bg-card border shadow-soft p-5">
      <div className="flex items-center gap-2">
        <div className="size-9 rounded-xl bg-primary/10 text-primary grid place-items-center">
          <Icon className="size-4" />
        </div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground font-semibold">
          {label}
        </div>
      </div>
      <div className="mt-3 font-display text-2xl font-semibold">{value}</div>
      {children}
    </div>
  );
}
