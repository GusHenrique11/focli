import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  applyAppleAppearance,
  readStoredAppearance,
  resolveDark,
} from "@/lib/apple-theme";

describe("apple-theme", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.classList.remove("dark", "light");
    delete document.documentElement.dataset["appearance"];
  });

  afterEach(() => {
    document.documentElement.classList.remove("dark", "light");
    delete document.documentElement.dataset["appearance"];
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
});
