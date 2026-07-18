// Local wallet state — daily savings jar, persisted per user in localStorage.
// Real UPI auto-debit isn't feasible in a demo; we simulate the daily accrual.
import { useSyncExternalStore } from "react";

export interface WalletState {
  dailyAmount: number; // ₹ set aside per day
  balance: number; // accumulated ₹
  monthlyPremium: number; // target ₹ per month
  lastAccrualDate: string; // ISO date (YYYY-MM-DD)
  history: { date: string; type: "accrual" | "payment"; amount: number }[];
}

const listeners = new Set<() => void>();
const cache = new Map<string, WalletState>();

function key(uid: string) {
  return `gigguard.wallet.${uid}`;
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}
function daysBetween(a: string, b: string): number {
  const ms = new Date(b).getTime() - new Date(a).getTime();
  return Math.max(0, Math.floor(ms / 86400000));
}

function defaults(monthlyPremium = 436): WalletState {
  return {
    dailyAmount: Math.max(1, Math.round(monthlyPremium / 30)),
    balance: 0,
    monthlyPremium,
    lastAccrualDate: today(),
    history: [],
  };
}

export function loadWallet(uid: string): WalletState {
  if (cache.has(uid)) return cache.get(uid)!;
  if (typeof window === "undefined") return defaults();
  try {
    const raw = localStorage.getItem(key(uid));
    const w = raw ? (JSON.parse(raw) as WalletState) : defaults();
    // Catch up any missed daily accruals
    const missed = daysBetween(w.lastAccrualDate, today());
    if (missed > 0) {
      const add = missed * w.dailyAmount;
      w.balance += add;
      w.history.unshift({ date: today(), type: "accrual", amount: add });
      w.lastAccrualDate = today();
      localStorage.setItem(key(uid), JSON.stringify(w));
    }
    cache.set(uid, w);
    return w;
  } catch {
    return defaults();
  }
}

function save(uid: string, w: WalletState) {
  cache.set(uid, w);
  if (typeof window !== "undefined") localStorage.setItem(key(uid), JSON.stringify(w));
  listeners.forEach((l) => l());
}

export function useWallet(uid: string | undefined): WalletState {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => (uid ? loadWallet(uid) : defaults()),
    () => defaults(),
  );
}

export function updateWallet(uid: string, patch: Partial<WalletState>) {
  const w = { ...loadWallet(uid), ...patch };
  save(uid, w);
}

export function payPremium(uid: string) {
  const w = loadWallet(uid);
  if (w.balance < w.monthlyPremium) return { ok: false as const, reason: "Insufficient balance" };
  w.balance -= w.monthlyPremium;
  w.history.unshift({ date: today(), type: "payment", amount: w.monthlyPremium });
  save(uid, w);
  return { ok: true as const };
}

export function nextPaymentInDays(w: WalletState): number {
  if (w.dailyAmount <= 0) return 30;
  const remaining = Math.max(0, w.monthlyPremium - w.balance);
  return Math.ceil(remaining / w.dailyAmount);
}
