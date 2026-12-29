import { steps, type Side } from './steps';

export const SIDE_SIGN: Record<Side, number> = {
  left: -1,
  right: 1,
  center: 0,
};

export type Pose = {
  /** -1 = esquerda, 0 = centro, 1 = direita. */
  x: number;
  /** Graus acumulados: cada volta completa soma 360. */
  angle: number;
  tilt: number;
  scale: number;
};

/** A pose parada de cada etapa, já com as voltas completas somadas. */
export const restPoses: Pose[] = [];
let turns = 0;
for (const step of steps) {
  if (step.fullTurn) turns += 1;
  restPoses.push({
    x: SIDE_SIGN[step.side],
    angle: step.pose.angle + turns * 360,
    tilt: step.pose.tilt,
    scale: step.pose.scale,
  });
}

export const LAST = steps.length - 1;

/** O celular descansa em cada etapa: só anda entre 15% e 85% da passagem. */
const REST = 0.15;
/** A etapa final só começa quando o texto dela já está quase no lugar. */
const FINALE_START = 0.65;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

function smooth(t: number): number {
  const x = clamp((t - REST) / (1 - 2 * REST), 0, 1);
  return x * x * (3 - 2 * x);
}

/** Etapa em destaque para um ponto da rolagem (0 = primeira, LAST = última). */
export function stepAt(progress: number): number {
  const from = Math.min(Math.floor(progress), LAST - 1);
  const threshold = steps[from + 1].finale ? FINALE_START : 0.5;
  return progress - from >= threshold ? from + 1 : from;
}

/**
 * Pose-alvo para um ponto da rolagem. A volta e o aumento da etapa final não
 * seguem a rolagem: começam quando `celebrating` liga.
 */
export function poseAt(progress: number, celebrating: boolean): Pose {
  const index = Math.min(Math.floor(progress), LAST - 1);
  const from = restPoses[index];
  const to = restPoses[index + 1];
  const t = smooth(progress - index);
  const final = steps[index + 1].finale;
  const turn = final ? Number(celebrating) : t;
  return {
    x: lerp(from.x, to.x, t),
    tilt: lerp(from.tilt, to.tilt, t),
    angle: lerp(from.angle, to.angle, turn),
    scale: lerp(from.scale, to.scale, turn),
  };
}

/**
 * Se a tela da etapa `target` já pode aparecer. Nas etapas comuns, a frente
 * precisa estar voltada para quem vê, para a transição não acontecer com o
 * celular de costas. Na troca `turn` é o contrário: só com ele de costas.
 */
export function canShowScreen(
  shown: number,
  target: number,
  angle: number,
): boolean {
  if (steps[Math.max(shown, target)].transition === 'turn') {
    return Math.cos((angle * Math.PI) / 180) < -0.2;
  }
  return Math.abs(angle - restPoses[target].angle) < 95;
}
