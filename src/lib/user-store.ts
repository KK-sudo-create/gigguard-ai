// GigGuard AI profile store — backed by Supabase profiles table.
// Preserves the useUser/updateUser/setUser/getUser API used across the app.
import { useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";

export type Platform = "Swiggy" | "Zomato" | "Blinkit" | "Rapido" | "Uber" | "Ola" | "Other";
export type Language = "English" | "Hindi" | "Tamil" | "Kannada" | "Telugu" | "Bengali";

export interface UserProfile {
  id: string;
  email: string;
  name: string;
  age: number;
  phone: string;
  city: string;
  platform: Platform;
  monthlyIncome: number;
  maritalStatus?: "single" | "married";
  dependents?: number;
  savings?: number;
  loans?: number;
  hasHealthInsurance?: boolean;
  hasAccidentInsurance?: boolean;
  workingHoursPerDay?: number;
  employmentType?: "full-time" | "part-time";
  language?: Language;
  emergencyFund?: number;
  savingsGoal?: number;
  onboarded?: boolean;
  // legacy fields (unused, kept for compatibility)
  password?: string;
  createdAt?: string;
}

/* eslint-disable @typescript-eslint/no-explicit-any */

const listeners = new Set<() => void>();
let cache: UserProfile | null = null;
let loaded = false;

function fromRow(row: any): UserProfile {
  return {
    id: row.id,
    email: row.email ?? "",
    name: row.name ?? "",
    age: row.age ?? 0,
    phone: row.phone ?? "",
    city: row.city ?? "",
    platform: (row.platform as Platform) ?? "Swiggy",
    monthlyIncome: Number(row.monthly_income ?? 0),
    maritalStatus: row.marital_status ?? undefined,
    dependents: row.dependents ?? 0,
    savings: Number(row.savings ?? 0),
    loans: Number(row.loans ?? 0),
    hasHealthInsurance: !!row.has_health_insurance,
    hasAccidentInsurance: !!row.has_accident_insurance,
    workingHoursPerDay: row.working_hours_per_day ?? 8,
    employmentType: row.employment_type ?? "full-time",
    language: (row.language as Language) ?? "English",
    emergencyFund: Number(row.emergency_fund ?? 0),
    savingsGoal: Number(row.savings_goal ?? 0),
    onboarded: !!row.onboarded,
  };
}

function toRow(p: Partial<UserProfile>): Record<string, unknown> {
  const r: Record<string, unknown> = {};
  if (p.email !== undefined) r.email = p.email;
  if (p.name !== undefined) r.name = p.name;
  if (p.age !== undefined) r.age = p.age;
  if (p.phone !== undefined) r.phone = p.phone;
  if (p.city !== undefined) r.city = p.city;
  if (p.platform !== undefined) r.platform = p.platform;
  if (p.monthlyIncome !== undefined) r.monthly_income = p.monthlyIncome;
  if (p.maritalStatus !== undefined) r.marital_status = p.maritalStatus;
  if (p.dependents !== undefined) r.dependents = p.dependents;
  if (p.savings !== undefined) r.savings = p.savings;
  if (p.loans !== undefined) r.loans = p.loans;
  if (p.hasHealthInsurance !== undefined) r.has_health_insurance = p.hasHealthInsurance;
  if (p.hasAccidentInsurance !== undefined) r.has_accident_insurance = p.hasAccidentInsurance;
  if (p.workingHoursPerDay !== undefined) r.working_hours_per_day = p.workingHoursPerDay;
  if (p.employmentType !== undefined) r.employment_type = p.employmentType;
  if (p.language !== undefined) r.language = p.language;
  if (p.emergencyFund !== undefined) r.emergency_fund = p.emergencyFund;
  if (p.savingsGoal !== undefined) r.savings_goal = p.savingsGoal;
  if (p.onboarded !== undefined) r.onboarded = p.onboarded;
  return r;
}

function emit() {
  listeners.forEach((l) => l());
}

export async function loadProfile(): Promise<UserProfile | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    cache = null;
    loaded = true;
    emit();
    return null;
  }
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();
  if (error) {
    console.error("loadProfile", error);
    cache = null;
    loaded = true;
    emit();
    return null;
  }
  cache = data ? fromRow(data) : null;
  loaded = true;
  emit();
  return cache;
}

export function getUser(): UserProfile | null {
  return cache;
}

export function isProfileLoaded(): boolean {
  return loaded;
}

export async function setUser(u: UserProfile | null): Promise<void> {
  if (u === null) {
    await supabase.auth.signOut();
    cache = null;
    emit();
    return;
  }
  const payload = { id: u.id, ...toRow(u) } as any;
  const { error } = await supabase.from("profiles").upsert(payload);
  if (error) console.error("setUser upsert", error);
  cache = u;
  emit();
}

export async function updateUser(patch: Partial<UserProfile>): Promise<void> {
  const patchRow = toRow(patch) as any;
  if (!cache) {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;
    const { error } = await supabase.from("profiles").update(patchRow).eq("id", user.id);
    if (error) console.error("updateUser", error);
    await loadProfile();
    return;
  }
  const next = { ...cache, ...patch };
  cache = next;
  emit();
  const { error } = await supabase.from("profiles").update(patchRow).eq("id", cache.id);
  if (error) console.error("updateUser", error);
}

export function useUser(): UserProfile | null {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    () => cache,
    () => null,
  );
}

// Wire up auth change subscription — reload profile on sign-in/out.
if (typeof window !== "undefined") {
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_IN" || event === "USER_UPDATED" || event === "INITIAL_SESSION") {
      void loadProfile();
    } else if (event === "SIGNED_OUT") {
      cache = null;
      loaded = true;
      emit();
    }
  });
  // Initial load
  void loadProfile();
}
