import { Link, useLocation } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  CalendarRange,
  Compass,
  Home,
  ListChecks,
  Sparkles,
  Trophy,
} from "lucide-react";

const STUDY_ITEMS = [
  { to: "/hoje", label: "Hoje", icon: Home },
  { to: "/questoes", label: "Questões", icon: ListChecks },
  { to: "/caderno-de-erros", label: "Caderno de Erros", icon: BookOpen },
  { to: "/progresso-enem", label: "Progresso", icon: BarChart3 },
] as const;

const EXPLORE_ITEMS = [
  { to: "/arena", label: "Arena", icon: Trophy },
  { to: "/plano-de-estudos-enem", label: "Plano de Estudos", icon: CalendarRange },
  { to: "/jornadas", label: "Jornadas", icon: Compass },
  { to: "/mascote", label: "Mascote", icon: Sparkles },
] as const;

type AppRoute =
  | (typeof STUDY_ITEMS)[number]["to"]
  | (typeof EXPLORE_ITEMS)[number]["to"];

function isActivePath(pathname: string, to: AppRoute) {
  if (to === "/progresso-enem") return pathname === "/progresso-enem" || pathname === "/progresso";
  return pathname === to;
}

export function AppSubNav() {
  const { pathname } = useLocation();

  function renderItem(
    item: { readonly to: AppRoute; readonly label: string; readonly icon: typeof Home },
  ) {
    const active = isActivePath(pathname, item.to);
    const Icon = item.icon;
    return (
      <Link
        key={item.to}
        to={item.to}
        aria-current={active ? "page" : undefined}
        className={
          "inline-flex min-h-10 shrink-0 items-center gap-2.5 rounded-full px-3.5 text-[0.875rem] tracking-[-0.01em] transition-all duration-150 lg:w-full lg:rounded-xl lg:px-3 " +
          (active
            ? "bg-[var(--apple-blue-tint)] font-semibold text-[var(--apple-blue-text)]"
            : "font-medium text-muted-foreground hover:bg-[var(--apple-fill)] hover:text-foreground")
        }
      >
        <Icon
          size={17}
          strokeWidth={active ? 2 : 1.75}
          className="shrink-0"
          aria-hidden
        />
        <span className="truncate">{item.label}</span>
      </Link>
    );
  }

  return (
    <nav
      aria-label="Áreas do app"
      className="apple-glass-pill mx-auto flex max-w-full items-center gap-1 overflow-x-auto rounded-full p-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden lg:block lg:w-full lg:space-y-4 lg:overflow-visible lg:rounded-[24px] lg:p-3"
    >
      <div className="flex shrink-0 items-center gap-1 lg:flex-col lg:items-stretch lg:gap-0.5">
        <p className="hidden px-3 pb-1 pt-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)] lg:block">
          Estudo
        </p>
        {STUDY_ITEMS.map(renderItem)}
      </div>

      <div
        className="mx-1 h-5 w-px shrink-0 bg-[var(--apple-separator)] lg:mx-0 lg:h-px lg:w-full"
        aria-hidden
      />

      <div className="flex shrink-0 items-center gap-1 lg:flex-col lg:items-stretch lg:gap-0.5">
        <p className="hidden px-3 pb-1 pt-0.5 text-[0.6875rem] font-semibold uppercase tracking-[0.08em] text-[var(--apple-label-tertiary)] lg:block">
          Explorar
        </p>
        {EXPLORE_ITEMS.map(renderItem)}
      </div>
    </nav>
  );
}
