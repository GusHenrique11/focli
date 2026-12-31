import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Check, ChevronDown, Lock } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { StackToFive } from "@/components/enem/StackToFive";
import { HOME_FAQ } from "@/lib/faq";
import { useVolta } from "@/lib/volta-store";

const HERO_WORDS = [
  { text: "5", delay: "0ms" },
  { text: "questões", delay: "35ms" },
  { text: "do", delay: "70ms" },
  { text: "ENEM", delay: "105ms" },
  { text: "em", delay: "140ms" },
  { text: "~10", delay: "175ms" },
  { text: "min", delay: "205ms" },
] as const;

const FACT_CHIPS = [
  "3.100+ questões oficiais",
  "Provas oficiais do Inep",
  "Gabarito na hora",
  "PPL e 2ª aplicação",
] as const;

const WORKBOOKS = [
  {
    name: "Matemática",
    day: "2º dia",
    subjects: "Funções, geometria, escala e probabilidade direto das provas oficiais.",
    bg: "linear-gradient(155deg, #C8281D 0%, #9E1B12 100%)",
    accent: "#FF5A4E",
    textClass: "text-white",
    subClass: "text-white/95",
    tagClass: "bg-black/25 text-white",
  },
  {
    name: "Ciências da Natureza",
    day: "2º dia",
    subjects: "Física, Química e Biologia no formato contextualizado do Inep.",
    bg: "linear-gradient(155deg, #0B727D 0%, #075760 100%)",
    accent: "#0FA3B1",
    textClass: "text-white",
    subClass: "text-white/95",
    tagClass: "bg-black/25 text-white",
  },
  {
    name: "Ciências Humanas",
    day: "1º dia",
    subjects: "História, Geografia, Filosofia e Sociologia sem decoreba solta.",
    bg: "linear-gradient(155deg, #F5A524 0%, #DF8D0D 100%)",
    accent: "#FFD074",
    textClass: "text-[#1B1404]",
    subClass: "text-[#1B1404]/90",
    tagClass: "bg-[#1B1404]/12 text-[#1B1404]",
  },
  {
    name: "Linguagens",
    day: "1º dia",
    subjects: "Interpretação, literatura, artes, inglês e espanhol das provas reais.",
    bg: "linear-gradient(155deg, #6746F0 0%, #4D2FD1 100%)",
    accent: "#7B5CFF",
    textClass: "text-white",
    subClass: "text-white/95",
    tagClass: "bg-black/25 text-white",
  },
] as const;

const NARRATIVE_STEPS = [
  {
    number: "01",
    side: "left" as const,
    chapter: "Pilha completa",
    title: "3.100+ questões oficiais do Inep num só lugar",
    copy: "Provas Regular, Digital, PPL e 2ª aplicação reunidas por área e assunto. Sem PDF perdido no celular.",
  },
  {
    number: "02",
    side: "right" as const,
    chapter: "Corte limpo",
    title: "A pilha vira 5 cartões claros",
    copy: "Em ~10 minutos você fecha a meta de hoje: uma questão oficial por vez, com gabarito na hora.",
  },
  {
    number: "03",
    side: "left" as const,
    chapter: "Acerto e revisão",
    title: "Errou? O Plus guarda para revisar",
    copy: "No Focli Plus, o Caderno de Erros organiza cada questão errada com os comentários disponíveis para tentar de novo.",
  },
] as const;

const FREE_FEATURES = [
  "Até 5 respostas oficiais por dia na conta gratuita",
  "Filtros por área, edição e aplicação (Regular, PPL, 2ª aplicação)",
  "Gabarito oficial e link da prova do Inep após responder",
  "Progresso salvo por área",
] as const;

const PLUS_FEATURES = [
  "Prática ilimitada no banco disponível",
  "Caderno de Erros exclusivo do Plus com novas tentativas",
  "Explicações e comentários disponíveis nas questões",
  "Pix com liberação imediata ou cartão",
] as const;

// Verified directly against src/lib/enem/public-catalog.json (id: "2024-regular-d2-cd7-140", answer: 1)
const SAMPLE_QUESTION = {
  source: "ENEM 2024 • Questão 140 • Matemática",
  sourceMeta: "Fonte Inep • Caderno 7 azul • 2º dia",
  prompt:
    "Em uma maratona de 200 questões, João acertou 75%. Felipe acertou 30% menos questões que João. Pelas faixas abaixo, quais conceitos os dois receberam, respectivamente?",
  note: "Abaixo de 50%: insatisfatório · 50% a menos de 60%: regular · 60% a menos de 75%: bom · 75% a menos de 90%: muito bom · 90% ou mais: excelente",
  options: [
    "Muito bom e bom",
    "Muito bom e regular",
    "Muito bom e insatisfatório",
    "Bom e regular",
    "Bom e insatisfatório",
  ],
  answerIndex: 1,
  exam: "https://download.inep.gov.br/enem/provas_e_gabaritos/2024_PV_impresso_D2_CD7.pdf#page=17",
  key: "https://download.inep.gov.br/enem/provas_e_gabaritos/2024_GB_impresso_D2_CD7.pdf",
} as const;

const OFFICIAL_QUESTIONS = "questões oficiais do ENEM";

function HomeFaqAnswer({ answer }: { answer: string }) {
  const at = answer.indexOf(OFFICIAL_QUESTIONS);
  if (at < 0) return answer;
  return (
    <>
      {answer.slice(0, at)}
      <Link
        to="/materiais/$slug"
        params={{ slug: "questoes-enem-com-gabarito" }}
        className="enem-link font-semibold"
      >
        {OFFICIAL_QUESTIONS}
      </Link>
      {answer.slice(at + OFFICIAL_QUESTIONS.length)}
    </>
  );
}

export function EnemLanding() {
  const { mode, startGuest } = useVolta();
  const navigate = useNavigate();
  const sampleName = useId();
  const [sampleChoice, setSampleChoice] = useState<number | null>(null);
  const [guestPromptOpen, setGuestPromptOpen] = useState(false);
  const [activeChapter, setActiveChapter] = useState(0);
  const narrativeRef = useRef<HTMLElement | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);

  // Subtle scroll-driven kinetic exit on the hero headline (withjad technique, pure passive rAF)
  useEffect(() => {
    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 1024) return;

    const heading = heroTitleRef.current;
    if (!heading) return;

    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY || 0;
      const q = Math.max(0, Math.min(1, y / 420));
      if (q <= 0.005) {
        heading.style.transform = "";
        heading.style.opacity = "";
        heading.style.filter = "";
        return;
      }
      const ease = Math.pow(q, 0.75);
      heading.style.transform = `translate3d(-${(ease * 38).toFixed(1)}px, -${(ease * 12).toFixed(1)}px, 0)`;
      heading.style.opacity = String(Math.max(0.18, 1 - ease * 0.82).toFixed(3));
      heading.style.filter = ease > 0.08 ? `blur(${(ease * 5).toFixed(2)}px)` : "";
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function openStudy(to: "/questoes" | "/hoje" | "/premium") {
    if (mode === "loading") return;
    if (mode === "none") startGuest({ origin: "/" });
    void navigate({ to });
  }

  function startFirstQuestion() {
    if (mode === "loading") return;
    if (mode === "none") startGuest({ origin: "home" });
    void navigate({ to: "/questoes", search: { sessao: "missao" } });
  }

  const isSignedIn = mode === "user";
  const sampleAnswered = isSignedIn && sampleChoice !== null;
  const sampleHit = sampleAnswered && sampleChoice === SAMPLE_QUESTION.answerIndex;

  return (
    <div className="focli-home-world enem-shell min-h-screen">
      <SiteHeader />

      <div className="mx-auto max-w-[1280px] px-4 sm:px-6 md:px-8 lg:px-10">
        <main id="conteudo-principal" tabIndex={-1}>
          {/* ── 01. HERO ABOVE THE FOLD ─────────────────────────────────── */}
          <section
            aria-labelledby="enem-home-title"
            className="grid gap-8 pb-12 pt-6 sm:pb-16 sm:pt-10 lg:grid-cols-[minmax(0,1.02fr)_minmax(0,0.98fr)] lg:items-center lg:gap-12 lg:pb-20 lg:pt-12"
          >
            <div className="min-w-0">
              <p className="min-h-[1.15em] font-authorial text-[clamp(1.75rem,3vw,2.45rem)] leading-none italic text-[var(--apple-blue-text)]">
                Hoje, só 5.
              </p>

              <h1
                ref={heroTitleRef}
                id="enem-home-title"
                className="mt-2.5 max-w-[14ch] font-display text-[clamp(2.75rem,6vw,5rem)] leading-[1.01] font-bold tracking-[-0.045em] text-balance"
              >
                {HERO_WORDS.map(({ text, delay }, i) => (
                  <span key={text}>
                    <span className="focli-word" style={{ ["--word-delay" as string]: delay }}>
                      {text}
                    </span>
                    {i < HERO_WORDS.length - 1 ? " " : ""}
                  </span>
                ))}
              </h1>

              <p className="mt-4 max-w-[34rem] text-base leading-relaxed text-[var(--enem-muted)] sm:mt-5 sm:text-[1.08rem]">
                3.100+ questões oficiais do Inep com prova original e gabarito. Crie sua conta
                grátis e feche as 5 de hoje.
              </p>

              {/* Single Primary CTA — always above the fold on mobile (390×844) */}
              <div className="mt-6 flex flex-col gap-3 sm:mt-7 sm:flex-row sm:items-center sm:gap-5">
                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={startFirstQuestion}
                  className="enem-button focli-hero-cta min-h-[3.25rem] w-full px-6 text-[0.975rem] sm:w-auto disabled:cursor-wait"
                >
                  Começar 5 questões grátis
                  <ArrowRight size={17} strokeWidth={2} aria-hidden />
                </button>
                <Link
                  to="/entrar"
                  className="enem-link inline-flex min-h-11 items-center justify-center text-sm font-semibold sm:justify-start"
                >
                  Já tenho conta
                </Link>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[var(--enem-muted)]">
                5 questões grátis por dia com conta gratuita • Funciona no celular e PC
              </p>

              {/* Short factual chips (withjad pattern — zero filler adjectives) */}
              <ul
                aria-label="Fatos sobre o banco do Focli"
                className="mt-5 flex flex-wrap gap-2 sm:mt-6"
              >
                {FACT_CHIPS.map((fact) => (
                  <li key={fact} className="focli-fact-chip">
                    <span className="size-1.5 rounded-full bg-[var(--apple-blue)]" aria-hidden />
                    {fact}
                  </li>
                ))}
              </ul>

              <p className="mt-4 text-sm text-[var(--enem-muted)]">
                <Link to="/plano-de-estudos-enem" className="enem-link font-semibold">
                  Montar um plano de estudos grátis
                </Link>{" "}
                com as 3.100+ questões, no seu prazo e no seu curso.
              </p>
            </div>

            {/* Interactive Product Demo Card (ENEM 2024 Q140) */}
            <div className="min-w-0">
              <section
                aria-labelledby="home-sample-title"
                className="enem-card relative overflow-hidden p-5 sm:p-7"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-mono text-[0.72rem] font-semibold tracking-[0.02em] text-foreground">
                      {SAMPLE_QUESTION.source}
                    </p>
                    <p className="mt-0.5 text-[0.72rem] text-[var(--enem-muted)]">
                      {SAMPLE_QUESTION.sourceMeta}
                    </p>
                  </div>

                  {isSignedIn ? (
                    <span
                      aria-live="polite"
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold transition-all duration-200 ${
                        sampleAnswered
                          ? "focli-option-pop bg-[var(--apple-green-tint)] text-[var(--apple-green-text)] ring-1 ring-[var(--apple-green)]/35"
                          : "bg-[var(--apple-fill)] text-[var(--enem-muted)]"
                      }`}
                    >
                      {sampleAnswered ? (
                        <>
                          <Check size={13} strokeWidth={2.75} aria-hidden />
                          1/5 hoje
                        </>
                      ) : (
                        "0/5 hoje"
                      )}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--apple-fill)] px-3 py-1 font-mono text-xs font-semibold text-[var(--enem-muted)]">
                      <Lock size={12} strokeWidth={2.2} aria-hidden />
                      Conta gratuita
                    </span>
                  )}
                </div>

                <h2 id="home-sample-title" className="sr-only">
                  Questão oficial de exemplo
                </h2>

                <p className="mt-4 text-[0.95rem] leading-relaxed text-foreground sm:text-[1rem]">
                  {SAMPLE_QUESTION.prompt}
                </p>

                <p className="mt-3 rounded-xl bg-[var(--apple-fill)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--enem-muted)]">
                  {SAMPLE_QUESTION.note}
                </p>

                {isSignedIn ? (
                  <fieldset className="mt-4 space-y-2">
                    <legend className="sr-only">Escolha uma alternativa</legend>
                    {SAMPLE_QUESTION.options.map((option, index) => {
                      const isSelected = sampleChoice === index;
                      const isCorrect = index === SAMPLE_QUESTION.answerIndex;
                      const showCorrect = sampleAnswered && isCorrect;
                      const showWrong = isSelected && !isCorrect;
                      return (
                        <label
                          key={option}
                          data-state={
                            showCorrect
                              ? "correct"
                              : showWrong
                                ? "wrong"
                                : isSelected
                                  ? "selected"
                                  : "default"
                          }
                          className={`enem-option flex min-h-12 cursor-pointer items-center gap-3 px-3.5 py-2.5 transition-all duration-200 ${
                            showCorrect
                              ? "focli-option-pop !border-[var(--apple-green)] !bg-[var(--apple-green-tint)]"
                              : showWrong
                                ? "!border-[var(--apple-red)]/55 !bg-[var(--apple-red-tint)]"
                                : ""
                          }`}
                        >
                          <input
                            type="radio"
                            name={sampleName}
                            checked={isSelected}
                            onChange={() => setSampleChoice(index)}
                            className="sr-only"
                          />

                          {showCorrect ? (
                            <span
                              className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--apple-green)] text-white"
                              aria-hidden
                            >
                              <svg
                                width="15"
                                height="15"
                                viewBox="0 0 20 20"
                                fill="none"
                                aria-hidden
                              >
                                <path
                                  d="M4.5 10.5L8.3 14.2L15.8 6.2"
                                  stroke="currentColor"
                                  strokeWidth="2.6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                  className="focli-check-path"
                                />
                              </svg>
                            </span>
                          ) : (
                            <span
                              className={`grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-colors ${
                                showWrong
                                  ? "bg-[var(--apple-red)] text-white"
                                  : isSelected
                                    ? "bg-[var(--apple-blue)] text-white"
                                    : "bg-[var(--apple-fill)] text-foreground"
                              }`}
                              aria-hidden
                            >
                              {String.fromCharCode(65 + index)}
                            </span>
                          )}

                          <span className="min-w-0 flex-1 text-sm font-medium sm:text-[0.9375rem]">
                            {option}
                          </span>

                          {showCorrect && (
                            <span className="shrink-0 font-mono text-[0.7rem] font-bold text-[var(--apple-green-text)]">
                              Gabarito B
                            </span>
                          )}
                        </label>
                      );
                    })}
                  </fieldset>
                ) : (
                  <div
                    role="group"
                    aria-label="Alternativas bloqueadas para visitantes"
                    className="mt-4 space-y-2"
                  >
                    {SAMPLE_QUESTION.options.map((option, index) => (
                      <button
                        key={option}
                        type="button"
                        aria-disabled="true"
                        data-state="locked"
                        onClick={() => setGuestPromptOpen(true)}
                        className="enem-option flex min-h-12 w-full cursor-pointer items-center gap-3 px-3.5 py-2.5 text-left opacity-85 transition-colors hover:border-[var(--apple-separator-strong)] hover:opacity-100"
                      >
                        <span
                          className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--apple-fill)] text-xs font-bold text-[var(--enem-muted)]"
                          aria-hidden
                        >
                          {String.fromCharCode(65 + index)}
                        </span>
                        <span className="min-w-0 flex-1 text-sm font-medium text-foreground sm:text-[0.9375rem]">
                          {option}
                        </span>
                        <Lock
                          size={14}
                          strokeWidth={2}
                          className="shrink-0 text-[var(--enem-muted)]"
                          aria-hidden
                        />
                      </button>
                    ))}
                  </div>
                )}

                {sampleAnswered && (
                  <p
                    role="status"
                    className={`mt-3 rounded-xl px-3.5 py-2.5 text-xs leading-relaxed font-medium ${
                      sampleHit
                        ? "bg-[var(--apple-green-tint)] text-[var(--apple-green-text)]"
                        : "bg-[var(--apple-fill)] text-foreground"
                    }`}
                  >
                    {sampleHit
                      ? "Acertou! João fez 75% (muito bom) e Felipe fez 52,5% (regular). Essa é a 1ª das 5."
                      : "Quase — o gabarito oficial é B (Muito bom e regular): João fez 75% e Felipe, 52,5%."}
                  </p>
                )}

                {!isSignedIn && guestPromptOpen && (
                  <div
                    role="status"
                    aria-live="polite"
                    className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--apple-blue)]/30 bg-[var(--apple-blue-tint)] px-3.5 py-2.5 text-xs leading-relaxed text-foreground"
                  >
                    <p className="font-medium">
                      Crie sua conta grátis para responder às questões e ver o gabarito na hora.
                    </p>
                    <Link
                      to="/cadastro"
                      search={{ next: "/questoes?sessao=missao" }}
                      className="enem-link inline-flex min-h-11 shrink-0 items-center font-semibold"
                    >
                      Criar conta grátis
                    </Link>
                  </div>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                  <button
                    type="button"
                    disabled={mode === "loading"}
                    onClick={startFirstQuestion}
                    className="enem-button enem-button-secondary w-full sm:w-auto"
                  >
                    {isSignedIn ? "Confirmar resposta" : "Começar prática grátis"}
                  </button>
                  <a
                    className="enem-source inline-flex min-h-11 items-center text-sm font-medium"
                    href={SAMPLE_QUESTION.exam}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ver prova oficial do Inep
                  </a>
                  <a
                    className="enem-source inline-flex min-h-11 items-center text-sm font-medium"
                    href={SAMPLE_QUESTION.key}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Ver gabarito oficial do Inep
                  </a>
                </div>

                <p className="mt-2 text-xs leading-relaxed text-[var(--enem-muted)]">
                  A correção pelo gabarito acontece na prática, com conta gratuita.
                </p>
              </section>
            </div>
          </section>

          {/* ── 02. SCROLL NARRATIVE DRIVEN BY <stack-to-five> ──────────── */}
          <section
            ref={narrativeRef}
            id="como-funciona"
            aria-labelledby="how-title"
            className="scroll-mt-24 py-12 sm:py-16 lg:py-24"
          >
            <div className="mx-auto max-w-3xl text-center">
              <h2
                id="how-title"
                className="font-display text-[clamp(2rem,4.4vw,3.35rem)] leading-[1.06] font-bold tracking-[-0.038em] text-balance"
              >
                Da pilha ao foco,{" "}
                <span className="font-authorial font-normal italic text-[var(--apple-blue-text)]">
                  sem atrito.
                </span>
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--enem-muted)] sm:text-base">
                Role para ver a pilha de apostilas virar 5 cartões claros — exatamente o recorte da
                sua missão diária.
              </p>
            </div>

            {/* Mobile: sticky compact 3D stage above the 3 narrative beats */}
            <div className="mt-8 lg:hidden">
              <div className="sticky top-[5.25rem] z-10 py-2">
                <StackToFive
                  stageRef={narrativeRef}
                  stopBeforeId="planos"
                  viewport="mobile"
                  onProgress={(p) => setActiveChapter(p < 0.34 ? 0 : p < 0.72 ? 1 : 2)}
                />
              </div>
              <ol className="relative z-20 mt-4 space-y-4">
                {NARRATIVE_STEPS.map((step, index) => (
                  <li
                    key={step.number}
                    className={`enem-card p-5 transition-colors duration-200 ${
                      activeChapter === index ? "ring-1 ring-[var(--apple-blue)]/40" : ""
                    }`}
                  >
                    <p className="font-mono text-[0.7rem] font-bold tracking-[0.06em] text-[var(--apple-blue-text)] uppercase">
                      {step.number} · {step.chapter}
                    </p>
                    <h3 className="mt-1.5 font-display text-xl font-semibold tracking-[-0.025em]">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">
                      {step.copy}
                    </p>
                  </li>
                ))}
              </ol>
            </div>

            {/* Desktop: pinned center <StackToFive> with alternating Left -> Right -> Left narrative beats */}
            <div className="relative mt-14 hidden lg:block">
              <div className="pointer-events-none sticky top-[16vh] z-10 flex justify-center">
                <StackToFive
                  stageRef={narrativeRef}
                  stopBeforeId="planos"
                  viewport="desktop"
                  onProgress={(p) => setActiveChapter(p < 0.34 ? 0 : p < 0.72 ? 1 : 2)}
                />
              </div>

              <ol className="relative z-20 -mt-[430px] space-y-44 pb-20">
                {NARRATIVE_STEPS.map((step, index) => {
                  const isActive = activeChapter === index;
                  return (
                    <li
                      key={step.number}
                      className="grid grid-cols-[minmax(0,1fr)_minmax(340px,460px)_minmax(0,1fr)] items-center gap-8"
                    >
                      {step.side === "left" ? (
                        <>
                          <article
                            className={`enem-card p-6 transition-all duration-300 ${
                              isActive ? "ring-1 ring-[var(--apple-blue)]/45" : "opacity-85"
                            }`}
                          >
                            <p className="font-mono text-[0.72rem] font-bold tracking-[0.06em] text-[var(--apple-blue-text)] uppercase">
                              {step.number} · {step.chapter}
                            </p>
                            <h3 className="mt-2 font-display text-[1.4rem] leading-[1.15] font-semibold tracking-[-0.028em]">
                              {step.title}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-[var(--enem-muted)]">
                              {step.copy}
                            </p>
                          </article>
                          <div aria-hidden />
                          <div aria-hidden />
                        </>
                      ) : (
                        <>
                          <div aria-hidden />
                          <div aria-hidden />
                          <article
                            className={`enem-card p-6 transition-all duration-300 ${
                              isActive ? "ring-1 ring-[var(--apple-blue)]/45" : "opacity-85"
                            }`}
                          >
                            <p className="font-mono text-[0.72rem] font-bold tracking-[0.06em] text-[var(--apple-blue-text)] uppercase">
                              {step.number} · {step.chapter}
                            </p>
                            <h3 className="mt-2 font-display text-[1.4rem] leading-[1.15] font-semibold tracking-[-0.028em]">
                              {step.title}
                            </h3>
                            <p className="mt-2.5 text-sm leading-relaxed text-[var(--enem-muted)]">
                              {step.copy}
                            </p>
                          </article>
                        </>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>
          </section>

          {/* ── 03. THE 4 REAL COLORED ENEM WORKBOOKS (CLICKABLE) ───────── */}
          <section
            id="questoes"
            aria-labelledby="bank-title"
            className="scroll-mt-24 py-12 sm:py-16 lg:py-20"
          >
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <h2
                  id="bank-title"
                  className="font-display text-[clamp(1.9rem,3.8vw,2.85rem)] leading-[1.08] font-bold tracking-[-0.036em]"
                >
                  Escolha a apostila de{" "}
                  <span className="font-authorial font-normal italic text-[var(--apple-blue-text)]">
                    hoje
                  </span>
                </h2>
                <p className="mt-3 max-w-xl text-sm leading-relaxed text-[var(--enem-muted)] sm:text-base">
                  As quatro áreas do ENEM na mesma paleta das apostilas. Toque na matéria para abrir
                  direto o banco oficial com filtros e gabarito do Inep.
                </p>
              </div>
              <button
                type="button"
                disabled={mode === "loading"}
                onClick={() => openStudy("/questoes")}
                className="enem-button enem-button-secondary"
              >
                Ver banco de questões <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
              </button>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {WORKBOOKS.map((book) => (
                <Link
                  key={book.name}
                  to="/questoes"
                  search={{ area: book.name }}
                  onClick={() => {
                    if (mode === "none") startGuest({ origin: "/" });
                  }}
                  style={{
                    background: book.bg,
                    ["--book-accent" as string]: book.accent,
                  }}
                  className={`focli-workbook group ${book.textClass}`}
                >
                  <div>
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 font-mono text-[0.6875rem] font-bold tracking-[0.06em] uppercase ${book.tagClass}`}
                    >
                      {book.day}
                    </span>
                    <h3 className="mt-3.5 font-display text-[1.35rem] leading-[1.15] font-bold tracking-[-0.025em]">
                      {book.name}
                    </h3>
                    <p className={`mt-2 text-sm leading-relaxed ${book.subClass}`}>
                      {book.subjects}
                    </p>
                  </div>

                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold">
                    Abrir banco
                    <ArrowRight
                      size={15}
                      strokeWidth={2.2}
                      className="transition-transform duration-200 group-hover:translate-x-1 motion-reduce:transform-none"
                      aria-hidden
                    />
                  </span>
                </Link>
              ))}
            </div>
          </section>

          {/* ── 04. PLANS (stop-before="#planos" parks the canvas above here) */}
          <section
            id="planos"
            aria-labelledby="plans-title"
            className="scroll-mt-24 py-12 sm:py-16 lg:py-20"
          >
            <div className="max-w-2xl">
              <h2
                id="plans-title"
                className="font-display text-[clamp(1.9rem,3.8vw,2.85rem)] leading-[1.08] font-bold tracking-[-0.036em] text-balance"
              >
                Comece grátis. Vire{" "}
                <span className="font-authorial font-normal italic text-[var(--apple-blue-text)]">
                  Plus
                </span>{" "}
                quando quiser acelerar.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[var(--enem-muted)] sm:text-base">
                O plano gratuito garante 5 questões oficiais todos os dias. O Focli Plus destrava
                prática ilimitada, comentários disponíveis e o Caderno de Erros.
              </p>
            </div>

            <div className="mt-8 grid gap-5 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)]">
              <article className="enem-card flex flex-col p-6 sm:p-8">
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="font-display text-2xl font-bold tracking-[-0.025em]">Gratuito</h3>
                  <span className="font-mono text-xs font-semibold text-[var(--enem-muted)]">
                    Conta gratuita
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">
                  5 questões oficiais por dia na sua conta gratuita.
                </p>

                <ul className="my-6 flex-1 space-y-3 text-sm">
                  {FREE_FEATURES.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        size={16}
                        strokeWidth={2.25}
                        className="mt-0.5 shrink-0 text-[var(--apple-green-text)]"
                        aria-hidden
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2.5 rounded-xl bg-[var(--apple-fill)] px-3 py-2.5 text-xs text-[var(--enem-muted)]">
                    <Lock size={14} strokeWidth={2} className="mt-0.5 shrink-0" aria-hidden />
                    <span>
                      <strong className="font-semibold text-foreground">Caderno de Erros</strong> é
                      recurso exclusivo do Focli Plus.
                    </span>
                  </li>
                </ul>

                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={() => openStudy("/hoje")}
                  className="enem-button enem-button-secondary w-full sm:w-auto"
                >
                  Praticar grátis <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </button>
              </article>

              <article className="focli-plus-card flex flex-col p-6 sm:p-8">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold tracking-[-0.025em]">
                    Focli Plus
                  </h3>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--apple-blue-tint)] px-3 py-1 text-xs font-semibold text-[var(--apple-blue-text)]">
                    <Lock size={12} strokeWidth={2.2} aria-hidden />
                    Exclusivo Plus · Caderno de Erros
                  </span>
                </div>

                <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">
                  Prática ilimitada, comentários disponíveis e Caderno de Erros automático no Plus.
                </p>

                <p className="mt-4 font-display text-base font-semibold text-foreground">
                  R$ 19,90/mês, R$ 49,90 trimestral ou R$ 149,90 anual
                </p>

                <ul className="my-6 flex-1 space-y-3 text-sm">
                  {PLUS_FEATURES.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <Check
                        size={16}
                        strokeWidth={2.25}
                        className="mt-0.5 shrink-0 text-[var(--apple-blue-text)]"
                        aria-hidden
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={() => openStudy("/premium")}
                  className="enem-button focli-hero-cta w-full sm:w-auto"
                >
                  Conhecer o Plus <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </button>

                <p className="mt-3 text-xs leading-relaxed text-[var(--enem-muted)]">
                  Pix com liberação imediata ou cartão. O Plus fica ligado à sua conta do Focli.
                </p>
              </article>
            </div>
          </section>

          {/* ── 05. COMPACT FAQ (NO REPEATED EYEBROW, JSON-LD INTACT) ───── */}
          <section
            aria-labelledby="faq-title"
            className="grid gap-6 py-12 sm:py-16 lg:grid-cols-[0.72fr_1.28fr] lg:gap-14"
          >
            <div>
              <h2
                id="faq-title"
                className="font-display text-[clamp(1.75rem,3.4vw,2.45rem)] leading-[1.08] font-bold tracking-[-0.034em]"
              >
                Antes de{" "}
                <span className="font-authorial font-normal italic text-[var(--apple-blue-text)]">
                  começar
                </span>
              </h2>
              <p className="mt-3 max-w-xs text-sm leading-relaxed text-[var(--enem-muted)]">
                Respostas diretas sobre a conta gratuita, o banco oficial do Inep e o Focli Plus.
              </p>
            </div>

            <div className="enem-card divide-y divide-[var(--enem-line)] px-5 sm:px-6">
              {HOME_FAQ.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[0.9375rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
                    {question}
                    <ChevronDown
                      size={18}
                      strokeWidth={1.75}
                      className="shrink-0 text-[var(--enem-muted)] transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                      aria-hidden
                    />
                  </summary>
                  <p className="max-w-prose pb-4 text-sm leading-relaxed text-[var(--enem-muted)]">
                    <HomeFaqAnswer answer={answer} />
                  </p>
                </details>
              ))}
            </div>
          </section>
        </main>

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--enem-line)] py-8 text-xs text-[var(--enem-muted)]">
          <p>© 2026 Focli · Um pouco de ENEM todo dia.</p>
          <nav aria-label="Mais sobre o Focli" className="flex flex-wrap gap-x-5">
            <Link
              className="enem-link inline-flex min-h-11 items-center"
              to="/plano-de-estudos-enem"
            >
              Plano de estudos para o ENEM
            </Link>
            <Link
              className="enem-link inline-flex min-h-11 items-center"
              to="/guia-cronograma-de-estudos-enem"
            >
              Cronograma de estudos para o ENEM
            </Link>
            <Link className="enem-link inline-flex min-h-11 items-center" to="/materiais">
              Materiais de estudo
            </Link>
            <a
              className="enem-link inline-flex min-h-11 items-center"
              href="https://www.instagram.com/usefocli_/"
              target="_blank"
              rel="noopener noreferrer"
            >
              Instagram do Focli
            </a>
          </nav>
        </footer>
      </div>
    </div>
  );
}
