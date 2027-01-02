import { ContactShadows } from '@react-three/drei';
import { Canvas, useThree } from '@react-three/fiber';
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import type { Group } from 'three';
import { Phone3D } from '@/components/phone-story/phone-3d';
import { CAMERA, SHADOW } from '@/components/phone-story/phone-scene';
import { PhoneScreen } from '@/components/phone-story/screen-material';
import { photoOf, SHADOW_PHOTO, steps } from '@/components/phone-story/steps';
import { lightWithStudio } from '@/components/phone-story/studio';

/** Todas as fotos na pose da primeira etapa: só a tela muda. */
const { angle, tilt } = steps[0].pose;
const DEG = Math.PI / 180;

/** Fotografa a sombra e cada tela e manda para scripts/fotos.mjs salvar. */
function Photographer() {
  const { gl, scene, advance } = useThree();
  const phone = useRef<Group>(null);
  const shadow = useRef<Group>(null);
  const [screen] = useState(
    () => new PhoneScreen(steps.map((step) => step.screen)),
  );

  useEffect(() => {
    const shoot = async (name: string) => {
      advance(performance.now());
      const blob = await new Promise<Blob | null>((resolve) =>
        gl.domElement.toBlob(resolve),
      );
      await fetch(`/salvar?nome=${name}`, { method: 'POST', body: blob });
    };
    const run = async () => {
      await lightWithStudio(scene, new AbortController().signal);
      // A sombra é calculada no primeiro quadro; depois, o celular sai da foto.
      advance(performance.now());
      phone.current!.visible = false;
      await shoot(SHADOW_PHOTO);
      phone.current!.visible = true;
      shadow.current!.visible = false;
      for (const [index, step] of steps.entries()) {
        await screen.start(index, gl);
        await shoot(photoOf(step));
      }
      await fetch('/fim', { method: 'POST' });
    };
    run().catch((error) =>
      fetch('/fim', { method: 'POST', body: String(error) }),
    );
  }, [advance, gl, scene, screen]);

  return (
    <>
      <group ref={phone} rotation={[-tilt * DEG, angle * DEG, 0]}>
        <Phone3D screen={screen.material} />
      </group>
      <group ref={shadow}>
        <ContactShadows {...SHADOW} frames={1} />
      </group>
    </>
  );
}

createRoot(document.getElementById('root')!).render(
  <Canvas
    frameloop="never"
    dpr={2}
    camera={CAMERA}
    gl={{ antialias: true, alpha: true, preserveDrawingBuffer: true }}
    onCreated={({ camera }) => camera.lookAt(0, 0, 0)}
  >
    <Photographer />
  </Canvas>,
);
