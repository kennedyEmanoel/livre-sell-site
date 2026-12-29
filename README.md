# Livre Sell: lista de espera

Página de lista de espera do Livre Sell, com formulário passo a passo. Cadastra as 100 primeiras pessoas que vão testar o app; depois disso, os cadastros entram na lista de espera geral.

Feito com Next.js, Tailwind CSS, Prisma e PostgreSQL.

## Rodar no computador

Você precisa do Node 20.9 ou mais novo e do Docker aberto.

```bash
npm install
cp .env.example .env
npm run db:up        # sobe o Postgres na porta 5433
npm run db:migrate   # cria as tabelas
npm run dev          # abre em http://localhost:3000
```

O banco do site é separado do banco da API, que usa a porta 5432.

## Trocar textos e imagens

| O quê                                                                                   | Onde                                  |
| --------------------------------------------------------------------------------------- | ------------------------------------- |
| Data do teste, preço, plataformas, e-mail, domínio, sua história, mensagem de indicação | `src/config/site.ts`                  |
| Textos, ordem, telas e poses da história do celular (página inicial)                    | `src/components/phone-story/steps.ts` |
| Texto do botão do topo, que muda quando as 100 vagas acabam                             | `src/config/landing-copy.ts`          |
| Política de privacidade                                                                 | `src/app/privacidade/page.tsx`        |
| Política de privacidade do aplicativo, aberta pelo Perfil do app                        | `src/app/privacidade/app/page.tsx`    |
| Cores, do tema claro e do escuro                                                        | `src/app/globals.css`                 |

Para as imagens, coloque o arquivo na pasta `public/`:

| Arquivo               | Tamanho     | Depois                                                                                                   |
| --------------------- | ----------- | -------------------------------------------------------------------------------------------------------- |
| `public/telas/*.webp` | 1170 × 2532 | substitua o arquivo com o mesmo nome; deixe 50 px livres no topo (em 390 × 844) para a "ilha" do celular |
| `public/logo/*.svg`   | -           | a do topo é `livre-sell-nome-fundo-claro.svg` e, no tema escuro, `livre-sell-nome-tema-escuro.svg`       |
| `public/og.png`       | 1200 × 630  | basta substituir o arquivo                                                                               |

## Ver os cadastros

```bash
npx prisma studio
```

Abra a tabela `WaitlistLead`. As 100 primeiras por `createdAt` têm a vaga no teste. Para atender a um pedido de exclusão, apague a linha da pessoa por ali.

Como a vaga depende da ordem de cadastro, apagar uma das 100 primeiras libera a vaga para a próxima da fila. O site não avisa essa pessoa: quem fala com ela é você.

## Como funciona

- **Celular 3D da página inicial:** fica em `src/components/phone-story/`. O modelo é feito no código e só é baixado depois que a página carrega; até lá, e em navegadores sem WebGL, aparece um celular em 2D. A qualidade é a mesma em todos os aparelhos. Com "reduzir movimento" ligado, o celular continua em 3D, mas não gira.
- **Tema claro e escuro:** o menu do topo da página inicial oferece Escuro, Claro e Sistema (acompanha o aparelho, e é o padrão). A escolha fica guardada no navegador e vale para o site todo. O código fica em `src/lib/theme.ts`.
- **Contador de vagas:** conta os cadastros no banco e é refeito a cada 5 minutos. Se o banco falhar, o contador some em vez de mostrar um número errado.
- **Origem:** links com `?utm_source=instagram`, por exemplo, gravam `instagram` na coluna `source`.
- **Proteção contra robôs:** um campo escondido e o limite de 20 tentativas a cada 10 minutos por IP. O IP não é gravado, só um código derivado dele.

## Verificações

```bash
npm test             # usa o banco livresell_site_test, apagado a cada teste
npm run lint
npm run typecheck
npm run build
```

## Publicar na Vercel

1. Crie um banco PostgreSQL de produção.
2. Na Vercel, configure `DATABASE_URL` e `IP_HASH_SECRET` (gere com `openssl rand -hex 32`). Sem `IP_HASH_SECRET`, os cadastros falham. Use a conexão com pool, se o serviço do banco oferecer uma.
3. Crie as tabelas no banco de produção **antes** do primeiro deploy, com `npm run db:migrate` e a `DATABASE_URL` de produção. O build não faz isso.
4. Confira se nenhum texto entre colchetes sobrou em `src/config/site.ts` e tire o aviso de rascunho da política de privacidade.
