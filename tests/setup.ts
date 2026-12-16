import 'dotenv/config';
import { vi } from 'vitest';

process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
process.env.IP_HASH_SECRET = 'segredo-de-teste';

// Pacotes do Next que só funcionam dentro do servidor dele.
vi.mock('server-only', () => ({}));
vi.mock('next/cache', () => ({ cacheLife: vi.fn() }));
