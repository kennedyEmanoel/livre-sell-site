/** Abaixo disto, a animação já parece travada. */
const MIN_FPS = 35;
/** Quanto o 3D precisa piorar o ritmo normal do aparelho para ser o culpado. */
const WORSE = 1.6;
/** O começo do 3D sempre engasga um pouco: não conta. */
const WARM_UP_MS = 1000;
const WINDOW_MS = 2000;
const PAUSED_MS = 400;
/** Intervalos maiores que isto são a aba em segundo plano, não lentidão. */
const AWAY_MS = 1000;

/** Ritmo usado se não der para medir: 60 quadros por segundo. */
const DEFAULT_INTERVAL = 1000 / 60;
/** O modo de pouca energia limita a 30: abaixo disso, não é o ritmo normal. */
const LONGEST_NORMAL = 1000 / 30;

/**
 * Ritmo do aparelho sem o 3D. Olha os quadros mais rápidos, porque a página
 * ainda pode estar terminando de carregar: a média sairia lenta demais.
 */
export function normalInterval(intervals: number[]): number {
  const sorted = [...intervals].sort((a, b) => a - b);
  const fast = sorted[Math.floor(sorted.length / 4)] ?? DEFAULT_INTERVAL;
  return Math.min(fast, LONGEST_NORMAL);
}

/** Tempo médio entre dois quadros, sem os 10% piores (travadinhas isoladas). */
export function typicalInterval(intervals: number[]): number {
  const valid = intervals
    .filter((interval) => interval < AWAY_MS)
    .sort((a, b) => a - b);
  const kept = valid.slice(0, Math.max(1, Math.floor(valid.length * 0.9)));
  if (valid.length === 0) return DEFAULT_INTERVAL;
  return kept.reduce((sum, interval) => sum + interval, 0) / kept.length;
}

/**
 * Se o 3D deixou a página lenta. Não basta estar lenta: no modo de pouca
 * energia, o iPhone limita tudo a 30 quadros por segundo, com ou sem 3D.
 */
export function isSlow(without3D: number, with3D: number): boolean {
  return with3D > Math.max(1000 / MIN_FPS, without3D * WORSE);
}

/** Anota os intervalos entre os quadros da página por alguns instantes. */
export function recordIntervals(
  duration: number,
  signal?: AbortSignal,
): Promise<number[]> {
  return new Promise((resolve) => {
    const intervals: number[] = [];
    let start = 0;
    let last = 0;
    let frame = 0;
    const finish = () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
      signal?.removeEventListener('abort', finish);
      resolve(intervals);
    };
    const tick = (now: number) => {
      if (last) intervals.push(now - last);
      else start = now;
      last = now;
      if (now - start >= duration) finish();
      else frame = requestAnimationFrame(tick);
    };
    // Numa aba em segundo plano não há quadros: não espera para sempre.
    const timer = setTimeout(finish, duration * 3);
    signal?.addEventListener('abort', finish);
    frame = requestAnimationFrame(tick);
  });
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/**
 * Acompanha a fluidez com o 3D ligado e avisa se ele estiver pesado demais.
 * Antes de avisar, pausa o 3D por um instante: se a página continuar lenta sem
 * ele, a causa é outra (pouca energia, por exemplo) e o 3D volta.
 */
export function watchFluidity(
  without3D: number,
  actions: { pause: (paused: boolean) => void; onSlow: () => void },
): () => void {
  const controller = new AbortController();
  const { signal } = controller;

  const watch = async () => {
    let normal = without3D;
    await wait(WARM_UP_MS);
    while (!signal.aborted) {
      const current = typicalInterval(await recordIntervals(WINDOW_MS, signal));
      if (signal.aborted) return;
      if (!isSlow(normal, current)) continue;

      actions.pause(true);
      const paused = normalInterval(await recordIntervals(PAUSED_MS, signal));
      if (signal.aborted) return;
      if (isSlow(paused, current)) return actions.onSlow();
      normal = paused;
      actions.pause(false);
    }
  };
  void watch();
  return () => controller.abort();
}
