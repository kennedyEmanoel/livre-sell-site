import { describe, expect, it } from 'vitest';
import {
  isSlow,
  normalInterval,
  typicalInterval,
} from '@/components/phone-story/fluidity';

const fps = (value: number) => 1000 / value;

describe('medição de fluidez', () => {
  it('mantém o 3D num aparelho bom', () => {
    expect(isSlow(fps(60), fps(58))).toBe(false);
    expect(isSlow(fps(120), fps(60))).toBe(false);
  });

  it('troca para as fotos quando o 3D deixa a página lenta', () => {
    expect(isSlow(fps(60), fps(25))).toBe(true);
  });

  it('não confunde o modo de pouca energia com lentidão', () => {
    expect(isSlow(fps(30), fps(30))).toBe(false);
    expect(isSlow(fps(30), fps(12))).toBe(true);
  });

  it('ignora travadinhas isoladas e a aba em segundo plano', () => {
    const smooth = Array.from({ length: 60 }, () => 16);
    expect(typicalInterval([...smooth, 200, 300, 5000])).toBe(16);
  });

  it('acha o ritmo normal mesmo com a página ainda carregando', () => {
    expect(normalInterval([310, 150, 90, 17, 16, 16, 40, 100])).toBe(17);
    expect(normalInterval([33, 33, 34, 120])).toBe(33);
    expect(normalInterval([200, 300])).toBeCloseTo(1000 / 30);
  });

  it('não acusa lentidão quando não há medida', () => {
    expect(isSlow(normalInterval([]), typicalInterval([]))).toBe(false);
  });
});
