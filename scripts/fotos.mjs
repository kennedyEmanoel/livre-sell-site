/*
 * Gera as imagens que dependem das telas do app (public/telas/*.webp):
 * - public/telas/780/: as mesmas telas, menores, para o 3D no celular;
 * - public/celular/: as fotos do celular 3D, para a versão leve.
 *
 * Rode `npm run fotos` sempre que trocar uma tela ou mudar o celular 3D e abra
 * o endereço mostrado no navegador. O programa termina sozinho.
 */
import { mkdir, readdir } from 'node:fs/promises';
import path from 'node:path';
import react from '@vitejs/plugin-react';
import sharp from 'sharp';
import { createServer } from 'vite';

const root = path.resolve(import.meta.dirname, '..');
const publicDir = path.join(root, 'public');
const screens = path.join(publicDir, 'telas');

await mkdir(path.join(screens, '780'), { recursive: true });
await mkdir(path.join(publicDir, 'celular'), { recursive: true });
for (const file of await readdir(screens)) {
  if (!file.endsWith('.webp')) continue;
  await sharp(path.join(screens, file))
    .resize(780)
    .webp({ quality: 90, effort: 6 })
    .toFile(path.join(screens, '780', file));
}

async function readBody(request) {
  const chunks = [];
  for await (const chunk of request) chunks.push(chunk);
  return Buffer.concat(chunks);
}

/** Recebe as fotos que a página tira. */
const receiver = {
  name: 'recebe-fotos',
  configureServer(server) {
    server.middlewares.use(async (request, response, next) => {
      const url = new URL(request.url, 'http://localhost');
      if (request.method !== 'POST') return next();
      const body = await readBody(request);
      if (url.pathname === '/salvar') {
        const name = path.basename(url.searchParams.get('nome'));
        const width = name === 'sombra.webp' ? 500 : 1000;
        await sharp(body)
          .resize(width)
          .webp({ quality: 88, alphaQuality: 100, effort: 6 })
          .toFile(path.join(publicDir, 'celular', name));
        console.log(`public/celular/${name}`);
      }
      response.end();
      if (url.pathname === '/fim') {
        if (body.length > 0) console.error(body.toString());
        await server.close();
        process.exit(body.length > 0 ? 1 : 0);
      }
    });
  },
};

const server = await createServer({
  configFile: false,
  root: path.join(root, 'scripts', 'fotos'),
  publicDir,
  cacheDir: path.join(root, 'node_modules', '.vite-fotos'),
  plugins: [react(), receiver],
  resolve: { alias: { '@': path.join(root, 'src') } },
  server: { host: '127.0.0.1', port: 5199, fs: { allow: [root] } },
});
await server.listen();
console.log('Abra http://127.0.0.1:5199 no navegador para tirar as fotos.');
