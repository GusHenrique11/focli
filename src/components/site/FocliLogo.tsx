import { Link } from "@tanstack/react-router";

export function FocliLogo() {
  return (
    <Link
      to="/"
      aria-label="Página inicial do Focli"
      className="group inline-flex min-h-11 items-center gap-2.5 text-foreground"
    >
      <span
        className="grid size-9 shrink-0 place-items-center rounded-[11px] border border-[var(--apple-separator)] bg-gradient-to-b from-white to-[#eef1f8] shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_2px_8px_-2px_rgba(0,0,0,0.14)] transition-transform duration-200 group-hover:scale-[1.03] dark:from-[#2c2c30] dark:to-[#1c1c1e] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_4px_12px_-3px_rgba(0,0,0,0.6)]"
        aria-hidden
      >
        <img
          src="/favicon.svg"
          alt=""
          width={64}
          height={96}
          fetchPriority="high"
          className="h-6 w-auto shrink-0 dark:invert"
        />
      </span>
      <span className="font-display text-[1.28rem] font-semibold leading-none tracking-[-0.035em]">
        Focli
      </span>
    </Link>
  );
}
