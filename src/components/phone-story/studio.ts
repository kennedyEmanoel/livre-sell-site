import {
  CubeTexture,
  DataTexture,
  DataUtils,
  HalfFloatType,
  LinearFilter,
  LinearMipmapLinearFilter,
  LinearSRGBColorSpace,
  RGBAFormat,
  type Scene,
} from 'three';

/**
 * Reflexos do estúdio de luz já calculados, para o aparelho não ter que
 * calcular ao abrir a página. É o resultado de `PMREMGenerator.fromScene`
 * (256 px, sigma 0,02) com seis painéis virados para o celular, sobre um fundo
 * #3a3a3c:
 *
 *   posição        tamanho  intensidade
 *   -9, 3, 5       4 × 16   5
 *    9, 2, 3       3 × 16   4
 *    0, 10, 2      12 × 5   3
 *    0, 9, 11      16 × 7   1,6 (ilumina a traseira durante a volta)
 *    4, 3, -10     4 × 12   2,5
 *   -7, 0, -9      2 × 14   2
 *
 * Cada linha da imagem é um nível (256, 128, ... 8 px), com as seis faces do
 * cubo lado a lado, já espelhadas em X. Cada pixel guarda
 * 255 × √(luz / MAX_LIGHT).
 *
 * O formato segue o PMREM do three.js 0.188: ao mudar a versão, confira se os
 * reflexos continuam iguais.
 */
const STUDIO = '/3d/estudio.webp';
const MAX_LIGHT = 6;
const FACE_SIZE = 256;
const LEVELS = 6;

async function readPixels(url: string, signal: AbortSignal) {
  const response = await fetch(url, { signal });
  if (!response.ok) throw new Error(`Luz não encontrada: ${response.url}`);
  const image = await createImageBitmap(await response.blob(), {
    colorSpaceConversion: 'none',
  });
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  const context = canvas.getContext('2d', { willReadFrequently: true });
  if (!context) throw new Error('Sem canvas 2D para ler a luz');
  context.drawImage(image, 0, 0);
  image.close();
  return context.getImageData(0, 0, canvas.width, canvas.height);
}

/** Usa o estúdio como luz e reflexo da cena. Devolve a função que desfaz. */
export async function lightWithStudio(
  scene: Scene,
  signal: AbortSignal,
): Promise<() => void> {
  const { data, width } = await readPixels(STUDIO, signal);
  const light = Uint16Array.from({ length: 256 }, (_, value) =>
    DataUtils.toHalfFloat((value / 255) ** 2 * MAX_LIGHT),
  );
  const one = DataUtils.toHalfFloat(1);

  const readFace = (left: number, top: number, size: number) => {
    const pixels = new Uint16Array(size * size * 4);
    let to = 0;
    for (let y = 0; y < size; y += 1) {
      let from = ((top + y) * width + left) * 4;
      for (let x = 0; x < size; x += 1, from += 4, to += 4) {
        pixels[to] = pixels[to + 1] = pixels[to + 2] = light[data[from]];
        pixels[to + 3] = one;
      }
    }
    return new DataTexture(pixels, size, size, RGBAFormat, HalfFloatType);
  };

  const levels: DataTexture[][] = [];
  let top = 0;
  for (let size = FACE_SIZE; levels.length < LEVELS; size /= 2) {
    const row = top;
    levels.push(
      Array.from({ length: 6 }, (_, face) => readFace(face * size, row, size)),
    );
    top += size;
  }
  // O three.js conta um nível a menos nos cubos prontos: este nunca é lido.
  const unused = new Uint16Array(4 * 4 * 4);
  levels.push(
    Array.from(
      { length: 6 },
      () => new DataTexture(unused, 4, 4, RGBAFormat, HalfFloatType),
    ),
  );

  const cube = new CubeTexture(
    levels[0],
    undefined,
    undefined,
    undefined,
    LinearFilter,
    LinearMipmapLinearFilter,
    RGBAFormat,
    HalfFloatType,
  );
  Object.assign(cube, {
    isPMREMTexture: true,
    generateMipmaps: false,
    colorSpace: LinearSRGBColorSpace,
    mipmaps: levels.slice(1).map((image) => ({ image, width: FACE_SIZE })),
  });
  cube.needsUpdate = true;
  scene.environment = cube;

  return () => {
    scene.environment = null;
    cube.dispose();
  };
}
