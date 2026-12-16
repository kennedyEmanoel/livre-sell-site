import 'server-only';
import { createHmac } from 'node:crypto';
import { prisma } from './prisma';

/**
 * Folgado de propósito: no 4G, muitas pessoas saem para a internet pelo mesmo
 * IP, e um limite baixo bloquearia gente de verdade.
 */
export const MAX_ATTEMPTS = 20;
export const WINDOW_MS = 10 * 60 * 1000;
const KEEP_MS = 24 * 60 * 60 * 1000;

export function getClientIp(headers: Headers): string {
  // Na Vercel, estes cabeçalhos são preenchidos pela própria plataforma.
  const forwarded = headers.get('x-forwarded-for')?.split(',')[0]?.trim();
  return forwarded || headers.get('x-real-ip')?.trim() || 'unknown';
}

function hashIp(ip: string): string {
  const secret = process.env.IP_HASH_SECRET;
  if (!secret) throw new Error('Defina IP_HASH_SECRET no .env');
  return createHmac('sha256', secret).update(ip).digest('hex');
}

/** Registra uma tentativa e diz se ela está dentro do limite. */
export async function registerAttempt(
  ip: string,
  now = new Date(),
): Promise<boolean> {
  const ipHash = hashIp(ip);
  const windowStart = new Date(
    Math.floor(now.getTime() / WINDOW_MS) * WINDOW_MS,
  );

  // Uma única instrução SQL: não perde contagem em tentativas simultâneas.
  const [row] = await prisma.$queryRaw<{ attempts: number }[]>`
    INSERT INTO rate_limits (ip_hash, window_start, attempts)
    VALUES (${ipHash}, ${windowStart}, 1)
    ON CONFLICT (ip_hash, window_start)
    DO UPDATE SET attempts = rate_limits.attempts + 1
    RETURNING attempts`;

  if (row.attempts === 1) {
    await prisma.rateLimit.deleteMany({
      where: { windowStart: { lt: new Date(now.getTime() - KEEP_MS) } },
    });
  }
  return row.attempts <= MAX_ATTEMPTS;
}
