import { useEffect, useRef, useState, type RefObject } from "react";

const DESKTOP_COUNT = 48;
const MOBILE_COUNT = 32;

function frameUrl(tier: "desktop" | "mobile", indexZeroBased: number): string {
  const num = String(indexZeroBased + 1).padStart(2, "0");
  return `/stack-to-five/${tier}/frame-${num}.webp`;
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

function detectReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function detectMobileTier(): boolean {
  if (typeof window === "undefined") return true;
  return window.innerWidth < 768;
}

/**
 * Scroll-driven studio 3D canvas ("Da pilha ao foco"):
 * - Pure Canvas 2D + passive scroll + rAF (zero Three.js/GSAP in bundle).
 * - Never blocks LCP: initial markup renders only a lazy low-priority Frame 01 via <picture>,
 *   and full 2-pass WebP sequence decode starts ONLY after first scroll or when the stage
 *   approaches the viewport (IntersectionObserver).
 * - Parks cleanly above `stopBeforeId` (`#planos`) via overshoot transform so it never covers plan CTAs.
 * - Under `prefers-reduced-motion: reduce`, skips sequence decoding and shows only the final static frame.
 */
export function StackToFive({
  stageRef,
  stopBeforeId = "planos",
  viewport = "all",
  className = "",
  onProgress,
}: {
  stageRef: RefObject<HTMLElement | null>;
  stopBeforeId?: string;
  viewport?: "all" | "mobile" | "desktop";
  className?: string;
  onProgress?: (progress: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const parkRef = useRef<HTMLDivElement | null>(null);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  const [reducedMotion, setReducedMotion] = useState(false);
  const [tier, setTier] = useState<"desktop" | "mobile">(
    viewport === "desktop" ? "desktop" : "mobile",
  );
  const [activeViewport, setActiveViewport] = useState(true);
  const [canvasReady, setCanvasReady] = useState(false);

  useEffect(() => {
    setReducedMotion(detectReducedMotion());
    const syncViewport = () => {
      const mobile = detectMobileTier();
      setTier(mobile ? "mobile" : "desktop");
      const isLg = window.innerWidth >= 1024;
      setActiveViewport(viewport === "all" || (viewport === "desktop" ? isLg : !isLg));
    };
    syncViewport();

    if (typeof window === "undefined" || typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotionChange = () => setReducedMotion(mq.matches);
    mq.addEventListener?.("change", onMotionChange);
    window.addEventListener("resize", syncViewport, { passive: true });
    return () => {
      mq.removeEventListener?.("change", onMotionChange);
      window.removeEventListener("resize", syncViewport);
    };
  }, [viewport]);

  useEffect(() => {
    if (reducedMotion || !activeViewport || typeof window === "undefined") return;
    if (typeof navigator !== "undefined" && /jsdom/i.test(navigator.userAgent)) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const total = tier === "mobile" ? MOBILE_COUNT : DESKTOP_COUNT;
    const images: (HTMLImageElement | null)[] = new Array<HTMLImageElement | null>(total).fill(
      null,
    );
    let cancelled = false;
    let decodeStarted = false;
    let currentFrame = 0;
    let lastDrawn = -1;
    let rafId = 0;
    let fallbackTimer: ReturnType<typeof setTimeout> | null = null;

    function resizeCanvas() {
      if (!canvas) return;
      const rect = canvas.getBoundingClientRect();
      const side = Math.max(240, Math.round(rect.width || (tier === "mobile" ? 320 : 480)));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const target = Math.round(side * dpr);
      if (canvas.width !== target || canvas.height !== target) {
        canvas.width = target;
        canvas.height = target;
        lastDrawn = -1;
      }
    }

    function pickNearestLoaded(index: number): HTMLImageElement | null {
      const exact = images[index];
      if (exact && exact.complete && exact.naturalWidth > 0) return exact;
      for (let dist = 1; dist < total; dist++) {
        const right = index + dist;
        if (right < total) {
          const img = images[right];
          if (img && img.complete && img.naturalWidth > 0) return img;
        }
        const left = index - dist;
        if (left >= 0) {
          const img = images[left];
          if (img && img.complete && img.naturalWidth > 0) return img;
        }
      }
      return null;
    }

    function draw(index: number, force = false) {
      if (!canvas || !ctx) return;
      if (!force && index === lastDrawn) return;
      const img = pickNearestLoaded(index);
      if (!img) return;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      lastDrawn = index;
      setCanvasReady(true);
    }

    function measureProgress(): number {
      const stage = stageRef.current;
      const vh = window.innerHeight || 800;
      if (!stage) return 0;
      const rect = stage.getBoundingClientRect();
      // Sync chapters cleanly: Step 01 -> stack (0..0.30), Step 02 -> fold split (0.35..0.68), Step 03 -> 5 cards + green check (0.75..1.0)
      const startOffset = vh * 0.28;
      const span = Math.max(1, rect.height - vh * 0.72);
      return clamp01((startOffset - rect.top) / span);
    }

    function applyStopBefore() {
      const parkEl = parkRef.current;
      if (!parkEl) return;
      const stopEl = document.getElementById(stopBeforeId);
      if (!stopEl) {
        parkEl.style.transform = "translate3d(0, 0, 0)";
        return;
      }
      const stopRect = stopEl.getBoundingClientRect();
      const parkRect = parkEl.getBoundingClientRect();
      const currentTransformY = Number(parkEl.dataset["parkY"] || "0");
      const naturalBottom = parkRect.bottom + currentTransformY;
      const gap = 28;
      const overshoot = Math.max(0, naturalBottom - (stopRect.top - gap));
      parkEl.dataset["parkY"] = String(overshoot);
      parkEl.style.transform =
        overshoot > 0.5 ? `translate3d(0, -${overshoot.toFixed(1)}px, 0)` : "translate3d(0, 0, 0)";
    }

    function loadFrame(idx: number) {
      if (cancelled || images[idx]) return;
      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        if (cancelled) return;
        if (idx === currentFrame || lastDrawn === -1) draw(currentFrame, true);
      };
      img.src = frameUrl(tier, idx);
      images[idx] = img;
    }

    function startProgressiveDecode() {
      if (cancelled || decodeStarted) return;
      decodeStarted = true;
      resizeCanvas();
      // Pass 1: coarse keyframes (1-in-6 + final frame) so fast scrollers get instant continuity
      const coarse: number[] = [];
      const rest: number[] = [];
      for (let k = 0; k < total; k++) {
        if (k === 0 || k === total - 1 || k % 6 === 0) coarse.push(k);
        else rest.push(k);
      }
      for (const idx of coarse) loadFrame(idx);
      // Pass 2: fill in intermediate frames gently
      fallbackTimer = globalThis.setTimeout(() => {
        if (cancelled) return;
        for (const idx of rest) loadFrame(idx);
      }, 260);
    }

    function sync() {
      rafId = 0;
      if (cancelled) return;
      if (!decodeStarted && (window.scrollY || 0) > 60) {
        startProgressiveDecode();
      }
      const p = measureProgress();
      const idx = Math.round(p * (total - 1));
      currentFrame = idx;
      if (decodeStarted) draw(idx);
      applyStopBefore();
      onProgressRef.current?.(p);
    }

    function scheduleSync() {
      if (rafId !== 0 || cancelled) return;
      rafId = window.requestAnimationFrame(sync);
    }

    // Trigger progressive decode ONLY once the narrative section approaches the viewport (or user scrolls)
    let observer: IntersectionObserver | null = null;
    const stageEl = stageRef.current;
    if (stageEl && typeof IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            startProgressiveDecode();
            scheduleSync();
            observer?.disconnect();
          }
        },
        { rootMargin: "420px 0px" },
      );
      observer.observe(stageEl);
    }

    if ((window.scrollY || 0) > 60) {
      startProgressiveDecode();
      scheduleSync();
    }

    const onResize = () => {
      resizeCanvas();
      scheduleSync();
    };

    window.addEventListener("scroll", scheduleSync, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      cancelled = true;
      observer?.disconnect();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (fallbackTimer !== null) globalThis.clearTimeout(fallbackTimer);
      window.removeEventListener("scroll", scheduleSync);
      window.removeEventListener("resize", onResize);
    };
  }, [activeViewport, reducedMotion, stageRef, stopBeforeId, tier]);

  const finalDesktop = frameUrl("desktop", DESKTOP_COUNT - 1);
  const finalMobile = frameUrl("mobile", MOBILE_COUNT - 1);
  const desktopSrc = reducedMotion ? finalDesktop : frameUrl("desktop", 0);
  const mobileSrc = reducedMotion ? finalMobile : frameUrl("mobile", 0);

  return (
    <div
      ref={parkRef}
      data-stack-to-five={reducedMotion ? "reduced-motion" : tier}
      className={`relative mx-auto aspect-square w-full max-w-[340px] select-none sm:max-w-[420px] lg:max-w-[470px] ${className}`}
    >
      {/* Subtle studio blue pulse behind the floating 3D object */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-[14%] rounded-full bg-[radial-gradient(circle,rgba(0,110,254,0.12)_0%,transparent_72%)] dark:bg-[radial-gradient(circle,rgba(9,111,250,0.2)_0%,transparent_72%)]"
      />

      {/* Responsive lazy low-priority fallback: mobile never fetches desktop frame, LCP stays on H1, CLS = 0 */}
      <picture>
        <source media="(min-width: 768px)" srcSet={desktopSrc} />
        <img
          src={mobileSrc}
          alt={
            reducedMotion
              ? "Cinco cartões numerados de questões do ENEM em destaque, com o cartão 01 de Matemática marcado em verde."
              : "Pilha colorida de apostilas do ENEM se transformando em cinco cartões de questão com o ponto azul do Focli."
          }
          width={tier === "mobile" ? 420 : 540}
          height={tier === "mobile" ? 420 : 540}
          loading="lazy"
          decoding="async"
          fetchPriority="low"
          className={`relative z-10 size-full object-contain transition-opacity duration-200 ${
            !reducedMotion && canvasReady ? "opacity-0" : "opacity-100"
          }`}
        />
      </picture>

      {!reducedMotion && (
        <canvas
          ref={canvasRef}
          aria-hidden
          className={`pointer-events-none absolute inset-0 z-20 size-full transition-opacity duration-200 ${
            canvasReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}
