import { Link } from "@tanstack/react-router";
import { FocliLogo } from "@/components/site/FocliLogo";

const NAV_ITEMS = [
  { to: "/hoje", label: "Hoje" },
  { to: "/questoes", label: "Questões" },
  { to: "/materiais", label: "Materiais" },
  { to: "/premium", label: "Focli Plus" },
] as const;

export function PublicSiteHeader() {
  return (
    <header className="apple-glass sticky top-0 z-30 border-b pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex min-h-[3.75rem] max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6 lg:px-8">
        <FocliLogo />
        <nav
          aria-label="Navegação do site"
          className="flex flex-wrap items-center gap-1.5 sm:gap-2"
        >
          <div className="flex flex-wrap items-center gap-0.5 rounded-full bg-[var(--apple-fill)] p-1">
            {NAV_ITEMS.map(({ to, label }) => (
              <Link
                key={to}
                to={to}
                className="inline-flex min-h-9 items-center rounded-full px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                {label}
              </Link>
            ))}
          </div>
          <Link
            to="/entrar"
            className="inline-flex min-h-11 items-center rounded-full bg-[var(--apple-blue)] px-4.5 text-sm font-semibold text-white transition-colors hover:bg-[var(--apple-blue-hover)]"
          >
            Entrar
          </Link>
        </nav>
      </div>
    </header>
  );
}
