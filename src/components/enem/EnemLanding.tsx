import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Atom,
  BookText,
  Calculator,
  Check,
  ChevronDown,
  Globe2,
} from "lucide-react";
import { useId, useState } from "react";
import { SiteHeader } from "@/components/site/SiteHeader";
import { HOME_FAQ } from "@/lib/faq";
import { useVolta } from "@/lib/volta-store";
import "@/components/enem/study.css";

const areas = [
  {
    name: "Matemática",
    subjects: "Números, formas e raciocínio",
    icon: Calculator,
    tint: "bg-[var(--apple-blue-tint)] text-[var(--apple-blue-text)]",
  },
  {
    name: "Linguagens",
    subjects: "Português, literatura e idiomas",
    icon: BookText,
    tint: "bg-[var(--apple-indigo-tint)] text-[var(--apple-indigo-text)]",
  },
  {
    name: "Ciências da Natureza",
    subjects: "Biologia, física e química",
    icon: Atom,
    tint: "bg-[var(--apple-green-tint)] text-[var(--apple-green)]",
  },
  {
    name: "Ciências Humanas",
    subjects: "História, geografia, filosofia e sociologia",
    icon: Globe2,
    tint: "bg-[var(--apple-orange-tint)] text-[var(--apple-orange)]",
  },
];

const steps = [
  {
    number: "01",
    title: "Comece com uma missão",
    copy: "Pratique com um bloco curto de questões oficiais do ENEM.",
  },
  {
    number: "02",
    title: "Entenda a resposta",
    copy: "Confira o gabarito depois de responder e acompanhe seu progresso por área.",
  },
  {
    number: "03",
    title: "Revise seus erros",
    copy: "No Plus, consulte os comentários disponíveis e tente de novo no Caderno de Erros.",
  },
];

const freeFeatures = [
  "Até 5 respostas por dia",
  "Questões oficiais com filtros",
  "Gabarito após responder",
  "Progresso por área",
];

const plusFeatures = [
  "Tudo do Gratuito",
  "Prática ilimitada no banco disponível",
  "Caderno de Erros da sua conta",
  "Comentários disponíveis e novas tentativas",
];

const SAMPLE_QUESTION = {
  source: "Fonte Inep • Prova e gabarito • ENEM 2024 • Questão 140 • Matemática e suas Tecnologias",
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

  return (
    <div className="enem-shell min-h-screen">
      <SiteHeader />
      <div className="mx-auto max-w-[1360px] px-4 sm:px-6 md:px-8 lg:px-10">
        <main id="conteudo-principal" tabIndex={-1}>
          <section
            aria-labelledby="enem-home-title"
            className="grid gap-8 py-8 sm:py-12 md:gap-10 lg:grid-cols-[minmax(0,0.92fr)_minmax(0,1.08fr)] lg:items-start lg:gap-12 lg:py-14"
          >
            <div className="min-w-0">
              <p className="inline-flex items-center rounded-full bg-[var(--apple-blue-tint)] px-3 py-1 text-xs font-semibold tracking-[0.04em] text-[var(--apple-blue-text)]">
                Estudo diário para o ENEM
              </p>
              <h1
                id="enem-home-title"
                className="mt-4 max-w-xl font-display text-[clamp(2.25rem,5.2vw,3.8rem)] leading-[1.06] font-semibold tracking-[-0.038em] text-balance"
              >
                5 questões do ENEM em ~10 min
              </h1>
              <p className="mt-4 max-w-lg text-base leading-relaxed text-[var(--enem-muted)] sm:text-[1.0625rem]">
                No navegador, no celular ou no PC. 3.100+ questões oficiais com prova e gabarito do
                Inep.
              </p>
              <div className="mt-7">
                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={startFirstQuestion}
                  className="enem-button w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Começar 5 questões grátis
                  <ArrowRight size={17} strokeWidth={2} aria-hidden />
                </button>
                <p className="mt-3 text-xs text-[var(--enem-muted)]">
                  5 questões grátis por dia com conta gratuita • Funciona no celular e PC
                </p>
                <p className="mt-4 text-sm text-[var(--enem-muted)]">
                  <Link to="/plano-de-estudos-enem" className="enem-link font-semibold">
                    Montar um plano de estudos grátis
                  </Link>{" "}
                  com as 3.100+ questões, no seu prazo e no seu curso.
                </p>
                <Link
                  to="/entrar"
                  className="enem-link mt-1.5 inline-flex min-h-11 items-center text-sm font-semibold"
                >
                  Já tenho conta
                </Link>
              </div>
              <ul className="mt-7 space-y-2.5 border-t border-[var(--enem-line)] pt-6 text-sm leading-relaxed text-[var(--enem-muted)]">
                <li className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--apple-green-tint)] text-[var(--apple-green)]"
                    aria-hidden
                  >
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                  <span>3.100+ questões oficiais do ENEM, com referência às provas do Inep</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--apple-green-tint)] text-[var(--apple-green)]"
                    aria-hidden
                  >
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                  <span>Links diretos para os cadernos de prova e gabaritos oficiais</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span
                    className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[var(--apple-green-tint)] text-[var(--apple-green)]"
                    aria-hidden
                  >
                    <Check size={12} strokeWidth={2.5} />
                  </span>
                  <span>Prática no navegador, com gabarito após responder e conta gratuita</span>
                </li>
              </ul>
            </div>

            <div className="min-w-0 space-y-4">
              <section aria-labelledby="home-sample-title" className="enem-card p-5 sm:p-6">
                <p className="font-mono text-[0.72rem] leading-relaxed tracking-[0.01em] text-[var(--enem-muted)]">
                  {SAMPLE_QUESTION.source}
                </p>
                <h2 id="home-sample-title" className="sr-only">
                  Questão oficial de exemplo
                </h2>
                <p className="mt-4 text-[0.95rem] leading-relaxed sm:text-base">
                  {SAMPLE_QUESTION.prompt}
                </p>
                <p className="mt-3 rounded-xl bg-[var(--apple-fill)] px-3.5 py-2.5 text-xs leading-relaxed text-[var(--enem-muted)]">
                  {SAMPLE_QUESTION.note}
                </p>
                <fieldset className="mt-4 space-y-2">
                  <legend className="sr-only">Escolha uma alternativa</legend>
                  {SAMPLE_QUESTION.options.map((option, index) => (
                    <label
                      key={option}
                      data-state={sampleChoice === index ? "selected" : "default"}
                      className="enem-option flex min-h-12 items-center gap-3 px-3.5 py-2.5 has-[input:enabled]:cursor-pointer"
                    >
                      <input
                        type="radio"
                        name={sampleName}
                        checked={sampleChoice === index}
                        onChange={() => setSampleChoice(index)}
                        className="size-4 shrink-0"
                      />
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--apple-fill)] text-xs font-bold">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span className="min-w-0 flex-1 text-sm sm:text-[0.9375rem]">{option}</span>
                    </label>
                  ))}
                </fieldset>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={mode === "loading"}
                    onClick={startFirstQuestion}
                    className="enem-button enem-button-secondary w-full sm:w-auto"
                  >
                    Confirmar resposta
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

              <section aria-labelledby="home-progress-title" className="enem-card px-5 py-4">
                <h2 id="home-progress-title" className="text-sm font-semibold">
                  Progresso por área (Acesso Gratuito)
                </h2>
                <ul className="mt-2.5 flex flex-wrap gap-2 text-xs font-semibold text-[var(--apple-green)]">
                  {areas.map(({ name }) => (
                    <li
                      key={name}
                      className="rounded-full bg-[var(--apple-green-tint)] px-3 py-1"
                    >
                      {name}
                    </li>
                  ))}
                </ul>
                <p className="mt-2.5 text-xs text-[var(--enem-muted)]">
                  Os acertos por área aparecem depois que você pratica.
                </p>
              </section>

              <aside className="enem-card-highlight p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-semibold">
                    Caderno de Erros — Focli Plus
                  </h2>
                  <span
                    className="shrink-0 rounded-full bg-[var(--apple-indigo-tint)] px-2.5 py-0.5 text-[0.6875rem] font-semibold text-[var(--apple-indigo-text)]"
                    aria-hidden
                  >
                    Plus
                  </span>
                </div>
                <p className="mt-3 text-sm leading-relaxed">
                  Caderno de Erros no Focli Plus • R$ 19,90/mês, R$ 49,90 trimestral ou R$ 149,90
                  anual (Pix, liberação imediata)
                </p>
                <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">
                  Caderno de Erros automático no Plus: salve as questões erradas e revise com novas
                  tentativas.
                </p>
                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={() => openStudy("/premium")}
                  className="enem-link mt-2 inline-flex min-h-11 items-center text-sm font-semibold"
                >
                  Conhecer o Plus
                </button>
              </aside>
            </div>
          </section>

          <section
            id="como-funciona"
            aria-labelledby="how-title"
            className="scroll-mt-20 border-t border-[var(--enem-line)] py-12 sm:py-16"
          >
            <p className="enem-kicker">Sua rotina de estudo</p>
            <h2
              id="how-title"
              className="mt-2.5 font-display text-[clamp(1.75rem,3.6vw,2.4rem)] font-semibold tracking-[-0.032em]"
            >
              Pratique. Entenda. Tente de novo.
            </h2>
            <ol className="mt-7 grid gap-4 md:grid-cols-3">
              {steps.map(({ number, title, copy }) => (
                <li key={number} className="enem-card p-5 sm:p-6">
                  <span
                    className="inline-flex size-8 items-center justify-center rounded-full bg-[var(--apple-blue-tint)] font-mono text-xs font-bold text-[var(--apple-blue-text)]"
                    aria-hidden
                  >
                    {number}
                  </span>
                  <h3 className="mt-4 font-display text-lg font-semibold sm:text-xl">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">{copy}</p>
                </li>
              ))}
            </ol>
          </section>

          <section
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-y border-[var(--enem-line)] py-5 sm:py-6"
            aria-label="Aplicações do ENEM disponíveis"
          >
            <p className="enem-kicker">Direto das provas do Inep</p>
            <ul className="flex flex-wrap gap-2 text-xs font-semibold text-foreground sm:gap-2.5">
              {["Regular", "Digital", "PPL", "2ª aplicação"].map((name) => (
                <li key={name} className="rounded-full bg-[var(--apple-fill)] px-3 py-1.5">
                  {name}
                </li>
              ))}
            </ul>
          </section>

          <section
            id="questoes"
            aria-labelledby="bank-title"
            className="scroll-mt-20 py-12 sm:py-16"
          >
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div className="max-w-2xl">
                <p className="enem-kicker">As quatro áreas do ENEM</p>
                <h2
                  id="bank-title"
                  className="mt-2.5 font-display text-[clamp(1.75rem,3.6vw,2.4rem)] font-semibold tracking-[-0.032em]"
                >
                  Escolha o que praticar.
                </h2>
                <p className="mt-3 max-w-xl leading-relaxed text-[var(--enem-muted)]">
                  3.100+ questões, com links para a prova e o gabarito do Inep. Alguns enunciados
                  ficam no PDF oficial e parte do banco tem resolução comentada.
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
            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {areas.map(({ name, subjects, icon: Icon, tint }) => (
                <article key={name} className="enem-card p-5 sm:p-6">
                  <span
                    className={`grid size-11 place-items-center rounded-[13px] ${tint}`}
                    aria-hidden
                  >
                    <Icon size={22} strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 text-[1.0625rem] font-semibold tracking-[-0.015em]">
                    {name}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[var(--enem-muted)]">
                    {subjects}
                  </p>
                </article>
              ))}
            </div>
          </section>

          <section
            id="planos"
            aria-labelledby="plans-title"
            className="scroll-mt-20 border-t border-[var(--enem-line)] py-12 sm:py-16"
          >
            <p className="enem-kicker">Gratuito e Plus</p>
            <h2
              id="plans-title"
              className="mt-2.5 font-display text-[clamp(1.75rem,3.6vw,2.4rem)] font-semibold tracking-[-0.032em]"
            >
              Pratique no seu ritmo.
            </h2>
            <div className="mt-7 grid gap-5 md:grid-cols-2">
              <article className="enem-card flex flex-col p-6 sm:p-8">
                <h3 className="font-display text-2xl font-semibold">Gratuito</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">
                  Uma missão curta por dia para criar sua rotina.
                </p>
                <ul className="my-6 flex-1 space-y-3 text-sm">
                  {freeFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check
                        size={17}
                        strokeWidth={2}
                        className="mt-0.5 shrink-0 text-[var(--apple-green)]"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={() => openStudy("/hoje")}
                  className="enem-button enem-button-secondary"
                >
                  Praticar grátis <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </button>
              </article>
              <article className="enem-card-highlight flex flex-col p-6 sm:p-8">
                <h3 className="font-display text-2xl font-semibold">Focli Plus</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--enem-muted)]">
                  Mais tentativas e um lugar para revisar suas dificuldades.
                </p>
                <ul className="my-6 flex-1 space-y-3 text-sm">
                  {plusFeatures.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <Check
                        size={17}
                        strokeWidth={2}
                        className="mt-0.5 shrink-0 text-[var(--apple-indigo-text)]"
                        aria-hidden
                      />
                      {item}
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  disabled={mode === "loading"}
                  onClick={() => openStudy("/premium")}
                  className="enem-button"
                >
                  Conhecer o Plus <ArrowRight size={16} strokeWidth={1.75} aria-hidden />
                </button>
                <p className="mt-3 text-xs leading-relaxed text-[var(--enem-muted)]">
                  O Plus usa sua assinatura ativa do Focli. R$ 19,90/mês, R$ 49,90 trimestral ou R$
                  149,90 anual.
                </p>
              </article>
            </div>
          </section>

          <section
            aria-labelledby="faq-title"
            className="grid gap-6 border-t border-[var(--enem-line)] py-12 sm:py-16 lg:grid-cols-[0.7fr_1.3fr] lg:gap-14"
          >
            <div>
              <p className="enem-kicker">Antes da primeira questão</p>
              <h2
                id="faq-title"
                className="mt-2.5 font-display text-[clamp(1.75rem,3.6vw,2.4rem)] font-semibold tracking-[-0.032em]"
              >
                Perguntas frequentes.
              </h2>
            </div>
            <div className="enem-card divide-y divide-[var(--enem-line)] px-5 sm:px-6">
              {HOME_FAQ.map(([question, answer]) => (
                <details key={question} className="group">
                  <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3.5 text-[0.9375rem] font-semibold focus-visible:outline-2 focus-visible:outline-offset-4 [&::-webkit-details-marker]:hidden">
                    {question}
                    <ChevronDown
                      size={18}
                      strokeWidth={1.75}
                      className="shrink-0 text-[var(--enem-muted)] transition-transform duration-200 group-open:rotate-180"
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

        <footer className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--enem-line)] py-7 text-xs text-[var(--enem-muted)]">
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
