import { Languages } from "lucide-react";
import { useUser, updateUser } from "@/lib/user-store";
import { LANGUAGES, type Lang } from "@/lib/i18n";

export function LanguageSwitcher() {
  const user = useUser();
  const current = (user?.language as Lang) ?? "English";
  return (
    <label className="hidden sm:inline-flex items-center gap-2 rounded-xl border bg-card px-2.5 py-2 text-xs font-medium shadow-soft cursor-pointer">
      <Languages className="size-3.5 text-primary" />
      <select
        value={current}
        onChange={(e) => updateUser({ language: e.target.value as Lang })}
        className="bg-transparent outline-none text-xs font-medium"
        aria-label="Language"
      >
        {LANGUAGES.map((l) => (
          <option key={l} value={l}>
            {l}
          </option>
        ))}
      </select>
    </label>
  );
}
