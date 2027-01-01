import { useQuery } from "@tanstack/react-query";
import { progressForMission } from "@/lib/enem/mission";
import { useEnemMission, useEnemQuestionsByIds } from "@/lib/enem/use-enem-catalog";
import { Link } from "@tanstack/react-router";
import { Check, Lock, X } from "lucide-react";
import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { summarizeErrors } from "@/lib/enem/attempts";
import type { BankView } from "@/lib/enem/bank-view";
import {
  areaAccent,
  isStyleQuestion,
  origin,
  type Filters,
  type PublicQuestion,
  type Question,
} from "@/lib/enem/catalog";
import { PendingAttemptConflict, practiceDay } from "@/lib/enem/contracts";
import { nextPendingReview } from "@/lib/enem/review";
import { useSavedQuestions } from "@/lib/enem/saved-questions";
import { PracticeFeedback, usePractice, type PracticeCorrection } from "./PracticeContext";
import { RelatedPractice } from "./RelatedPractice";
import { SaveQuestionButton } from "./SaveQuestionButton";
import { trackEvent, type AnalyticsUserType } from "@/lib/analytics";
import { useVolta } from "@/lib/volta-store";
import { enemAnsweredKey } from "@/lib/enem-catalog.functions";
import {
  AreaProgressRail,
  Chip,
  EnemHeading,
  PlusGate,
  PlusStudyCard,
  Solution,
  SourceLinks,
} from "./ui";

const FREE_LIMIT = 5;

export function Quiz({
  question,
  retry = false,
  onNext,
  position,
  bankView,
  reviewFilters,
  origem,
}: {
  question: PublicQuestion | Question;
  retry?: boolean;
  onNext?: () => void;
  position?: string;
  bankView?: BankView | undefined;
  reviewFilters?: Filters | undefined;
  origem?: string | undefined;
}) {
  const { owner, attempts, record, ready, hasPlus, source, error } = usePractice();
  const refreshAccountProgress = useVolta().refreshData;
  const savedQuestions = useSavedQuestions(owner);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState<number | null>(null);
  const [correction, setCorrection] = useState<PracticeCorrection | null>(null);
  const [saveFailed, setSaveFailed] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [requestId] = useState(() => crypto.randomUUID());
  const [requestAttempt, setRequestAttempt] = useState<Parameters<typeof record>[0] | null>(null);
  const name = useId();
  const answeredToday = attempts.filter(
    (attempt) => practiceDay(new Date(attempt.at), source) === practiceDay(new Date(), source),
  );
  const existing = [...(source === "account" ? attempts : answeredToday)]
    .reverse()
    .find((attempt) => attempt.questionId === question.id);
  const previousError = attempts.some(
    (attempt) => attempt.questionId === question.id && !attempt.correct,
  );
  const result =
    source === "browser" ? null : (submitted ?? (!hasPlus ? (existing?.selected ?? null) : null));
  const usedToday =
    source === "account"
      ? answeredToday.length
      : new Set(answeredToday.map((attempt) => attempt.questionId)).size;
  const atLimit = source === "account" && !hasPlus && usedToday >= FREE_LIMIT;

  const knownAnswer = "answer" in question ? question.answer : undefined;
  const storedAnswer = existing?.correctAnswer;
  const answeredKey = useQuery({
    queryKey: ["enem-answered-key", question.id],
    enabled: source === "account" && Boolean(existing) && knownAnswer === undefined && !correction,
    queryFn: () => enemAnsweredKey({ data: { questionId: question.id } }),
  });
  const accountAnswer =
    answeredKey.data && "correctAnswer" in answeredKey.data
      ? (answeredKey.data.correctAnswer ?? undefined)
      : undefined;
  const answerIndex = correction?.answerIndex ?? knownAnswer ?? storedAnswer ?? accountAnswer;
  const solution =
    correction ??
    (answerIndex !== undefined && result !== null && (source !== "account" || !hasPlus)
      ? { answerIndex, explanation: null }
      : undefined);
  const choicesLocked = pending || (source === "account" && requestAttempt !== null);

  const resolvedOrigin =
    origem ??
    (typeof window !== "undefined"
      ? (new URLSearchParams(window.location.search).get("origem") ?? undefined)
      : undefined);
  const authNext = resolvedOrigin
    ? `/questoes?${new URLSearchParams({ sessao: "missao", origem: resolvedOrigin }).toString()}`
    : "/questoes?sessao=missao";

  if (!ready || error) return <PracticeFeedback />;

  const saveQuestion = !retry && !onNext && (
    <SaveQuestionButton owner={owner} question={question} saved={savedQuestions.has(question.id)} />
  );
  const backToBank = (
    <Link
      to="/questoes"
      state={bankView ? { focliEnemBank: bankView } : {}}
      replace={bankView !== undefined}
      className="enem-button enem-button-secondary"
    >
      Voltar ao banco
    </Link>
  );
  const notebookReturn = {
    to: "/caderno-de-erros" as const,
    state: reviewFilters ? { focliEnemReview: reviewFilters } : {},
    replace: reviewFilters !== undefined,
  };

  if (retry && (!hasPlus || !previousError)) {
    return (
      <div className="space-y-5">
        <EnemHeading label="Caderno de Erros" title="Refazer questão" />
        {!hasPlus ? (
          <PlusGate />
        ) : (
          <p className="enem-card p-5">Esta questão não está no seu histórico de erros.</p>
        )}
        <Link {...notebookReturn} className="enem-button enem-button-secondary">
          Voltar ao caderno
        </Link>
      </div>
    );
  }

  if (atLimit && result === null && !pending && !requestAttempt) {
    return (
      <DailyLimitPaywall
        userType={source === "account" ? "authenticated" : "guest"}
        extra={
          <>
            <Link to="/hoje" className="enem-button enem-button-secondary">
              Ver prática de hoje
            </Link>
            {bankView && backToBank}
            {saveQuestion}
          </>
        }
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Chip>
          {position ??
            (retry
              ? "NOVA TENTATIVA · PLUS"
              : isStyleQuestion(question)
                ? "QUESTÃO INÉDITA ESTILO ENEM"
                : "PRÁTICA COM QUESTÕES OFICIAIS")}
        </Chip>
        {retry ? (
          <Link {...notebookReturn} className="enem-button enem-button-secondary">
            Voltar ao caderno
          </Link>
        ) : (
          <div className="flex flex-wrap items-start gap-2">
            {backToBank}
            {saveQuestion}
          </div>
        )}
      </div>
      <div className="enem-study-grid">
        <div className="min-w-0 space-y-5">
          <form
            className="enem-card enem-quiz min-w-0 space-y-5 p-5 sm:p-8"
            onSubmit={(event) => {
              event.preventDefault();
              if (source !== "account" || selected === null || result !== null || pending || !ready)
                return;
              const attempt = requestAttempt ?? {
                questionId: question.id,
                selected,
                correct: knownAnswer !== undefined && selected === knownAnswer,
                at: new Date().toISOString(),
                ...(knownAnswer !== undefined ? { correctAnswer: knownAnswer } : {}),
              };
              setSaveFailed(null);
              if (source === "account") {
                setRequestAttempt(attempt);
                setPending(true);
              }
              const failed = (cause?: unknown) => {
                if (cause instanceof PendingAttemptConflict) {
                  setSelected(cause.selected);
                  setRequestAttempt({
                    ...attempt,
                    selected: cause.selected,
                    correct: knownAnswer !== undefined && cause.selected === knownAnswer,
                  });
                }
                setSaveFailed(
                  source === "account"
                    ? cause instanceof Error
                      ? cause.message
                      : "Não foi possível confirmar o envio. Tente novamente para salvar a mesma resposta."
                    : "O navegador não conseguiu salvar esta tentativa. Tente novamente.",
                );
                setPending(false);
              };
              const confirmed = (saved: boolean | PracticeCorrection) => {
                if (!saved) return failed();
                if (typeof saved !== "boolean") setCorrection(saved);
                setSubmitted(attempt.selected);
                setPending(false);
                const isCorrect = typeof saved === "boolean" ? attempt.correct : saved.correct;
                const countedToday =
                  source === "account"
                    ? answeredToday.length
                    : new Set(answeredToday.map((item) => item.questionId)).size;
                const alreadyCounted =
                  source !== "account" &&
                  answeredToday.some((item) => item.questionId === attempt.questionId);
                const dailyCount = alreadyCounted ? countedToday : countedToday + 1;
                trackEvent("enem_question_answered", {
                  user_type: source === "account" ? "authenticated" : "guest",
                  area: question.area,
                  is_correct: isCorrect,
                  daily_count: dailyCount,
                });
                if (source === "account") void refreshAccountProgress?.();
              };
              try {
                const saved = record(attempt, requestId);
                if (typeof saved === "boolean") confirmed(saved);
                else void saved.then(confirmed, failed);
              } catch (cause) {
                failed(cause);
              }
            }}
          >
            <EnemHeading label={origin(question)} title={question.title} />
            {question.prompt ? (
              <>
                <p className="text-xs text-muted-foreground">
                  {isStyleQuestion(question)
                    ? "Questão inédita estilo ENEM · Material autoral (não faz parte de prova oficial do Inep)."
                    : "Enunciado resumido · Consulte a prova para ler o original."}
                </p>
                {question.passage && (
                  <p
                    lang={
                      question.subject === "Inglês"
                        ? "en"
                        : question.subject === "Espanhol"
                          ? "es"
                          : undefined
                    }
                    className="max-w-[65ch] rounded-r-2xl border-l-[3px] border-[var(--apple-blue)] bg-[var(--apple-fill)] py-3.5 pl-4 pr-4 font-editorial text-[0.98rem] leading-relaxed"
                  >
                    {question.passage}
                  </p>
                )}
                <p className="max-w-[65ch] text-[0.98rem] leading-relaxed">{question.prompt}</p>
                {question.note && (
                  <p className="rounded-2xl bg-[var(--apple-fill)] px-4 py-3 text-sm leading-relaxed text-[var(--enem-muted)]">
                    {question.note}
                  </p>
                )}
              </>
            ) : (
              <div className="space-y-2.5 rounded-xl bg-muted p-4">
                <p className="text-sm leading-relaxed">
                  Leia a questão {question.number} na página {question.page} do caderno oficial.
                  Depois, volte e marque a letra escolhida.
                </p>
                <SourceLinks question={question} includeKey={false} />
              </div>
            )}
            {source !== "account" && (
              <section
                className="space-y-3 rounded-2xl border border-[var(--apple-blue)]/25 bg-[var(--apple-blue-tint)] p-4 sm:p-5"
                aria-label="Correção com conta gratuita"
              >
                <p className="inline-flex items-center gap-1.5 font-mono text-[0.72rem] font-semibold text-[var(--apple-blue-text)]">
                  <Lock size={13} strokeWidth={2.2} aria-hidden />
                  Conta gratuita necessária para responder
                </p>
                <p className="text-sm leading-relaxed text-foreground">
                  Entre ou crie uma conta gratuita para marcar a alternativa e verificar sua
                  resposta.
                </p>
                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/cadastro"
                    search={{ next: authNext }}
                    className="enem-button focli-hero-cta"
                  >
                    Criar conta gratuita
                  </Link>
                  <Link
                    to="/entrar"
                    search={{ next: authNext }}
                    className="enem-button enem-button-secondary"
                  >
                    Já tenho conta
                  </Link>
                </div>
              </section>
            )}
            <fieldset
              className="space-y-2.5"
              disabled={source !== "account" || result !== null || choicesLocked}
            >
              <legend className="sr-only">Escolha uma alternativa</legend>
              {question.options.map((option, index) => {
                const chosen = (result ?? selected) === index;
                const state =
                  result !== null && index === answerIndex
                    ? "correct"
                    : result !== null && chosen
                      ? "incorrect"
                      : chosen
                        ? "selected"
                        : "default";
                return (
                  <label
                    key={option}
                    data-state={state}
                    className={`enem-option flex min-h-12 flex-wrap items-center gap-2.5 px-3 py-2.5 has-[input:enabled]:cursor-pointer has-[input:focus-visible]:outline has-[input:focus-visible]:outline-2 has-[input:focus-visible]:outline-offset-2 has-[input:focus-visible]:outline-[var(--enem-blue)] ${
                      state === "correct" ? "focli-option-pop" : ""
                    }`}
                  >
                    <input
                      type="radio"
                      name={name}
                      checked={chosen}
                      onChange={() => setSelected(index)}
                      className="size-4 shrink-0"
                    />
                    {state === "correct" ? (
                      <span
                        className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--apple-green)] text-white"
                        aria-hidden
                      >
                        <svg width="15" height="15" viewBox="0 0 20 20" fill="none" aria-hidden>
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
                      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-[var(--apple-fill)] text-xs font-bold">
                        {String.fromCharCode(65 + index)}
                      </span>
                    )}
                    <span className="min-w-0 flex-1">{option}</span>
                    {state === "correct" && (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[var(--apple-green-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--apple-green-text)]">
                        <Check size={14} strokeWidth={2.25} aria-hidden /> Gabarito
                      </span>
                    )}
                    {state === "incorrect" && (
                      <span className="inline-flex w-fit items-center gap-1 rounded-full bg-[var(--apple-red-tint)] px-2.5 py-1 text-xs font-semibold text-[var(--apple-red)]">
                        <X size={14} strokeWidth={2.25} aria-hidden /> Sua resposta
                      </span>
                    )}
                  </label>
                );
              })}
            </fieldset>
            {source !== "account" ? null : result === null ? (
              <button type="submit" className="enem-button" disabled={selected === null || pending}>
                {pending
                  ? "Salvando resposta…"
                  : saveFailed
                    ? "Tentar salvar novamente"
                    : `Verificar ${retry ? "nova tentativa" : "resposta"} →`}
              </button>
            ) : (
              <div role="status" className="flex flex-wrap items-center gap-3">
                <span className="text-sm font-bold">
                  {result === answerIndex
                    ? "Você acertou!"
                    : (correction ? correction.explanation?.length : question.explanation.length)
                      ? "Veja como resolver na explicação."
                      : "Confira a alternativa do gabarito oficial."}
                </span>
                {onNext && (
                  <button type="button" className="enem-button" onClick={onNext}>
                    Continuar →
                  </button>
                )}
                {retry && (
                  <>
                    {reviewFilters && submitted !== null && (
                      <ReviewNext questionId={question.id} filters={reviewFilters} />
                    )}
                    <Link
                      {...notebookReturn}
                      className={
                        reviewFilters ? "enem-button enem-button-secondary" : "enem-button"
                      }
                    >
                      Voltar ao caderno →
                    </Link>
                  </>
                )}
              </div>
            )}
            {saveFailed && (
              <p
                role="alert"
                className="border-l-2 border-foreground bg-muted py-2 pl-3 text-sm font-medium"
              >
                {saveFailed}
              </p>
            )}
          </form>
          {result !== null && (
            <Solution question={question} selected={result} correction={solution} />
          )}
        </div>
        <aside className="min-w-0 space-y-4">
          <section
            className="enem-card space-y-3 border-l-[3px] p-5"
            style={{ borderLeftColor: areaAccent(question.area) }}
          >
            <p className="inline-flex items-center gap-2 font-mono text-[0.72rem] font-semibold text-[var(--enem-muted)]">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: areaAccent(question.area) }}
                aria-hidden
              />
              {isStyleQuestion(question) ? "Questão inédita estilo ENEM" : "Questão oficial"}
            </p>
            <h2 className="font-display text-xl font-semibold">Sobre esta questão</h2>
            <p className="text-sm text-muted-foreground">
              {question.subject && question.subject !== question.area
                ? question.area + " · " + question.subject
                : question.area}
            </p>
            {question.prompt && <SourceLinks question={question} includeKey={result !== null} />}
            <p className="text-sm leading-relaxed text-[var(--enem-muted)]">
              {hasPlus
                ? "No Plus, a prática no banco disponível é ilimitada."
                : `${usedToday} de ${FREE_LIMIT} questões grátis respondidas hoje.`}
            </p>
            {!hasPlus && (
              <p className="text-xs leading-relaxed text-[var(--enem-muted)]">
                O plano gratuito inclui 5 questões grátis por dia. A correção pelo gabarito pede
                conta gratuita.
              </p>
            )}
          </section>
          <AreaProgressRail />
          <PlusStudyCard />
        </aside>
      </div>
      {!onNext && <RelatedPractice question={question} bankView={bankView} />}
    </div>
  );
}

function ReviewNext({ questionId, filters }: { questionId: string; filters: Filters }) {
  const { attempts } = usePractice();
  const errors = summarizeErrors(attempts);
  const loaded = useEnemQuestionsByIds(errors.map((entry) => entry.questionId));
  const next = nextPendingReview(errors, filters, loaded.data?.items ?? [], questionId);
  if (!next) return <span className="text-sm font-bold">Você chegou ao fim desta revisão.</span>;

  return (
    <Link
      to="/questoes"
      search={{ questao: next.id, sessao: "revisao" }}
      state={{ focliEnemReview: filters }}
      replace
      className="enem-button"
    >
      Próximo erro →
    </Link>
  );
}

function DailyLimitPaywall({
  userType,
  extra,
}: {
  userType: AnalyticsUserType;
  extra?: ReactNode;
}) {
  const tracked = useRef(false);
  useEffect(() => {
    if (tracked.current) return;
    tracked.current = true;
    trackEvent("free_limit_reached", { user_type: userType, trigger: "daily_limit" });
  }, [userType]);
  return (
    <div className="enem-study-grid">
      <section className="focli-plus-card space-y-5 p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-authorial text-[1.85rem] leading-none italic text-[var(--apple-blue-text)]">
            5 de 5 hoje.
          </p>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--apple-green-tint)] px-3 py-1 font-mono text-xs font-bold text-[var(--apple-green-text)]">
            <Check size={13} strokeWidth={2.75} aria-hidden />
            Meta gratuita concluída
          </span>
        </div>
        <h2 className="font-display text-2xl font-bold tracking-[-0.03em] sm:text-[2rem] sm:leading-[1.12]">
          Você completou as 5 questões grátis de hoje.
        </h2>
        <p className="max-w-xl text-sm leading-relaxed text-[var(--enem-muted)] sm:text-base">
          O plano gratuito inclui 5 questões grátis por dia. No Plus, a prática no banco disponível
          é ilimitada, com comentários disponíveis e o Caderno de Erros.
        </p>
        <ul aria-label="Incluído no Focli Plus" className="flex flex-wrap gap-2">
          <li className="focli-fact-chip">
            <span className="size-1.5 rounded-full bg-[var(--apple-blue)]" aria-hidden />
            Prática ilimitada no banco
          </li>
          <li className="focli-fact-chip">
            <Lock
              size={12}
              strokeWidth={2.2}
              className="text-[var(--apple-blue-text)]"
              aria-hidden
            />
            Caderno de Erros · Exclusivo Plus
          </li>
          <li className="focli-fact-chip">
            <span className="size-1.5 rounded-full bg-[var(--apple-blue)]" aria-hidden />
            Explicação passo a passo das questões
          </li>
        </ul>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link
            to="/premium"
            search={{ origem: "daily_limit" }}
            className="enem-button focli-hero-cta"
          >
            Conhecer o Focli Plus
          </Link>
        </div>
      </section>
      <aside className="min-w-0 space-y-4">
        {extra}
        <PlusStudyCard />
      </aside>
    </div>
  );
}

export function Mission({ origem }: { origem?: string | undefined } = {}) {
  const { attempts, source, hasPlus, ready, error } = usePractice();
  const missionQuery = useEnemMission(attempts, source, hasPlus);
  if (!ready || error || missionQuery.isPending) return <PracticeFeedback />;
  if (missionQuery.isError || !missionQuery.data) {
    return (
      <p role="alert" className="text-sm">
        Não foi possível carregar a missão.
      </p>
    );
  }
  const progress = progressForMission(attempts, source, hasPlus, missionQuery.data.questions);
  return (
    <MissionSession
      key={`${progress.day}:${hasPlus}:${progress.mission.map((question) => question.id).join(",")}`}
      progress={progress}
      hasPlus={hasPlus}
      userType={source === "account" ? "authenticated" : "guest"}
      origem={origem}
    />
  );
}

function MissionSession({
  progress,
  hasPlus,
  userType,
  origem,
}: {
  progress: ReturnType<typeof progressForMission<PublicQuestion>>;
  hasPlus: boolean;
  userType: AnalyticsUserType;
  origem?: string | undefined;
}) {
  const { mission } = progress;
  // Keep the current correction visible until Continue, even after the history updates.
  const [currentId, setCurrentId] = useState<string | null>(() =>
    progress.limitReached ? null : (progress.next?.id ?? null),
  );
  const current = mission.find((question) => question.id === currentId);
  if (!current && progress.limitReached && !progress.finished) {
    return <DailyLimitPaywall userType={userType} />;
  }
  if (!current) {
    const exhausted = mission.length === 0;
    return (
      <div className="space-y-5">
        <EnemHeading
          label="Resumo da missão"
          title={
            exhausted
              ? "Você explorou o banco disponível"
              : progress.finished
                ? "Missão de hoje concluída"
                : progress.limitReached
                  ? "Limite de hoje atingido"
                  : "Sua missão de hoje"
          }
        />
        <div className="enem-card space-y-3 p-6">
          {exhausted ? (
            <p>
              Você já respondeu às questões disponíveis. O catálogo está em expansão; consulte as
              provas oficiais no banco.
            </p>
          ) : (
            <>
              <p>
                {progress.completed} de {mission.length} questões da missão respondidas hoje
              </p>
              <p className="font-display text-2xl font-extrabold">
                {progress.correct} {progress.correct === 1 ? "acerto" : "acertos"}
              </p>
              <progress
                className="enem-mission-progress"
                value={progress.completed}
                max={mission.length}
                aria-label="Progresso da missão diária"
              />
              {progress.completed > 0 && (
                <p className="text-sm text-muted-foreground">
                  O resumo considera a última resposta de hoje em cada questão da missão.
                </p>
              )}
              {progress.limitReached && !progress.finished && (
                <p className="text-sm text-muted-foreground">
                  Você atingiu o limite gratuito de hoje. Respostas fora da missão também contam.
                  Continue amanhã ou conheça o Plus para praticar mais.
                </p>
              )}
            </>
          )}
          <div className="flex flex-wrap gap-3">
            <Link to="/caderno-de-erros" className="enem-button">
              {hasPlus ? "Revisar no Caderno de Erros" : "Conhecer o Caderno de Erros Plus"}
            </Link>
            <Link to="/questoes" className="enem-button enem-button-secondary">
              Explorar banco
            </Link>
            <Link to="/hoje" className="enem-button enem-button-secondary">
              Voltar para Hoje
            </Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="enem-mission-session space-y-5">
      <div className="enem-card space-y-2 px-4 py-3">
        <p className="text-sm text-muted-foreground">
          {progress.completed} de {mission.length} questões respondidas na missão
        </p>
        <progress
          className="enem-mission-progress"
          value={progress.completed}
          max={mission.length}
          aria-label="Progresso da missão diária"
        />
        {!hasPlus && (
          <p className="text-xs text-[var(--enem-muted)]">
            5 questões grátis por dia no plano gratuito.
          </p>
        )}
      </div>
      <Quiz
        key={current.id}
        question={current}
        position={`Questão ${mission.indexOf(current) + 1} de ${mission.length}`}
        onNext={() => setCurrentId(progress.limitReached ? null : (progress.next?.id ?? null))}
        origem={origem}
      />
    </div>
  );
}
