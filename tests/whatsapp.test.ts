import { describe, expect, it } from 'vitest';
import {
  formatWhatsapp,
  isValidWhatsapp,
  normalizeWhatsapp,
} from '@/lib/whatsapp';

describe('normalizeWhatsapp', () => {
  it.each([
    ['(11) 9 8765-4321', '11987654321'],
    ['+55 11 98765-4321', '11987654321'],
    ['5511987654321', '11987654321'],
    ['551133334444', '1133334444'],
    ['011 98765-4321', '11987654321'],
    // 55 também é o DDD de Santa Maria (RS): não pode ser removido.
    ['(55) 9 8765-4321', '55987654321'],
    ['(55) 3333-4444', '5533334444'],
    ['', ''],
  ])('%s vira %s', (input, expected) => {
    expect(normalizeWhatsapp(input)).toBe(expected);
  });
});

describe('isValidWhatsapp', () => {
  it('aceita 10 e 11 dígitos', () => {
    expect(isValidWhatsapp('1133334444')).toBe(true);
    expect(isValidWhatsapp('11987654321')).toBe(true);
  });
  it('recusa menos de 10 e mais de 11', () => {
    expect(isValidWhatsapp('119876543')).toBe(false);
    expect(isValidWhatsapp('119876543210')).toBe(false);
  });
});

describe('formatWhatsapp', () => {
  it.each([
    ['', ''],
    ['1', '(1'],
    ['11', '(11'],
    ['119', '(11) 9'],
    ['1198', '(11) 9 8'],
    ['11987654', '(11) 9 8765-4'],
    ['11987654321', '(11) 9 8765-4321'],
    ['1133334444', '(11) 3333-4444'],
  ])('%s vira %s', (digits, expected) => {
    expect(formatWhatsapp(digits)).toBe(expected);
  });
});
