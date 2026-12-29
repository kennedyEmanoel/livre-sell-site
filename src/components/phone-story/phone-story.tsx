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
import { PhoneFallback } from './phone-fallback';
import type { StoryState } from './phone-scene';
import { clamp, LAST, SIDE_SIGN, stepAt } from './pose';
import styles from './phone-story.module.css';
import { steps } from './steps';
import { supportsWebGL } from './webgl';

const PhoneScene = dynamic(() => import('./phone-scene'), { ssr: false });

/** Quanto dura o toque em "Salvar venda", antes da animação final. */
const TAP_MS = 250;
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)';

function onReducedMotionChange(notify: () => void) {
  const query = matchMedia(REDUCED_MOTION);
  query.addEventListener('change', notify);
  return () => query.removeEventListener('change', notify);
}

/** Se o 3D falhar, some sem derrubar a página: o celular 2D continua no lugar. */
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
  });

  const [active, setActive] = useState(0);
  const [celebrating, setCelebrating] = useState(false);
  const [visible, setVisible] = useState(true);
  const [canUse3D, setCanUse3D] = useState<boolean>();
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);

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
    let timer = 0;
    let cancelled = false;
    const start = () => {
      timer = window.setTimeout(async () => {
        const supported = await supportsWebGL();
        if (!cancelled) setCanUse3D(supported);
      }, 200);
    };
    if (document.readyState === 'complete') start();
    else addEventListener('load', start, { once: true });
    return () => {
      cancelled = true;
      clearTimeout(timer);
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

  const use3D = canUse3D === true && !failed;
  const show3D = use3D && ready;

  return (
    <section
      ref={section}
      className={styles.story}
      style={{ '--steps': steps.length } as CSSProperties}
      aria-label="O app em uso, do início até uma venda feita"
    >
      <div ref={bar} className={styles.progress} aria-hidden />

      <div
        ref={stage}
        className={styles.stage}
        aria-hidden
        data-mode={show3D ? '3d' : '2d'}
        style={{ '--x': SIDE_SIGN[steps[active].side] } as CSSProperties}
      >
        <div className={styles.visual}>
          <div ref={backdropMover} className={styles.mover}>
            <Celebration celebrating={celebrating} confetti={!reducedMotion} />
          </div>
          <div className={`${styles.mover} ${styles.flat}`}>
            <PhoneFallback
              active={active}
              tilted={canUse3D !== false && !failed}
            />
          </div>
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
                  visible={visible}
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
