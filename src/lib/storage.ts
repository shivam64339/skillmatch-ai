import { useEffect, useState } from "react";

/**
 * useState persisted to localStorage. All SkillMatch AI data stays in the
 * student's own browser — there is no backend and nothing is uploaded.
 */
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = window.localStorage.getItem(key);
      return raw !== null ? (JSON.parse(raw) as T) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage full or unavailable (private mode): keep working in-memory.
    }
  }, [key, value]);

  return [value, setValue] as const;
}
