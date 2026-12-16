import { getClientIp, registerAttempt } from '@/lib/rate-limit';
import { joinWaitlist } from '@/lib/waitlist';
import type { WaitlistError, WaitlistSuccess } from '@/lib/waitlist-api';
import { MESSAGES } from '@/lib/waitlist-messages';
import { waitlistSchema } from '@/lib/waitlist-schema';

const success = (body: WaitlistSuccess, status: number) =>
  Response.json(body, { status });
const failure = (body: WaitlistError, status: number) =>
  Response.json(body, { status });

export async function POST(request: Request) {
  try {
    if (!(await registerAttempt(getClientIp(request.headers)))) {
      return failure(
        { code: 'RATE_LIMITED', message: MESSAGES.rateLimited },
        429,
      );
    }

    const body: unknown = await request.json().catch(() => null);

    // Campo escondido: só robôs preenchem. Responde como sucesso e não grava.
    if (body && typeof body === 'object' && 'website' in body && body.website) {
      return success({ status: 'created', hasSpot: true }, 201);
    }

    const parsed = waitlistSchema.safeParse(body);
    if (!parsed.success) {
      const fields: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        fields[String(issue.path[0] ?? 'form')] ??= issue.message;
      }
      return failure(
        { code: 'INVALID_DATA', message: MESSAGES.invalidData, fields },
        400,
      );
    }

    const result = await joinWaitlist(parsed.data);
    return result.status === 'created'
      ? success(result, 201)
      : success({ ...result, message: MESSAGES.alreadyRegistered }, 200);
  } catch (error) {
    console.error('Falha no cadastro da lista de espera', error);
    return failure(
      { code: 'INTERNAL_ERROR', message: MESSAGES.serverError },
      500,
    );
  }
}
