# Desenvolvimento do site

Como rodar, alterar e publicar o site do Livre Sell. Para conhecer o produto, veja o [README](../README.md).

## Rodar no computador

Você precisa do Node 20.9 ou mais novo.

```bash
npm install
npm run dev          # abre em http://localhost:3000
```

## Trocar textos e imagens

| O quê                                                                | Onde                                  |
| -------------------------------------------------------------------- | ------------------------------------- |
| E-mail, domínio e dados citados na política do aplicativo            | `src/config/site.ts`                  |
| Textos, ordem, telas e poses da história do celular (página inicial) | `src/components/phone-story/steps.ts` |
| Política de privacidade do aplicativo, aberta pelo Perfil do app     | `src/app/privacidade/app/page.tsx`    |
| Cores, do tema claro e do escuro                                     | `src/app/globals.css`                 |

Para as imagens, coloque o arquivo na pasta `public/`:

| Arquivo               | Tamanho     | Depois                                                                                                   |
| --------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `public/telas/*.webp` | 1170 × 2532 | substitua o arquivo com o mesmo nome; deixe 50 px livres no topo (em 390 × 844) para a "ilha" do celular |
| `public/logo/*.svg`   | -           | a do topo é `livre-sell-nome-fundo-claro.svg` e, no tema escuro, `livre-sell-nome-tema-escuro.svg`       |
| `public/og.png`       | 1200 × 630  | basta substituir o arquivo                                                                               |

Depois de trocar uma tela ou mudar o celular 3D, rode `npm run fotos` e abra no navegador o endereço que aparecer. Isso refaz as telas menores (`public/telas/780/`) e as fotos da versão leve (`public/celular/`).

## Como funciona

- **Celular 3D da página inicial:** fica em `src/components/phone-story/`. O modelo é feito no código e só é baixado depois que a página carrega; até lá, e em navegadores sem WebGL, aparecem fotos do próprio celular 3D. Só a tela da etapa e as vizinhas ficam na memória. Com "reduzir movimento" ligado, o celular continua em 3D, mas não gira.
- **Versão leve:** o site mede o ritmo dos quadros antes e depois de o 3D começar. Se o 3D deixar a página abaixo de 35 quadros por segundo e bem pior do que antes, ele é desligado e entram fotos do celular, que flutua sem girar. O modo de pouca energia, sozinho, não conta. Nada fica guardado: a cada visita, mede de novo. Os limites ficam em `src/components/phone-story/fluidity.ts`.
- **Tema claro e escuro:** o menu do topo da página inicial oferece Escuro, Claro e Sistema (acompanha o aparelho, e é o padrão). A escolha fica guardada no navegador e vale para o site todo. O código fica em `src/lib/theme.ts`.

## Verificações

```bash
npm test
npm run lint
npm run typecheck
npm run build
```

## Publicar na Vercel

A Vercel publica a `main` sozinha a cada envio. O site não precisa de banco nem de variáveis de ambiente.

Antes de divulgar, confira se nenhum texto entre colchetes sobrou em `src/config/site.ts`.
