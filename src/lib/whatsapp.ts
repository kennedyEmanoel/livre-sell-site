/**
 * Deixa só os dígitos do número, com DDD. Remove o +55 (que o preenchimento
 * automático do celular costuma incluir) e o zero antes do DDD.
 */
export function normalizeWhatsapp(input: string): string {
  let digits = input.replace(/\D/g, '').replace(/^0+/, '');
  const hasCountryCode =
    input.trim().startsWith('+55') ||
    (digits.startsWith('55') && (digits.length === 12 || digits.length === 13));
  if (hasCountryCode) digits = digits.slice(2);
  return digits;
}

export function isValidWhatsapp(digits: string): boolean {
  return /^\d{10,11}$/.test(digits);
}

/**
 * Máscara (00) 0 0000-0000, ou (00) 0000-0000 para números de 10 dígitos que
 * não começam com 9. Funciona com o número ainda incompleto.
 */
export function formatWhatsapp(digits: string): string {
  if (digits.length === 0) return '';
  const ddd = digits.slice(0, 2);
  const rest = digits.slice(2);
  if (rest.length === 0) return `(${ddd}`;

  const isMobile = rest.startsWith('9') || digits.length > 10;
  const prefix = isMobile ? `${rest.slice(0, 1)} ` : '';
  const number = isMobile ? rest.slice(1) : rest;
  const dashed =
    number.length > 4 ? `${number.slice(0, 4)}-${number.slice(4)}` : number;
  return `(${ddd}) ${prefix}${dashed}`.trimEnd();
}
