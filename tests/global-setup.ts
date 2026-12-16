import 'dotenv/config';
import { execSync } from 'node:child_process';

/** Cria e atualiza o banco de testes, sem tocar no banco de desenvolvimento. */
export default function setup() {
  const url = process.env.TEST_DATABASE_URL;
  if (!url) throw new Error('Defina TEST_DATABASE_URL no .env');

  const { hostname, pathname } = new URL(url);
  const isLocal = hostname === 'localhost' || hostname === '127.0.0.1';
  if (!isLocal || !pathname.endsWith('_test')) {
    throw new Error(
      'TEST_DATABASE_URL precisa ser um banco local com nome terminado em _test: os testes apagam tudo nele.',
    );
  }
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: url },
    stdio: 'pipe',
  });
}
