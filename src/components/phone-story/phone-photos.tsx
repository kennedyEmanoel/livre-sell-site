import Image from 'next/image';
import { useState } from 'react';
import styles from './phone-story.module.css';
import { photoOf, SHADOW_PHOTO, steps } from './steps';

const isNear = (index: number, active: number) => Math.abs(index - active) <= 1;

/** Baixa as fotos da etapa e das vizinhas antes de tirar o 3D da tela. */
export async function preloadPhotos(active: number) {
  const photos = steps.filter((_, index) => isNear(index, active)).map(photoOf);
  await Promise.all(
    [...photos, SHADOW_PHOTO].map((src) => {
      const image = new window.Image();
      image.src = src;
      return image.decode();
    }),
  );
}

/**
 * Fotos do próprio celular 3D, geradas por `npm run fotos`. Aparecem enquanto
 * o 3D carrega e, onde ele não abre ou trava, ficam no lugar dele: o celular
 * flutua de leve, a sombra fica parada e só a tela muda.
 */
export function PhonePhotos({
  active,
  lite,
}: {
  active: number;
  /** As fotos vão ficar: baixa também as das etapas vizinhas. */
  lite: boolean;
}) {
  const [loaded, setLoaded] = useState<ReadonlySet<number>>(new Set());
  const [shown, setShown] = useState(active);
  // Numa rolagem rápida, a foto anterior fica até a nova chegar.
  if (shown !== active && loaded.has(active)) setShown(active);

  return (
    <>
      <Image src={SHADOW_PHOTO} alt="" fill unoptimized loading="eager" />
      <div className={styles.floating}>
        {steps.map((step, index) =>
          index === active ||
          index === shown ||
          (lite && isNear(index, active)) ? (
            <Image
              key={step.id}
              src={photoOf(step)}
              alt=""
              fill
              unoptimized
              {...(index === 0 ? { preload: true } : { loading: 'eager' })}
              data-on={index === shown}
              onLoad={() => setLoaded((done) => new Set(done).add(index))}
            />
          ) : null,
        )}
      </div>
    </>
  );
}
