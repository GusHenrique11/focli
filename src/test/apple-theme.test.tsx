import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  applyAppleAppearance,
  readStoredAppearance,
  resolveDark,
  useAppleAppearance,
} from "@/lib/apple-theme";

function AppearanceProbe() {
  const { appearance, isDark, cycleAppearance } = useAppleAppearance();
  return (
    <button type="button" onClick={cycleAppearance}>
      {appearance}:{isDark ? "dark" : "light"}
    </button>
  );
}

function mockPrefersDark(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: (query: string) => ({
      matches: query.includes("prefers-color-scheme: dark") ? matches : false,
      media: query,
      onchange: null,
      addListener: () => {},
      removeListener: () => {},
      addEventListener: () => {},
      removeEventListener: () => {},
      dispatchEvent: () => {},
    }),
  });
}

describe("apple-theme", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark", "light");
    delete document.documentElement.dataset["appearance"];
  });

  afterEach(() => {
    cleanup();
    document.documentElement.classList.remove("dark", "light");
    delete document.documentElement.dataset["appearance"];
    mockPrefersDark(false);
    vi.restoreAllMocks();
  });

  it("defaults to system appearance and ignores unknown stored values", () => {
    expect(readStoredAppearance()).toBe("system");
    window.localStorage.setItem("focli-appearance", "sepia");
    expect(readStoredAppearance()).toBe("system");
  });

  it("applies dark and light root classes explicitly", () => {
    applyAppleAppearance("dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    expect(document.documentElement.classList.contains("light")).toBe(false);
    expect(document.documentElement.dataset["appearance"]).toBe("dark");
    expect(resolveDark("dark")).toBe(true);

    applyAppleAppearance("light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(document.documentElement.classList.contains("light")).toBe(true);
    expect(document.documentElement.dataset["appearance"]).toBe("light");
    expect(resolveDark("light")).toBe(false);
  });

  it("keeps the first client render aligned with SSR, then syncs a saved dark preference", () => {
    window.localStorage.setItem("focli-appearance", "dark");
    const first: string[] = [];
    function Probe() {
      const { isDark } = useAppleAppearance();
      first.push(isDark ? "dark" : "light");
      return null;
    }
    render(<Probe />);
    expect(first[0]).toBe("light");
    cleanup();

    render(<AppearanceProbe />);
    expect(screen.getByRole("button")).toHaveTextContent("dark:dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("light:light");
    expect(document.documentElement.classList.contains("dark")).toBe(false);
    expect(window.localStorage.getItem("focli-appearance")).toBe("light");
  });

  it("syncs OS dark mode when no preference is saved and keeps the toggle in sync", () => {
    mockPrefersDark(true);
    const first: string[] = [];
    function Probe() {
      const { isDark } = useAppleAppearance();
      first.push(isDark ? "dark" : "light");
      return null;
    }
    render(<Probe />);
    expect(first[0]).toBe("light");
    cleanup();

    render(<AppearanceProbe />);
    expect(screen.getByRole("button")).toHaveTextContent("system:dark");
    expect(document.documentElement.classList.contains("dark")).toBe(true);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toHaveTextContent("light:light");
    expect(window.localStorage.getItem("focli-appearance")).toBe("light");
  });
});
