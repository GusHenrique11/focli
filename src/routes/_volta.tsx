import { createFileRoute, Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import {
  BarChart3,
  BookMarked,
  BookOpen,
  CalendarRange,
  Compass,
  Crown,
  Home,
  ListChecks,
  MoreHorizontal,
  Sparkles,
  Trophy,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { PracticeProvider } from "@/components/enem/PracticeContext";
import { AppSubNav } from "@/components/site/AppSubNav";
import { SiteHeader } from "@/components/site/SiteHeader";
import { useVolta } from "@/lib/volta-store";
import "@/components/enem/study.css";

export const Route = createFileRoute("/_volta")({
  staticData: { sitemap: false },
  component: AppShell,
});

const PRIMARY = [
  { to: "/hoje", label: "Hoje", short: "Hoje", icon: Home },
  { to: "/questoes", label: "Questões", short: "Questões", icon: ListChecks },
  { to: "/caderno-de-erros", label: "Caderno de Erros", short: "Erros", icon: BookOpen },
  { to: "/progresso-enem", label: "Progresso", icon: BarChart3 },
] as const;

const SUPPORT = [
  { to: "/materiais", label: "Materiais", icon: BookMarked },
  { to: "/plano-de-estudos-enem", label: "Plano de estudos", icon: CalendarRange },
  { to: "/arena", label: "Arena", icon: Trophy },
  { to: "/jornadas", label: "Jornadas", icon: Compass },
  { to: "/mascote", label: "Mascote", icon: Sparkles },
  { to: "/premium", label: "Upgrade / Plus", icon: Crown },
] as const;

const MOBILE_PRIMARY = PRIMARY.filter((item) => item.to !== "/progresso-enem");
const MOBILE_MORE = [
  { to: "/progresso-enem", label: "Progresso", icon: BarChart3 },
  ...SUPPORT,
] as const;

const GATED_PATHS = new Set<string>([
  ...PRIMARY.map((item) => item.to),
  "/arena",
  "/rotina",
  "/progresso",
  "/jornadas",
  "/mascote",
]);
const ALLOWED_DIRECT_ORIGINS = ["ig_bio"] as const;

const ACTIVE_TAB = {
  className: "bg-[var(--apple-blue-tint)] font-semibold !text-[var(--apple-blue-text)]",
  "aria-current": "page" as const,
};

function AppShell() {
  const {
    mode,
    session,
    isPremium,
    premiumError,
    dataError,
    refreshData,
    enemPractice,
    startGuest,
  } = useVolta();
  const navigate = useNavigate();
  const { pathname, search } = useLocation();
  const [moreOpen, setMoreOpen] = useState(false);
  const moreButton = useRef<HTMLButtonElement>(null);
  const privatePage = GATED_PATHS.has(pathname);
  const directMission =
    pathname === "/questoes" &&
    typeof search === "object" &&
    search !== null &&
    "sessao" in search &&
    (search as { sessao?: unknown }).sessao === "missao";
  const rawOrigin =
    typeof search === "object" && search !== null && "origem" in search
      ? (search as { origem?: unknown }).origem
      : undefined;
  const directOrigin =
    typeof rawOrigin === "string" &&
    (ALLOWED_DIRECT_ORIGINS as readonly string[]).includes(rawOrigin)
      ? rawOrigin
      : "link_direto";
  const owner =
    mode === "user" && session
      ? "user:" + session.user.id
      : mode === "guest"
        ? "guest"
        : "unavailable";
  const hasPlus = mode === "user" && Boolean(session) && isPremium && !premiumError;
  const moreActive = MOBILE_MORE.some(({ to }) => to === pathname);

  useEffect(() => {
    setMoreOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (mode !== "none" || !privatePage || dataError) return;
    if (directMission) {
      startGuest({ origin: directOrigin });
      return;
    }
    void navigate({ to: "/entrar" });
  }, [mode, privatePage, dataError, directMission, directOrigin, navigate, startGuest]);

  function retryData() {
    void refreshData();
  }

  if (privatePage && (mode === "loading" || mode === "none")) {
    return (
      <main
        id="conteudo-principal"
        tabIndex={-1}
        className="enem-shell grid min-h-dvh place-items-center p-5"
      >
        {dataError ? (
          <div role="alert" className="enem-card max-w-md p-6 text-center">
            <p className="text-sm text-muted-foreground">{dataError}</p>
            <button
              type="button"
              className="enem-button enem-button-secondary mt-4"
              onClick={retryData}
            >
              Tentar novamente
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-3">
            <span
              className="size-8 animate-spin rounded-full border-2 border-primary border-t-transparent motion-reduce:animate-none"
              aria-hidden
            />
            <p role="status" className="text-sm text-muted-foreground">
              Carregando...
            </p>
          </div>
        )}
      </main>
    );
  }

  return (
    <div className="enem-shell min-h-dvh">
      <SiteHeader />

      {/* Adaptive 3-Device Shell:
          - iPhone (< md): Full-bleed inset grouped content + iOS 26 floating Liquid Glass bottom tab bar
          - iPad (md..lg): Floating iPadOS Liquid Glass pill sub-nav + spacious 2-column content canvas
          - Mac (>= lg): Translucent macOS Source List sidebar + wide split content workspace */}
      <div className="mx-auto max-w-[1440px] pb-[calc(6.5rem+env(safe-area-inset-bottom))] md:px-6 md:pb-10 md:pt-5 lg:grid lg:grid-cols-[248px_minmax(0,1fr)] lg:items-start lg:gap-7 lg:px-8 lg:py-7">
        <div className="hidden md:mb-6 md:flex md:justify-center lg:sticky lg:top-[5.25rem] lg:mb-0 lg:block">
          <AppSubNav />
        </div>

        <main
          id="conteudo-principal"
          tabIndex={-1}
          className="min-w-0 px-4 py-5 sm:px-6 md:px-0 md:py-0"
        >
          {privatePage && dataError && (
            <div role="alert" className="enem-card mb-5 p-4 text-sm text-muted-foreground">
              {dataError}{" "}
              <button
                type="button"
                className="enem-link min-h-11 text-foreground"
                onClick={retryData}
              >
                Tentar novamente
              </button>
            </div>
          )}
          {/* Keep context while the departing Outlet outlives a location change. */}
          <PracticeProvider
            key={owner}
            owner={owner}
            hasPlus={hasPlus}
            remote={mode === "user" ? enemPractice : null}
          >
            <Outlet />
          </PracticeProvider>
        </main>
      </div>

      {/* iOS 26 Floating Liquid Glass Capsule Tab Bar & More Sheet */}
      {moreOpen && (
        <div
          className="fixed inset-0 z-20 bg-black/20 backdrop-blur-[2px] md:hidden"
          aria-hidden
          onClick={() => setMoreOpen(false)}
        />
      )}
      <nav
        aria-label="Navegação principal"
        className="fixed inset-x-3 bottom-[max(0.75rem,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md md:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape" && moreOpen) {
            setMoreOpen(false);
            moreButton.current?.focus();
          }
        }}
      >
        <div
          id="mobile-more-pages"
          hidden={!moreOpen}
          className="apple-glass-sheet absolute inset-x-0 bottom-[calc(100%+0.625rem)] max-h-[58dvh] overflow-y-auto rounded-[24px] p-3"
        >
          <p className="px-2 pb-2 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)]">
            Mais no Focli
          </p>
          <div className="grid grid-cols-2 gap-2">
            {MOBILE_MORE.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                onClick={(event) => {
                  setMoreOpen(false);
                  if (event.detail === 0) moreButton.current?.focus();
                }}
                className="flex min-h-11 min-w-0 items-center gap-2 rounded-2xl bg-[var(--apple-fill)] px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:bg-[var(--apple-fill-secondary)]"
                activeProps={ACTIVE_TAB}
              >
                <Icon size={16} strokeWidth={1.75} className="shrink-0" aria-hidden />
                <span className="truncate">{label}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="apple-glass-pill grid grid-cols-4 gap-1 rounded-[28px] p-1.5">
          {MOBILE_PRIMARY.map(({ to, short, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={() => setMoreOpen(false)}
              className="flex min-h-12 min-w-0 flex-col items-center justify-center gap-0.5 rounded-[22px] px-1 text-[0.6875rem] font-medium text-muted-foreground transition-all active:scale-95"
              activeProps={ACTIVE_TAB}
            >
              <Icon className="size-5 shrink-0" strokeWidth={1.75} aria-hidden />
              <span className="truncate">{short}</span>
            </Link>
          ))}
          <button
            ref={moreButton}
            type="button"
            aria-expanded={moreOpen}
            aria-controls="mobile-more-pages"
            onClick={() => setMoreOpen((open) => !open)}
            className={
              "flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-[22px] px-1 text-[0.6875rem] transition-all active:scale-95 " +
              (moreOpen || moreActive
                ? "bg-[var(--apple-blue-tint)] font-semibold text-[var(--apple-blue-text)]"
                : "font-medium text-muted-foreground")
            }
          >
            <MoreHorizontal className="size-5" strokeWidth={1.75} aria-hidden />
            <span>Mais</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
