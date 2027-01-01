import { Link, useLocation, useNavigate } from "@tanstack/react-router";
import { Menu, Moon, Sun, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { FocliLogo } from "@/components/site/FocliLogo";
import { useAppleAppearance } from "@/lib/apple-theme";
import { useVolta } from "@/lib/volta-store";

const NAV_ITEMS = [
  { to: "/hoje", label: "Hoje" },
  { to: "/questoes", label: "Questões" },
  { to: "/materiais", label: "Materiais" },
  { to: "/premium", label: "Focli Plus" },
] as const;

function isActivePath(pathname: string, to: (typeof NAV_ITEMS)[number]["to"]) {
  if (to === "/materiais") return pathname === "/materiais" || pathname.startsWith("/materiais/");
  return pathname === to;
}

function desktopNavClass(active: boolean) {
  return (
    "inline-flex min-h-9 items-center rounded-full px-3.5 text-[0.875rem] tracking-[-0.01em] transition-all duration-150 " +
    (active
      ? "bg-[var(--apple-surface)] font-semibold text-[var(--apple-blue-text)] shadow-[0_1px_4px_rgba(0,0,0,0.08),0_0_0_0.5px_var(--apple-separator)]"
      : "font-medium text-muted-foreground hover:text-foreground")
  );
}

function mobileNavClass(active: boolean) {
  return (
    "flex min-h-11 items-center rounded-xl px-3.5 text-[0.9375rem] tracking-[-0.01em] transition-colors " +
    (active
      ? "bg-[var(--apple-blue-tint)] font-semibold text-[var(--apple-blue-text)]"
      : "font-medium text-foreground hover:bg-[var(--apple-fill)]")
  );
}

export function SiteHeader() {
  const { mode, state, signOut } = useVolta();
  const { isDark, cycleAppearance } = useAppleAppearance();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const accountButton = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const accountId = useId();
  const loggedIn = mode === "user";
  const name = loggedIn ? state.profile.display_name || "Você" : "";
  const initial = (name || "V").charAt(0).toUpperCase();

  useEffect(() => {
    if (typeof window === "undefined") return;
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setAccountOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen && !accountOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (menuOpen) {
        setMenuOpen(false);
        menuButton.current?.focus();
      }
      if (accountOpen) {
        setAccountOpen(false);
        accountButton.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen, accountOpen]);

  function renderLinks(mobile = false) {
    return NAV_ITEMS.map(({ to, label }) => {
      const active = isActivePath(pathname, to);
      return (
        <Link
          key={to}
          to={to}
          className={mobile ? mobileNavClass(active) : desktopNavClass(active)}
          aria-current={active ? "page" : undefined}
          onClick={() => setMenuOpen(false)}
        >
          {label}
        </Link>
      );
    });
  }

  return (
    <header className="sticky top-0 z-30 px-3 pt-[calc(0.65rem+env(safe-area-inset-top))] sm:px-5">
      <div
        data-scrolled={scrolled ? "true" : "false"}
        className="focli-nav-pill mx-auto flex min-h-[3.5rem] max-w-[1180px] items-center justify-between gap-2.5 px-3 py-1.5 sm:gap-3 sm:px-4"
      >
        <FocliLogo />

        <nav
          aria-label="Navegação do site"
          className="hidden items-center gap-0.5 rounded-full bg-[var(--apple-fill)] p-1 md:flex"
        >
          {renderLinks(false)}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={cycleAppearance}
            aria-label={isDark ? "Mudar para aparência clara" : "Mudar para aparência escura"}
            title={isDark ? "Aparência clara" : "Aparência escura"}
            className="grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full bg-[var(--apple-fill)] text-foreground transition-colors hover:bg-[var(--apple-fill-secondary)]"
          >
            {isDark ? (
              <Sun size={18} strokeWidth={1.75} aria-hidden />
            ) : (
              <Moon size={18} strokeWidth={1.75} aria-hidden />
            )}
          </button>

          {loggedIn ? (
            <div className="relative shrink-0">
              <button
                ref={accountButton}
                type="button"
                aria-label="Menu da conta"
                aria-expanded={accountOpen}
                aria-controls={accountId}
                aria-haspopup="menu"
                className="grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full bg-[var(--apple-blue-tint)] text-sm font-semibold text-[var(--apple-blue-text)] ring-1 ring-[var(--apple-separator)] transition-transform active:scale-95"
                onClick={() => setAccountOpen((open) => !open)}
              >
                {initial}
              </button>
              {accountOpen && (
                <div
                  id={accountId}
                  role="menu"
                  className="apple-glass-sheet absolute right-0 mt-2.5 min-w-48 rounded-2xl p-2"
                >
                  <p className="truncate px-3 py-1.5 text-xs font-medium text-muted-foreground">
                    {name}
                  </p>
                  <div className="my-1 h-px bg-[var(--apple-separator)]" />
                  <button
                    type="button"
                    role="menuitem"
                    className="flex min-h-11 w-full items-center rounded-xl px-3 text-sm font-semibold text-[var(--apple-red)] transition-colors hover:bg-[var(--apple-red-tint)]"
                    onClick={async () => {
                      setAccountOpen(false);
                      await signOut();
                      void navigate({ to: "/" });
                    }}
                  >
                    Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/entrar"
              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-full bg-[var(--apple-blue)] px-4.5 text-sm font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_-6px_rgba(0,122,255,0.55)] transition-colors hover:bg-[var(--apple-blue-hover)]"
            >
              Entrar
            </Link>
          )}

          <button
            ref={menuButton}
            type="button"
            className="grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-full bg-[var(--apple-fill)] text-foreground transition-colors hover:bg-[var(--apple-fill-secondary)] md:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X size={20} strokeWidth={1.75} aria-hidden />
            ) : (
              <Menu size={20} strokeWidth={1.75} aria-hidden />
            )}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mx-auto max-w-[1180px] pt-2 md:hidden">
          <nav
            id={menuId}
            aria-label="Navegação do site"
            className="apple-glass-sheet flex flex-col gap-1 rounded-2xl p-2"
          >
            {renderLinks(true)}
          </nav>
        </div>
      )}
    </header>
  );
}
