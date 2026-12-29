import Image from 'next/image';
import styles from './phone-story.module.css';
import { steps } from './steps';

/**
 * Celular em 2D: a imagem parada enquanto o 3D carrega e, se o navegador não
 * conseguir abrir o 3D, a versão definitiva, que troca de tela com esmaecer.
 */
export function PhoneFallback({
  active,
  tilted,
}: {
  active: number;
  /** Inclinado como o 3D, para a passagem de um para o outro ser discreta. */
  tilted: boolean;
}) {
  return (
    <div
      className={styles.flatPhone}
      style={
        tilted
          ? {
              transform: `rotateX(${steps[active].pose.tilt}deg) rotateY(${steps[active].pose.angle}deg)`,
            }
          : undefined
      }
    >
      <div className={styles.flatScreen}>
        {steps.map((step, index) =>
          // Só a tela atual e as vizinhas, para não baixar tudo de uma vez.
          Math.abs(index - active) <= (active === 0 ? 0 : 1) ? (
            <Image
              key={step.id}
              src={step.screen}
              alt=""
              width={390}
              height={844}
              sizes="(max-width: 820px) 200px, 360px"
              {...(index === 0
                ? { preload: true }
                : { loading: 'eager', fetchPriority: 'low' })}
              data-on={index === active}
            />
          ) : null,
        )}
        <span className={styles.flatIsland} />
      </div>
    </div>
  );
}
