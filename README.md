<p align="center">
  <a href="https://www.livresell.com">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="public/logo/livre-sell-nome-tema-escuro.svg">
      <img src="public/logo/livre-sell-nome-fundo-claro.svg" alt="Livre Sell" width="280">
    </picture>
  </a>
</p>

<p align="center">
  <strong>Venda no fiado sem caderninho.</strong><br>
  O app de celular para autônomos que vendem roupas, moda íntima, doces e outros produtos.
</p>

<p align="center">
  <a href="https://www.livresell.com"><strong>Conhecer o app</strong></a> ·
  <a href="https://www.livresell.com/vaga"><strong>Entrar na lista para testar</strong></a>
</p>

<p align="center">
  <img src="public/telas/01-Main.webp" alt="Tela inicial, com saldo do caixa, vendas, lucro e quem cobrar hoje" width="200">
  <img src="public/telas/03-Clientes.webp" alt="Tela de clientes, com o valor que cada pessoa deve" width="200">
  <img src="public/telas/05-VendaAvista.webp" alt="Tela de pagamento da venda, à vista ou no fiado" width="200">
  <img src="public/telas/02-Estoque.webp" alt="Tela de estoque" width="200">
</p>

## Por que existe

Quem vende por conta própria costuma anotar o fiado no caderno, cobrar de memória e misturar o dinheiro da venda com o de casa. No fim do mês, é difícil saber quem ainda deve e se sobrou lucro.

O Livre Sell reúne isso no celular: a venda é registrada em até 3 passos, e o app cuida das parcelas, do estoque e das contas.

## O que o app faz

- **Vendas:** à vista ou no fiado, com entrada e até 12 parcelas.
- **Fiado:** mostra quanto cada cliente deve, o que venceu e quem cobrar hoje.
- **Cobrança:** abre o WhatsApp com a mensagem pronta e o Pix copia e cola.
- **Estoque:** produtos com variações, como tamanho e cor, e aviso quando algo está acabando.
- **Caixa e lucro:** separa o dinheiro que entrou do que a pessoa de fato ganhou.
- **Consignado:** controla as maletas de cada fornecedora, da entrega das peças ao acerto, com a comissão calculada.
- **Sem internet:** as vendas são registradas offline e sincronizadas quando a conexão volta.

## Em que fase está

O app está em preparação para o primeiro teste e ainda não foi lançado nas lojas. As 100 primeiras pessoas da [lista](https://www.livresell.com/vaga) terão vaga no teste; as demais serão avisadas quando ele abrir para mais gente.

## Como foi construído

O Livre Sell tem três partes, cada uma em seu repositório. Este é o do site.

| Parte | O que faz | Tecnologias |
| --- | --- | --- |
| **App** | Registra tudo no celular, mesmo offline | React Native, Expo, TypeScript, SQLite, Drizzle |
| **API** | Valida as regras, guarda os dados e sincroniza | NestJS, TypeScript, Prisma, PostgreSQL, Docker |
| **Site** | Apresenta o app e recebe a lista de espera | Next.js, React Three Fiber, Tailwind CSS, Prisma, PostgreSQL |

Algumas decisões do projeto:

- **O celular funciona sozinho.** Cada operação é gravada no SQLite e entra em uma fila de envio. Se a mesma operação chegar duas vezes à API, ela não é duplicada.
- **As contas são iguais nos dois lados.** O app calcula parcelas, descontos, caixa e lucro offline, e a API usa as mesmas fórmulas, com os mesmos casos de teste.
- **O dinheiro é guardado em centavos inteiros.** Isso evita erros de arredondamento: R$ 100,00 em 3 vezes vira 33,34 + 33,33 + 33,33.
- **O histórico não é reescrito.** Pagamentos e movimentações errados são corrigidos por estorno.

Para rodar ou alterar o site, veja o [guia de desenvolvimento](docs/desenvolvimento.md).
