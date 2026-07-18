// GigGuard AI profile store — backed by localStorage.
// Auth is handled by Firebase.
import { useSyncExternalStore } from "react";
import { auth, onAuthChange, signOut as firebaseSignOut } from "@/lib/firebase";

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
  password?: string;
  createdAt?: string;
}

const STORAGE_KEY = "gigguard_profile";

const listeners = new Set<() => void>();
let cache: UserProfile | null = null;
let loaded = false;

function emit() {
  listeners.forEach((l) => l());
}

function readFromStorage(uid: string): UserProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(`${STORAGE_KEY}_${uid}`);
    if (raw) return JSON.parse(raw);
  } catch {}
  return null;
}

function writeToStorage(profile: UserProfile) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(`${STORAGE_KEY}_${profile.id}`, JSON.stringify(profile));
  } catch {}
}

function removeFromStorage(uid: string) {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(`${STORAGE_KEY}_${uid}`);
  } catch {}
}

export async function loadProfile(): Promise<UserProfile | null> {
  const user = auth.currentUser;
  if (!user) {
    cache = null;
    loaded = true;
    emit();
    return null;
  }
  cache = readFromStorage(user.uid);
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
    const user = auth.currentUser;
    if (user) removeFromStorage(user.uid);
    await firebaseSignOut();
    cache = null;
    emit();
    return;
  }
  writeToStorage(u);
  cache = u;
  emit();
}

export async function updateUser(patch: Partial<UserProfile>): Promise<void> {
  const user = auth.currentUser;
  if (!cache) {
    if (!user) return;
    // No existing profile — create one with the patch
    const newProfile: UserProfile = {
      id: user.uid,
      email: user.email || "",
      name: user.displayName || "",
      age: 0,
      phone: "",
      city: "",
      platform: "Swiggy",
      monthlyIncome: 0,
      ...patch,
    };
    writeToStorage(newProfile);
    cache = newProfile;
    emit();
    return;
  }
  const next = { ...cache, ...patch };
  cache = next;
  writeToStorage(next);
  emit();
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

// Wire up Firebase auth state listener — reload profile on sign-in/out.
if (typeof window !== "undefined") {
  onAuthChange((user) => {
    if (user) {
      void loadProfile();
    } else {
      cache = null;
      loaded = true;
      emit();
    }
  });
}
