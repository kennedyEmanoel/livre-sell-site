import { afterAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { POST } from '@/app/api/waitlist/route';
import { prisma } from '@/lib/prisma';
import { MAX_ATTEMPTS, registerAttempt, WINDOW_MS } from '@/lib/rate-limit';
import { countSpots, getSpots } from '@/lib/spots';

const valid = {
  name: 'Maria Souza',
  whatsapp: '(11) 9 8765-4321',
  sells: 'CLOTHING',
  currentMethod: 'NOTEBOOK',
  consent: true,
};

function post(body: unknown, ip = '10.0.0.1') {
  return POST(
    new Request('http://localhost/api/waitlist', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-forwarded-for': ip },
      body: typeof body === 'string' ? body : JSON.stringify(body),
    }),
  );
}

/** Cria cadastros antigos direto no banco, do mais velho para o mais novo. */
async function seedLeads(count: number) {
  const start = Date.now() - 1_000_000;
  await prisma.waitlistLead.createMany({
    data: Array.from({ length: count }, (_, i) => ({
      name: `Pessoa ${i}`,
      whatsapp: `21${String(900_000_000 + i)}`,
      sells: 'SWEETS' as const,
      currentMethod: 'NONE' as const,
      consentAt: new Date(start + i),
      createdAt: new Date(start + i),
    })),
  });
}

beforeEach(async () => {
  await prisma.waitlistLead.deleteMany();
  await prisma.rateLimit.deleteMany();
});
afterAll(() => prisma.$disconnect());

describe('POST /api/waitlist', () => {
  it('cadastra com o WhatsApp só em dígitos e a data do aceite', async () => {
    const before = Date.now();
    const response = await post({ ...valid, source: 'instagram' });

    expect(response.status).toBe(201);
    expect(await response.json()).toEqual({ status: 'created', hasSpot: true });

    const [lead] = await prisma.waitlistLead.findMany();
    expect(lead).toMatchObject({
      name: 'Maria Souza',
      whatsapp: '11987654321',
      sells: 'CLOTHING',
      currentMethod: 'NOTEBOOK',
      source: 'instagram',
    });
    expect(lead.consentAt.getTime()).toBeGreaterThanOrEqual(before);
  });

  it('não duplica o WhatsApp, mesmo escrito de outro jeito', async () => {
    await post(valid);
    const response = await post({
      ...valid,
      name: 'Outra',
      whatsapp: '+55 11 98765-4321',
    });

    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({
      status: 'already_registered',
      hasSpot: true,
      message: 'Você já está na lista',
    });
    const leads = await prisma.waitlistLead.findMany();
    expect(leads).toHaveLength(1);
    expect(leads[0].name).toBe('Maria Souza');
  });

  it('não duplica em envios simultâneos', async () => {
    const responses = await Promise.all([
      post(valid),
      post(valid),
      post(valid),
    ]);
    expect(responses.map((r) => r.status).sort()).toEqual([200, 200, 201]);
    expect(await prisma.waitlistLead.count()).toBe(1);
  });

  it.each([
    ['nome vazio', { name: '   ' }, 'name'],
    ['nome longo demais', { name: 'a'.repeat(81) }, 'name'],
    ['WhatsApp sem DDD', { whatsapp: '98765-4321' }, 'whatsapp'],
    ['WhatsApp longo demais', { whatsapp: '119876543219999' }, 'whatsapp'],
    ['opção inexistente', { sells: 'CARS' }, 'sells'],
    ['sem método atual', { currentMethod: undefined }, 'currentMethod'],
    ['sem consentimento', { consent: false }, 'consent'],
    ['consentimento que não é true', { consent: 'true' }, 'consent'],
  ])('recusa %s', async (_, change, field) => {
    const response = await post({ ...valid, ...change });
    const body = await response.json();
    expect(response.status).toBe(400);
    expect(body.code).toBe('INVALID_DATA');
    expect(Object.keys(body.fields)).toEqual([field]);
    expect(await prisma.waitlistLead.count()).toBe(0);
  });

  it('recusa um corpo que não é JSON', async () => {
    expect((await post('não é json')).status).toBe(400);
  });

  it('aceita o cadastro mesmo com utm_source estranho', async () => {
    expect((await post({ ...valid, source: 123 })).status).toBe(201);
    expect((await prisma.waitlistLead.findFirstOrThrow()).source).toBeNull();
  });

  it('finge sucesso para robôs e não grava', async () => {
    const response = await post({ ...valid, website: 'http://spam.example' });
    expect(response.status).toBe(201);
    expect(await prisma.waitlistLead.count()).toBe(0);
  });

  it('bloqueia o IP que passa do limite, sem afetar os outros', async () => {
    for (let i = 0; i < MAX_ATTEMPTS; i++) await post({}, '10.0.0.9');

    const blocked = await post(valid, '10.0.0.9');
    expect(blocked.status).toBe(429);
    expect((await blocked.json()).code).toBe('RATE_LIMITED');
    expect((await post(valid, '10.0.0.10')).status).toBe(201);
  });

  it('não grava o IP', async () => {
    await post(valid, '10.0.0.77');
    const [row] = await prisma.rateLimit.findMany();
    expect(row.ipHash).toMatch(/^[0-9a-f]{64}$/);
  });
});

describe('limite por IP', () => {
  it('libera de novo na janela seguinte e apaga registros antigos', async () => {
    const now = new Date();
    for (let i = 0; i < MAX_ATTEMPTS; i++) await registerAttempt('ip', now);
    expect(await registerAttempt('ip', now)).toBe(false);
    expect(
      await registerAttempt('ip', new Date(now.getTime() + WINDOW_MS)),
    ).toBe(true);

    await registerAttempt('ip', new Date(now.getTime() + 2 * 86_400_000));
    expect(await prisma.rateLimit.count()).toBe(1);
  });
});

describe('vagas', () => {
  it('dá a última vaga à 100ª pessoa e põe a 101ª na lista geral', async () => {
    await seedLeads(99);
    const last = await post(valid);
    expect((await last.json()).hasSpot).toBe(true);

    const next = await post({ ...valid, whatsapp: '11911112222' });
    expect(next.status).toBe(201);
    expect((await next.json()).hasSpot).toBe(false);

    // Quem já estava na lista recebe a mesma resposta ao tentar de novo.
    expect((await (await post(valid)).json()).hasSpot).toBe(true);
    const again = await post({ ...valid, whatsapp: '11911112222' });
    expect((await again.json()).hasSpot).toBe(false);
  });

  it('não entrega a última vaga a duas pessoas ao mesmo tempo', async () => {
    await seedLeads(99);
    const responses = await Promise.all(
      ['11911110001', '11911110002', '11911110003'].map((whatsapp) =>
        post({ ...valid, whatsapp }),
      ),
    );
    const bodies = await Promise.all(responses.map((r) => r.json()));
    expect(bodies.filter((b) => b.hasSpot)).toHaveLength(1);
  });

  it('conta os cadastros reais e nunca passa de 100', async () => {
    expect(await countSpots()).toEqual({ taken: 0, total: 100, isFull: false });
    await seedLeads(3);
    expect((await countSpots()).taken).toBe(3);
    await prisma.waitlistLead.deleteMany();
    await seedLeads(104);
    expect(await countSpots()).toEqual({
      taken: 100,
      total: 100,
      isFull: true,
    });
  });

  it('devolve null, e não um número, quando o banco falha', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const count = vi
      .spyOn(prisma.waitlistLead, 'count')
      .mockRejectedValue(new Error('sem banco'));
    expect(await getSpots()).toBeNull();
    count.mockRestore();
  });
});
