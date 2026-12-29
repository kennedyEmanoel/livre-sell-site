import type { CSSProperties } from 'react';
import styles from './phone-story.module.css';

const COLORS = ['#ffc800', '#1b7a3a', 'var(--color-ink)', '#ffffff'];
const COUNT = 28;

/** Posições fixas (sem sorteio), para o servidor e o navegador desenharem igual. */
const PIECES = Array.from({ length: COUNT }, (_, index) => {
  const angle = (index / COUNT) * Math.PI * 2;
  const distance = 0.52 + ((index * 7) % 10) * 0.032;
  return {
    '--dx': (Math.cos(angle) * distance).toFixed(3),
    '--dy': (Math.sin(angle) * distance * 0.95).toFixed(3),
    '--spin': `${((index * 137) % 540) - 270}deg`,
    '--flip': `${360 + ((index * 83) % 540)}deg`,
    background: COLORS[index % COLORS.length],
  } as CSSProperties;
});

/** Círculo atrás do celular e os confetes que saem de trás dele. */
export function Celebration({
  celebrating,
  confetti,
}: {
  celebrating: boolean;
  confetti: boolean;
}) {
  return (
    <>
      <div className={styles.disc} data-done={celebrating} />
      {celebrating && confetti && (
        <div className={styles.confetti}>
          {PIECES.map((style, index) => (
            <span key={index} style={style} />
          ))}
        </div>
      )}
    </>
  );
}
