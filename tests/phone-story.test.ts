import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  canShowScreen,
  LAST,
  poseAt,
  restPoses,
  stepAt,
} from '@/components/phone-story/pose';
import {
  photoOf,
  SHADOW_PHOTO,
  smallScreenOf,
  steps,
} from '@/components/phone-story/steps';

describe('história do celular', () => {
  it('tem todas as imagens (se faltar, rode `npm run fotos`)', () => {
    const files = steps.flatMap((step) => [
      step.screen,
      smallScreenOf(step),
      photoOf(step),
    ]);
    for (const file of [...files, SHADOW_PHOTO]) {
      expect(existsSync(path.join('public', file)), file).toBe(true);
    }
  });

  it('para exatamente na pose de cada etapa', () => {
    restPoses.forEach((pose, index) => {
      expect(poseAt(index, index === LAST)).toEqual(pose);
    });
  });

  it('dá uma volta completa ao entrar na venda e outra no final', () => {
    expect(restPoses.map((pose) => pose.angle)).toEqual([
      -20, 20, -20, 380, 340, 380, 720,
    ]);
  });

  it('não pula: um passo pequeno na rolagem muda pouco a pose', () => {
    const size = 0.005;
    for (let at = 0; at + size <= LAST; at += size) {
      const from = poseAt(at, false);
      const to = poseAt(at + size, false);
      expect(Math.abs(to.angle - from.angle)).toBeLessThan(6);
      expect(Math.abs(to.x - from.x)).toBeLessThan(0.05);
    }
  });

  it('muda de etapa no meio da passagem, e um pouco depois no final', () => {
    expect(stepAt(0)).toBe(0);
    expect(stepAt(1.49)).toBe(1);
    expect(stepAt(1.5)).toBe(2);
    expect(stepAt(LAST - 0.4)).toBe(LAST - 1);
    expect(stepAt(LAST - 0.3)).toBe(LAST);
    expect(stepAt(LAST)).toBe(LAST);
  });

  it('só gira para a etapa final depois do toque em "Salvar venda"', () => {
    expect(poseAt(LAST, false).angle).toBe(380);
    expect(poseAt(LAST, true).angle).toBe(720);
  });

  it('troca a tela da venda só quando a frente reaparece', () => {
    expect(canShowScreen(2, 3, -20)).toBe(false);
    expect(canShowScreen(2, 3, 180)).toBe(false);
    expect(canShowScreen(2, 3, 300)).toBe(true);
    expect(canShowScreen(3, 2, 300)).toBe(false);
    expect(canShowScreen(3, 2, 60)).toBe(true);
  });

  it('troca a tela final só com o celular de costas', () => {
    expect(canShowScreen(5, 6, 380)).toBe(false);
    expect(canShowScreen(5, 6, 540)).toBe(true);
    expect(canShowScreen(6, 5, 720)).toBe(false);
  });
});
