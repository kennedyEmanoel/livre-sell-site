'use client';

import { ContactShadows } from '@react-three/drei';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { easing } from 'maath';
import {
  type RefObject,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { Group } from 'three';
import { Phone3D, PHONE_HEIGHT } from './phone-3d';
import { poseAt, restPoses, SIDE_SIGN } from './pose';
import { PhoneScreen } from './screen-material';
import { smallScreenOf, steps } from './steps';
import { lightWithStudio } from './studio';

/** Quantas vezes o canvas é mais alto que o celular (igual ao CSS). */
const CANVAS_RATIO = 1.36;
const FOV = 26;
const DEG = Math.PI / 180;
const CAMERA_Z = (PHONE_HEIGHT * CANVAS_RATIO) / 2 / Math.tan((FOV / 2) * DEG);

/** Câmera e sombra, usadas também para gerar as fotos da versão leve. */
export const CAMERA = {
  fov: FOV,
  position: [0, 2.2, CAMERA_Z] as [number, number, number],
  near: 10,
  far: 90,
};
export const SHADOW = {
  position: [0, -PHONE_HEIGHT / 2 - 1.25, 0] as [number, number, number],
  scale: [15, 9] as [number, number],
  far: 9,
  blur: 2.6,
  opacity: 0.62,
  resolution: 256,
};

/** Pelo menos 2x, para o texto do app ficar nítido em qualquer tela. */
const pixelRatio = () => Math.min(3, Math.max(2, window.devicePixelRatio));
/** Parte da altura do canvas que a largura da tela do app ocupa, no máximo. */
const SCREEN_PART = 0.38;
/** Sem novidade na rolagem por este tempo, ela parou. */
const SCROLL_END_MS = 120;
/** Tempo, em segundos, que o celular leva para alcançar a pose-alvo. */
const FOLLOW = 0.32;
const FOLLOW_FINALE = 0.42;

/** O que a rolagem informa à cena. Muda sem renderizar o React de novo. */
export type StoryState = {
  progress: number;
  active: number;
  tapping: boolean;
  celebrating: boolean;
  /** Quando a página rolou pela última vez (`performance.now()`). */
  scrolledAt: number;
};

/** Devolve a vez ao navegador entre um pedaço pesado e outro. */
const pause = () => new Promise((resolve) => setTimeout(resolve, 16));

type SceneProps = {
  story: RefObject<StoryState>;
  /** Elementos que acompanham o celular de um lado para o outro. */
  canvasMover: RefObject<HTMLDivElement | null>;
  backdropMover: RefObject<HTMLDivElement | null>;
  reducedMotion: boolean;
  onReady: () => void;
};

function Rig({
  story,
  canvasMover,
  backdropMover,
  reducedMotion,
  onReady,
}: SceneProps) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  const group = useRef<Group>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const motion = useRef<{
    x: number;
    backdropX: number;
    angle: number;
    tilt: number;
    scale: number;
    mouseX: number;
    mouseY: number;
    float: number;
    active: number;
  } | null>(null);

  const canvasHeight = useThree((state) => state.size.height);
  const [screen] = useState(() => {
    // No toque, a tela de 780 px basta: o aparelho não mostra mais que isso.
    const isSmall =
      matchMedia('(pointer: coarse)').matches &&
      canvasHeight * pixelRatio() * SCREEN_PART <= 780;
    return new PhoneScreen(
      steps.map((step) => (isSmall ? smallScreenOf(step) : step.screen)),
    );
  });

  /*
   * Prepara a cena em pedaços, para a página não travar enquanto isso: luzes,
   * compilação em segundo plano e a tela atual. As vizinhas vêm depois.
   */
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    let turnOffStudio = () => {};

    const prepare = async () => {
      const firstScreen = screen.start(story.current.active, gl);
      try {
        turnOffStudio = await lightWithStudio(scene, signal);
      } catch (error) {
        if (signal.aborted) return;
        console.error('Falha ao carregar a luz do celular', error);
      }
      if (signal.aborted) return turnOffStudio();

      await pause();
      if (signal.aborted) return;
      await gl.compileAsync(scene, camera);
      await firstScreen;
      if (signal.aborted) return;
      onReady();
      await screen.downloadAll();
    };
    void prepare();

    return () => {
      controller.abort();
      turnOffStudio();
    };
  }, [camera, gl, onReady, scene, screen, story]);

  useEffect(() => () => screen.dispose(), [screen]);

  // Inclinação que segue o mouse, só no computador.
  useEffect(() => {
    if (reducedMotion) return;
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    const follow = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / innerHeight) * 2 - 1;
    };
    addEventListener('pointermove', follow, { passive: true });
    return () => removeEventListener('pointermove', follow);
  }, [reducedMotion]);

  useFrame((state, frameDelta) => {
    const phone = group.current;
    if (!phone) return;
    const delta = Math.min(frameDelta, 0.05);
    const { progress, active, tapping, celebrating } = story.current;

    // Com "reduzir movimento", o celular fica parado na pose de cada etapa.
    const still = {
      ...restPoses[active],
      angle: steps[active].pose.angle,
      x: SIDE_SIGN[steps[active].side],
    };
    const target = reducedMotion ? still : poseAt(progress, celebrating);

    if (
      !motion.current ||
      (reducedMotion && motion.current.active !== active)
    ) {
      if (motion.current) {
        canvasMover.current?.animate(
          { opacity: [0, 1] },
          { duration: 400, easing: 'ease-out' },
        );
      }
      motion.current = {
        ...target,
        backdropX: target.x,
        mouseX: 0,
        mouseY: 0,
        float: 0,
        active,
      };
    }

    const m = motion.current;
    const follow = celebrating ? FOLLOW_FINALE : FOLLOW;
    easing.damp(m, 'x', target.x, FOLLOW, delta);
    easing.damp(m, 'backdropX', target.x, FOLLOW * 1.5, delta);
    easing.damp(m, 'angle', target.angle, follow, delta);
    easing.damp(m, 'tilt', target.tilt, FOLLOW, delta);
    easing.damp(m, 'scale', target.scale, follow, delta);
    if (!reducedMotion) {
      easing.damp(m, 'mouseX', pointer.current.x, 0.5, delta);
      easing.damp(m, 'mouseY', pointer.current.y, 0.5, delta);
      easing.damp(m, 'float', 1, 1.2, delta);
    }

    const time = state.clock.elapsedTime;
    phone.rotation.set(
      -m.tilt * DEG + m.mouseY * 0.05 + Math.sin(time * 0.9) * 0.012 * m.float,
      m.angle * DEG + m.mouseX * 0.09 + Math.sin(time * 0.7) * 0.02 * m.float,
      0,
    );
    phone.position.y = Math.sin(time * 1.25) * 0.14 * m.float;
    phone.scale.setScalar(m.scale);

    canvasMover.current?.style.setProperty('--x', m.x.toFixed(4));
    backdropMover.current?.style.setProperty('--x', m.backdropX.toFixed(4));

    const scrolling =
      performance.now() - story.current.scrolledAt < SCROLL_END_MS;
    screen.keepNear(active, scrolling, gl);
    screen.update(active, reducedMotion ? null : m.angle, tapping, delta);
  });

  return (
    <group ref={group}>
      <Phone3D screen={screen.material} />
    </group>
  );
}

export default function PhoneScene({
  visible,
  onLost,
  onReady,
  ...rig
}: SceneProps & { visible: boolean; onLost: () => void }) {
  const [prepared, setPrepared] = useState(false);
  const handleReady = useCallback(() => {
    setPrepared(true);
    onReady();
  }, [onReady]);

  return (
    <Canvas
      // Antes de estar pronta e fora da tela, nada é desenhado.
      frameloop={prepared && visible ? 'always' : 'never'}
      dpr={pixelRatio()}
      camera={CAMERA}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      resize={{ scroll: false }}
      style={{ pointerEvents: 'none' }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, 0, 0);
        // Conferir erros obriga o aparelho a esperar cada compilação.
        gl.debug.checkShaderErrors = process.env.NODE_ENV !== 'production';
        gl.domElement.addEventListener('webglcontextlost', onLost);
      }}
    >
      <Rig {...rig} onReady={handleReady} />
      <ContactShadows {...SHADOW} />
    </Canvas>
  );
}
