'use client';

import dynamic from 'next/dynamic';
import {
  Component,
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { Celebration } from './celebration';
import { normalInterval, recordIntervals, watchFluidity } from './fluidity';
import { PhonePhotos, preloadPhotos } from './phone-photos';
import type { StoryState } from './phone-scene';
import { clamp, LAST, poseAt, SIDE_SIGN, stepAt } from './pose';
import styles from './phone-story.module.css';
import { steps } from './steps';
import { supportsWebGL } from './webgl';

const PhoneScene = dynamic(() => import('./phone-scene'), { ssr: false });

/** Quanto dura o toque em "Salvar venda", antes da animação final. */
const TAP_MS = 250;
/** Quanto dura a passagem de uma versão do celular para outra (igual ao CSS). */
const SWAP_MS = 700;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function onReducedMotionChange(notify: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

/** Se o 3D falhar, some sem derrubar a página: as fotos continuam no lugar. */
class SceneBoundary extends Component<
  { onError: () => void; children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.error('Falha ao abrir o celular 3D', error);
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/** Seção que conta a história do app com um celular que acompanha a rolagem. */
export function PhoneStory() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const canvasMover = useRef<HTMLDivElement>(null);
  const backdropMover = useRef<HTMLDivElement>(null);
  const texts = useRef<(HTMLDivElement | null)[]>([]);
  const story = useRef<StoryState>({
    progress: 0,
    active: 0,
    tapping: false,
    celebrating: false,
    scrolledAt: 0,
  });
  /** Intervalo entre os quadros da página antes de o 3D começar. */
  const without3D = useRef(0);
  /** O 3D travou, e as fotos entram na próxima troca de etapa. */
  const photosWaiting = useRef(false);

  const [active, setActive] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [visible, setVisible] = useState(true);
  const [canUse3D, setCanUse3D] = useState<boolean>();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  /** O 3D deixou a página lenta. Vale até ela ser recarregada. */
  const [slow, setSlow] = useState(false);
  /** A última passagem que já terminou: para o 3D ou dele para as fotos. */
  const [settled, setSettled] = useState<'3d' | 'lite'>();

  const reducedMotion = useSyncExternalStore(
    onReducedMotionChange,
    () => matchMedia(REDUCED_MOTION).matches,
    () => false,
  );

  const handleReady = useCallback(() => setReady(true), []);
  const handleFailure = useCallback(() => setFailed(true), []);

  // Leitura da rolagem.
  useEffect(() => {
    let frame = 0;
    let tapTimer = 0;

    const enterStep = (index: number) => {
      const finale = steps[index].finale ?? false;
      clearTimeout(tapTimer);
      story.current.active = index;
      story.current.tapping = finale;
      story.current.celebrating = false;
      setActive(index);
      setCelebrating(false);
      // Aqui nenhum texto está visível: é a hora mais discreta para trocar.
      if (photosWaiting.current) setSlow(true);
      if (finale) {
        tapTimer = window.setTimeout(() => {
          story.current.tapping = false;
          story.current.celebrating = true;
          setCelebrating(true);
        }, TAP_MS);
      }
    };

    const read = () => {
      frame = 0;
      if (!section.current || !stage.current) return;
      const { top, height } = section.current.getBoundingClientRect();
      const stageHeight = stage.current.offsetHeight;
      const progress = clamp(-top / (height - stageHeight), 0, 1) * LAST;
      story.current.progress = progress;
      bar.current?.style.setProperty('scale', `${progress / LAST} 1`);

      // Os textos não rolam com a página: quem os move é só esta conta. Se os
      // dois mexessem neles, o texto tremeria no celular. Cada um esmaece antes
      // de passar por cima do celular.
      const travel = innerWidth <= 820 ? 0.28 : 0.7;
      texts.current.forEach((text, index) => {
        if (!text) return;
        const distance = progress - index;
        text.style.opacity = `${clamp(1 - (Math.abs(distance) - 0.12) / 0.22, 0, 1)}`;
        text.style.translate = `0 ${-clamp(distance, -1, 1) * travel * stageHeight}px`;
      });

      const next = stepAt(progress);
      if (next !== story.current.active) enterStep(next);
    };

    const schedule = () => {
      story.current.scrolledAt = performance.now();
      frame ||= requestAnimationFrame(read);
    };
    schedule();
    addEventListener('scroll', schedule, { passive: true });
    addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(tapTimer);
      removeEventListener('scroll', schedule);
      removeEventListener('resize', schedule);
    };
  }, []);

  // O 3D só começa a baixar depois que a página terminou de carregar.
  useEffect(() => {
    let cancelled = false;
    const start = async () => {
      without3D.current = normalInterval(await recordIntervals(500));
      if (cancelled) return;
      const supported = await supportsWebGL();
      if (!cancelled) setCanUse3D(supported);
    };
    if (document.readyState === 'complete') void start();
    else addEventListener('load', start, { once: true });
    return () => {
      cancelled = true;
      removeEventListener('load', start);
    };
  }, []);

  useEffect(() => {
    if (!section.current) return;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    observer.observe(section.current);
    return () => observer.disconnect();
  }, []);

  /** Versão leve: as fotos ficam no lugar do 3D. */
  const lite = slow || failed || canUse3D === false;
  const use3D = canUse3D === true && !failed && settled !== 'lite';
  const show3D = use3D && ready && !lite;
  const mode = lite ? 'lite' : show3D ? '3d' : '2d';

  // Depois da passagem, a versão que saiu é desligada e libera a memória.
  useEffect(() => {
    if (mode === '2d') return;
    const timer = setTimeout(() => setSettled(mode), SWAP_MS);
    return () => clearTimeout(timer);
  }, [mode]);

  // Se o 3D deixar a página lenta, ele para na hora e dá lugar às fotos.
  useEffect(() => {
    if (!show3D || !visible || reducedMotion) return;
    let cancelled = false;

    const changeToPhotos = async () => {
      const { active: from } = story.current;
      try {
        await preloadPhotos(from);
      } catch (error) {
        console.error('Falha ao carregar as fotos do celular', error);
        if (!cancelled) setPaused(false);
        return;
      }
      if (cancelled) return;
      const { active: now, progress } = story.current;
      const { angle } = poseAt(progress, false);
      const isFacing = Math.cos((angle * Math.PI) / 180) > 0.5;
      // Não deixa o celular parado no meio de uma volta.
      if (now !== from || now === LAST || !isFacing) setSlow(true);
      else photosWaiting.current = true;
    };

    const stop = watchFluidity(without3D.current, {
      pause: setPaused,
      onSlow: () => void changeToPhotos(),
    });
    return () => {
      cancelled = true;
      stop();
      if (!photosWaiting.current) setPaused(false);
    };
  }, [show3D, visible, reducedMotion]);

  return (
    <section
      ref={section}
      className={styles.story}
      data-lite={lite}
      style={{ '--steps': steps.length } as CSSProperties}
      aria-label="O app em uso, do início até uma venda feita"
    >
      <div ref={bar} className={styles.progress} aria-hidden />

      <div
        ref={stage}
        className={styles.stage}
        aria-hidden
        data-mode={mode}
        style={{ '--x': SIDE_SIGN[steps[active].side] } as CSSProperties}
      >
        <div className={styles.visual}>
          <div ref={backdropMover} className={styles.mover}>
            <Celebration celebrating={celebrating} confetti={!reducedMotion} />
          </div>
          {!(show3D && settled === '3d') && (
            <div
              className={`${styles.mover} ${styles.photos}`}
              data-over-3d={lite && use3D}
            >
              <PhonePhotos active={active} lite={lite} />
            </div>
          )}
          {use3D && (
            <div
              ref={canvasMover}
              className={`${styles.mover} ${styles.canvas}`}
            >
              <SceneBoundary onError={handleFailure}>
                <PhoneScene
                  story={story}
                  canvasMover={canvasMover}
                  backdropMover={backdropMover}
                  reducedMotion={reducedMotion}
                  visible={visible && !paused && !lite}
                  onReady={handleReady}
                  onLost={handleFailure}
                />
              </SceneBoundary>
            </div>
          )}
        </div>
      </div>

      <div className={styles.steps}>
        {steps.map((step, index) => {
          const Title = index === 0 ? 'h1' : 'h2';
          return (
            <div key={step.id} className={styles.step} data-side={step.side}>
              <div
                ref={(element) => {
                  texts.current[index] = element;
                }}
                className={styles.text}
                data-finale={step.finale}
                data-done={step.finale && celebrating}
              >
                <p className={styles.tag}>{step.tag}</p>
                <Title className={styles.title}>{step.title}</Title>
                <p className={styles.body}>{step.text}</p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
