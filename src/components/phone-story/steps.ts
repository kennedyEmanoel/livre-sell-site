/** De que lado da tela o celular fica. O texto vai sempre para o lado oposto. */
export type Side = 'left' | 'right' | 'center';

/**
 * Como a tela da etapa entra no celular:
 * - fade: esmaece
 * - slideUp: sobe de baixo
 * - push: desliza da direita
 * - turn: troca enquanto o celular está de costas (só com `fullTurn`)
 */
export type ScreenTransition = 'fade' | 'slideUp' | 'push' | 'turn';

export type Step = {
  id: string;
  screen: string;
  tag: string;
  title: string;
  text: string;
  side: Side;
  transition: ScreenTransition;
  /** Ângulos em graus. `tilt` inclina o celular para trás. */
  pose: { angle: number; tilt: number; scale: number };
  /** Dá uma volta completa ao chegar nesta etapa. */
  fullTurn?: boolean;
  /** Botão tocado antes de ir para a etapa final, em pixels da tela de 390 × 844. */
  tap?: { x: number; y: number; width: number; height: number };
  /** Etapa final: círculo verde, confetes e volta completa. */
  finale?: boolean;
};

const RIGHT = { angle: -20, tilt: 6, scale: 1 };
const LEFT = { angle: 20, tilt: 6, scale: 1 };

/** As etapas, na ordem da página. Textos, ordem e poses podem mudar só aqui. */
export const steps: Step[] = [
  {
    id: 'inicio',
    screen: '/telas/01-Main.webp',
    tag: 'Início',
    title: 'Suas vendas e o seu fiado na palma da mão.',
    text: 'Role a página e veja o app em ação, do início até uma venda feita.',
    side: 'right',
    transition: 'fade',
    pose: RIGHT,
  },
  {
    id: 'estoque',
    screen: '/telas/02-Estoque.webp',
    tag: 'Estoque',
    title: 'Seu estoque sempre à mão',
    text: 'Produtos, variações e quantidades. O app avisa quando algo está acabando.',
    side: 'left',
    transition: 'fade',
    pose: LEFT,
  },
  {
    id: 'clientes',
    screen: '/telas/03-Clientes.webp',
    tag: 'Clientes',
    title: 'Saiba quem te deve',
    text: 'Veja quanto cada cliente deve, o que já venceu e quem cobrar hoje.',
    side: 'right',
    transition: 'fade',
    pose: RIGHT,
  },
  {
    id: 'venda-produtos',
    screen: '/telas/04-Venda1.webp',
    tag: 'Venda · passo 1',
    title: 'Venda em 3 passos',
    text: 'Busque pelo nome ou código e escolha as peças e as quantidades.',
    side: 'left',
    transition: 'slideUp',
    pose: { ...LEFT, scale: 1.05 },
    fullTurn: true,
  },
  {
    id: 'venda-pagamento',
    screen: '/telas/05-VendaAvista.webp',
    tag: 'Venda · passo 2',
    title: 'À vista, no Pix',
    text: 'Escolha a cliente e a forma de pagamento. Também dá para vender no fiado, com parcelas.',
    side: 'right',
    transition: 'push',
    pose: { ...RIGHT, scale: 1.05 },
  },
  {
    id: 'venda-confirmar',
    screen: '/telas/06-ConfirmarAvista.webp',
    tag: 'Venda · passo 3',
    title: 'Confira e salve',
    text: 'Revise itens, total e pagamento antes de salvar.',
    side: 'left',
    transition: 'push',
    pose: { ...LEFT, scale: 1.05 },
    tap: { x: 142, y: 764, width: 232, height: 52 },
  },
  {
    id: 'venda-feita',
    screen: '/telas/07-VendaFeita.webp',
    tag: 'Pronto',
    title: 'Venda feita!',
    text: 'O dinheiro entra no caixa e o estoque baixa sozinho.',
    side: 'center',
    transition: 'turn',
    pose: { angle: 0, tilt: 2, scale: 1.12 },
    fullTurn: true,
    finale: true,
  },
];

/** A tela em 780 px de largura, que sobra para celulares e tablets. */
export const smallScreenOf = (step: Step) =>
  step.screen.replace('/telas/', '/telas/780/');

/** Foto do celular 3D com a tela da etapa, para a versão leve. */
export const photoOf = (step: Step) =>
  step.screen.replace('/telas/', '/celular/');

export const SHADOW_PHOTO = '/celular/sombra.webp';
