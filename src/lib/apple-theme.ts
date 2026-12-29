import { useEffect, useState } from "react";

export type AppleAppearance = "system" | "light" | "dark";

const STORAGE_KEY = "focli-appearance";

function isAppearance(value: unknown): value is AppleAppearance {
  return value === "system" || value === "light" || value === "dark";
}

export function readStoredAppearance(): AppleAppearance {
  if (typeof window === "undefined") return "system";
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return isAppearance(raw) ? raw : "system";
  } catch {
    return "system";
  }
}

export function resolveDark(appearance: AppleAppearance): boolean {
  if (appearance === "dark") return true;
  if (appearance === "light") return false;
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyAppleAppearance(appearance: AppleAppearance): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const dark = resolveDark(appearance);
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", appearance === "light");
  root.dataset["appearance"] = appearance;
}

export function useAppleAppearance() {
  // First render matches SSR. The inline head script already painted the saved theme.
  const [appearance, setAppearanceState] = useState<AppleAppearance>("system");
  const [isDark, setIsDark] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setAppearanceState(readStoredAppearance());
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    applyAppleAppearance(appearance);
    setIsDark(resolveDark(appearance));
    if (appearance !== "system" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const onChange = () => {
      applyAppleAppearance("system");
      setIsDark(mq.matches);
    };
    mq.addEventListener?.("change", onChange);
    return () => mq.removeEventListener?.("change", onChange);
  }, [appearance, ready]);

  function setAppearance(next: AppleAppearance) {
    setAppearanceState(next);
    applyAppleAppearance(next);
    setIsDark(resolveDark(next));
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch {
      /* ignore private-browsing storage denials */
    }
  }

  function cycleAppearance() {
    const next: AppleAppearance = isDark ? "light" : "dark";
    setAppearance(next);
  }

  return { appearance, isDark, setAppearance, cycleAppearance };
}

export const APPLE_APPEARANCE_INIT_SCRIPT = `(function(){try{var a=localStorage.getItem('${STORAGE_KEY}')||'system';var r=document.documentElement;var d=a==='dark'||(a==='system'&&window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches);r.classList.toggle('dark',!!d);r.classList.toggle('light',a==='light');r.dataset.appearance=a;}catch(e){}})();`;
