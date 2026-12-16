// Configuração do Prisma CLI (migrations, generate, studio).
// A conexão vem do DATABASE_URL do arquivo .env (copie de .env.example).
import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations' },
  datasource: { url: process.env['DATABASE_URL'] },
});
