// Protection Score engine — 0-100 with weighted categories.
import type { UserProfile } from "./user-store";

export interface CategoryScore {
  key: string;
  label: string;
  score: number; // 0..max
  max: number;
  status: "strong" | "ok" | "gap";
  reason: string;
}

export interface ProtectionScore {
  overall: number;
  categories: CategoryScore[];
  missing: string[];
  recommendations: Recommendation[];
}

export interface Recommendation {
  priority: number;
  category: string;
  title: string;
  reason: string;
  risk: string;
  action: string;
  impact: string;
}

function band(score: number, max: number): CategoryScore["status"] {
  const pct = score / max;
  if (pct >= 0.8) return "strong";
  if (pct >= 0.4) return "ok";
  return "gap";
}

export function calculateProtectionScore(u: UserProfile | null): ProtectionScore {
  const empty: ProtectionScore = {
    overall: 0,
    categories: [],
    missing: [],
    recommendations: [],
  };
  if (!u) return empty;

  const income = u.monthlyIncome || 0;
  const savings = u.savings ?? 0;
  const emergency = u.emergencyFund ?? 0;
  const deps = u.dependents ?? 0;

  // Accident cover — 20
  const accident: CategoryScore = {
    key: "accident",
    label: "Accident Protection",
    max: 20,
    score: u.hasAccidentInsurance ? 20 : 8, // 8 = platform on-duty baseline
    status: "gap",
    reason: u.hasAccidentInsurance
      ? "You have personal accident cover on top of platform benefits."
      : "Only platform on-duty cover detected. Off-duty accidents are not covered.",
  };

  // Health cover — 25
  const health: CategoryScore = {
    key: "health",
    label: "Health Protection",
    max: 25,
    score: u.hasHealthInsurance ? 25 : 5,
    status: "gap",
    reason: u.hasHealthInsurance
      ? "Active health insurance covers hospitalisation."
      : "No health insurance detected. A single hospitalisation could wipe out savings.",
  };

  // Emergency savings — 20 (target 3× monthly income)
  const target3x = income * 3;
  const savingsPct = target3x > 0 ? Math.min(1, savings / target3x) : 0;
  const savingsScore = Math.round(savingsPct * 20);
  const income_security: CategoryScore = {
    key: "income",
    label: "Income Security",
    max: 20,
    score: savingsScore,
    status: "gap",
    reason:
      savingsPct >= 0.8
        ? "Healthy savings buffer relative to your income."
        : `Savings cover only ${(savingsPct * 3).toFixed(1)} months of income. Aim for 3 months.`,
  };

  // Dependents — 15 (life cover required proportional to deps)
  const depScore = deps === 0 ? 15 : u.hasAccidentInsurance ? 10 : 4;
  const family: CategoryScore = {
    key: "family",
    label: "Family Protection",
    max: 15,
    score: depScore,
    status: "gap",
    reason:
      deps === 0
        ? "No dependents — family protection risk is low."
        : "Dependents rely on your income. Ensure PMJJBY + adequate life cover.",
  };

  // Income stability — 10 (based on employment type & hours)
  const stabilityScore =
    (u.employmentType === "full-time" ? 6 : 3) +
    Math.min(4, Math.round((u.workingHoursPerDay ?? 6) / 3));
  const stability: CategoryScore = {
    key: "stability",
    label: "Income Stability",
    max: 10,
    score: Math.min(10, stabilityScore),
    status: "gap",
    reason: "Based on employment type and working hours.",
  };

  // Emergency fund — 10 (target 1× monthly income liquid)
  const efPct = income > 0 ? Math.min(1, emergency / income) : 0;
  const efScore = Math.round(efPct * 10);
  const emergencyCat: CategoryScore = {
    key: "emergency",
    label: "Emergency Fund",
    max: 10,
    score: efScore,
    status: "gap",
    reason:
      efPct >= 0.8
        ? "You have a solid emergency fund for immediate needs."
        : "Emergency fund is below 1 month of income. Keep cash accessible.",
  };

  const categories = [accident, health, income_security, family, stability, emergencyCat].map(
    (c) => ({
      ...c,
      status: band(c.score, c.max),
    }),
  );

  const overall = categories.reduce((s, c) => s + c.score, 0);
  const missing = categories.filter((c) => c.status === "gap").map((c) => c.label);

  // Recommendations — sorted by gap severity
  const gapOrder = categories
    .map((c) => ({ c, deficit: (c.max - c.score) / c.max }))
    .sort((a, b) => b.deficit - a.deficit);

  const recMap: Record<string, Omit<Recommendation, "priority">> = {
    health: {
      category: "Health",
      title: "Enrol in Ayushman Bharat or a low-cost health plan",
      reason:
        "No active health cover — hospitalisation is the #1 cause of financial ruin for gig workers.",
      risk: "A 5-day hospital stay in a tier-1 city averages ₹80,000+.",
      action:
        "Register on pmjay.gov.in with your e-Shram card. If not eligible, buy a ₹5L floater (~₹500/month).",
      impact: "+20 Protection Score",
    },
    accident: {
      category: "Accident",
      title: "Enrol in PMSBY (₹20/year for ₹2L cover)",
      reason: "Platform cover only applies during active orders. PMSBY is 24×7.",
      risk: "Off-duty accidents leave you and family with no payout.",
      action: "Visit your bank branch or use the e-Shram portal to auto-debit ₹20/year.",
      impact: "+12 Protection Score",
    },
    income: {
      category: "Savings",
      title: "Build a 3-month income buffer",
      reason: "Your liquid savings cover less than 3 months of income.",
      risk: "Any injury or bike breakdown stops earnings immediately.",
      action: "Automate a ₹500/week SIP into a liquid mutual fund.",
      impact: "+15 Protection Score",
    },
    family: {
      category: "Family",
      title: "Add PMJJBY (₹436/year, ₹2L life cover)",
      reason: "You have dependents but no dedicated life cover.",
      risk: "Family income stops immediately in case of death.",
      action: "Enrol via your bank; premium auto-debits annually.",
      impact: "+11 Protection Score",
    },
    emergency: {
      category: "Emergency",
      title: "Park 1 month income in an instant-access account",
      reason: "Emergency fund is below 1 month of income.",
      risk: "Small emergencies force high-interest loans.",
      action:
        "Move ₹" + Math.max(2000, Math.round(income / 3)) + " to a separate account this month.",
      impact: "+8 Protection Score",
    },
    stability: {
      category: "Stability",
      title: "Diversify across 2 platforms",
      reason: "Single-platform reliance is fragile if the app deactivates you.",
      risk: "Instant zero-income shock.",
      action: "Onboard a second platform in the same city (Rapido/Uber/Ola).",
      impact: "+6 Protection Score",
    },
  };

  const recommendations: Recommendation[] = gapOrder
    .filter((g) => g.deficit > 0.2)
    .slice(0, 4)
    .map((g, i) => ({ priority: i + 1, ...recMap[g.c.key] }));

  return { overall, categories, missing, recommendations };
}
