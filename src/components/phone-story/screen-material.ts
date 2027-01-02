import {
  LinearFilter,
  LinearMipmapLinearFilter,
  ShaderMaterial,
  SRGBColorSpace,
  Texture,
  Vector2,
  Vector4,
  type WebGLRenderer,
} from 'three';
import { canShowScreen } from './pose';
import { steps } from './steps';

/** Tamanho das telas do app, em pontos. */
const SCREEN_WIDTH = 390;
const SCREEN_HEIGHT = 844;
const TRANSITION_SECONDS = 0.5;

const MODES = { fade: 0, slideUp: 1, push: 2, turn: 0 } as const;

const vertexShader = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

/*
 * Mistura duas telas: "under" (a de baixo) e "over" (a que entra). Tudo é lido
 * dentro do retângulo da tela, então nada passa das bordas.
 */
const fragmentShader = /* glsl */ `
  uniform sampler2D uUnder;
  uniform sampler2D uOver;
  uniform float uProgress;
  uniform int uMode;
  uniform float uTap;
  uniform vec4 uTapRect; // centro e metade do tamanho, em pontos
  uniform vec2 uSize;
  varying vec2 vUv;

  // Mantém o texto nítido quando a tela aparece menor que a imagem.
  const float SHARPNESS = -0.6;

  vec3 read(sampler2D map, vec2 uv) {
    return texture2D(map, uv, SHARPNESS).rgb;
  }

  vec2 zoom(vec2 uv, float scale) {
    return (uv - 0.5) / scale + 0.5;
  }

  float pill(vec2 p, vec2 halfSize) {
    vec2 q = abs(p) - halfSize + halfSize.y;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - halfSize.y;
  }

  // O toque: o botão encolhe e escurece um pouco.
  vec3 readTapped(sampler2D map, vec2 uv) {
    vec2 p = uv * uSize - uTapRect.xy;
    vec2 area = uTapRect.zw + 4.0;
    float inside = step(abs(p.x), area.x) * step(abs(p.y), area.y) * uTap;
    vec2 pressed = p / mix(1.0, 0.95, inside);
    float button = 1.0 - smoothstep(-0.7, 0.7, pill(pressed, uTapRect.zw));
    vec3 color = read(map, (pressed + uTapRect.xy) / uSize);
    return color * mix(1.0, 0.82, button * inside);
  }

  void main() {
    float p = uProgress;
    vec3 color;

    if (uMode == 1) {
      vec3 under = readTapped(uUnder, zoom(vUv, 1.0 - 0.04 * p)) * (1.0 - 0.35 * p);
      vec3 over = readTapped(uOver, vec2(vUv.x, vUv.y + 1.0 - p));
      float shade = 0.25 * smoothstep(p + 0.06, p, vUv.y) * smoothstep(0.0, 0.1, p);
      color = mix(under * (1.0 - shade), over, step(vUv.y, p));
    } else if (uMode == 2) {
      vec3 under = readTapped(uUnder, vec2(vUv.x + 0.28 * p, vUv.y)) * (1.0 - 0.25 * p);
      vec3 over = readTapped(uOver, vec2(vUv.x - 1.0 + p, vUv.y));
      float edge = 1.0 - p;
      float shade = 0.25 * smoothstep(edge - 0.08, edge, vUv.x) * smoothstep(0.0, 0.1, p);
      color = mix(under * (1.0 - shade), over, step(edge, vUv.x));
    } else {
      color = mix(readTapped(uUnder, vUv), readTapped(uOver, vUv), p);
    }

    gl_FragColor = vec4(color, 1.0);
    #include <colorspace_fragment>
  }
`;

const easeInOut = (t: number) => t * t * (3 - 2 * t);

/** Guarda as telas e cuida das trocas: uma de cada vez, por tempo. */
export class PhoneScreen {
  readonly material: ShaderMaterial;
  private readonly controller = new AbortController();
  /** Cada tela passa por: arquivo baixado, imagem aberta e textura na placa. */
  private readonly files: (Promise<Blob> | undefined)[] = [];
  private readonly images: (ImageBitmap | undefined)[] = [];
  private readonly textures: (Texture | undefined)[] = [];
  private readonly opening = new Set<number>();
  private active = 0;
  private shown = 0;
  private transition: {
    target: number;
    forward: boolean;
    time: number;
  } | null = null;

  /** `sources`: o endereço da tela de cada etapa. */
  constructor(private readonly sources: string[]) {
    const tap = steps.find((step) => step.tap)?.tap;
    this.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      toneMapped: false,
      uniforms: {
        uUnder: { value: null },
        uOver: { value: null },
        uProgress: { value: 0 },
        uMode: { value: 0 },
        uTap: { value: 0 },
        uTapRect: {
          value: tap
            ? new Vector4(
                tap.x + tap.width / 2,
                SCREEN_HEIGHT - tap.y - tap.height / 2,
                tap.width / 2,
                tap.height / 2,
              )
            : new Vector4(),
        },
        uSize: { value: new Vector2(SCREEN_WIDTH, SCREEN_HEIGHT) },
      },
    });
  }

  /** Baixa o arquivo de uma tela, sem abrir a imagem. */
  private download(index: number): Promise<Blob> {
    const fetchFile = async () => {
      const { signal } = this.controller;
      const response = await fetch(this.sources[index], { signal });
      if (!response.ok) throw new Error(`Tela não encontrada: ${response.url}`);
      return response.blob();
    };
    return (this.files[index] ??= fetchFile());
  }

  /** Abre a imagem fora da página, pronta para ir para a placa de vídeo. */
  private async open(index: number) {
    if (this.opening.has(index) || this.images[index]) return;
    this.opening.add(index);
    try {
      const image = await createImageBitmap(await this.download(index), {
        imageOrientation: 'flipY',
      });
      if (this.controller.signal.aborted) image.close();
      else this.images[index] = image;
      this.opening.delete(index);
    } catch (error) {
      // Continua em `opening` até mudar de etapa, para não tentar sem parar.
      this.files[index] = undefined;
      if (!this.controller.signal.aborted) {
        console.error('Falha ao carregar uma tela do celular', error);
      }
    }
  }

  private upload(index: number, gl: WebGLRenderer) {
    const texture = new Texture(this.images[index]);
    texture.flipY = false;
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.needsUpdate = true;
    gl.initTexture(texture);
    this.images[index] = undefined;
    this.textures[index] = texture;
    if (index === this.shown) this.show(index);
  }

  /** Carrega a primeira tela a aparecer, sem transição. */
  async start(index: number, gl: WebGLRenderer) {
    this.shown = this.active = index;
    await this.open(index);
    if (this.images[index]) this.upload(index, gl);
  }

  /** Baixa os arquivos que faltam, para a rolagem rápida não esperar a rede. */
  async downloadAll() {
    for (const index of this.sources.keys()) {
      if (this.controller.signal.aborted) return;
      // Se falhar, `open` tenta de novo quando a tela for necessária.
      await this.download(index).catch(() => (this.files[index] = undefined));
    }
  }

  /**
   * Mantém na memória só a tela da etapa e as vizinhas. Chamado a cada quadro:
   * envia no máximo uma por vez, e as vizinhas só com a rolagem parada.
   */
  keepNear(active: number, scrolling: boolean, gl: WebGLRenderer) {
    if (active !== this.active) {
      this.active = active;
      this.opening.clear();
    }
    for (const index of this.sources.keys()) {
      const inUse = index === this.shown || index === this.transition?.target;
      if (Math.abs(index - active) <= 1) {
        if (!this.textures[index]) void this.open(index);
      } else if (!inUse) {
        this.release(index);
      }
    }
    const next = [active, active + 1, active - 1].find(
      (index) => this.images[index],
    );
    if (next !== undefined && (next === active || !scrolling)) {
      this.upload(next, gl);
    }
  }

  private release(index: number) {
    this.images[index]?.close();
    this.images[index] = undefined;
    const texture = this.textures[index];
    if (!texture) return;
    (texture.image as ImageBitmap).close();
    texture.dispose();
    this.textures[index] = undefined;
  }

  private show(index: number) {
    const { uUnder, uOver, uProgress } = this.material.uniforms;
    this.shown = index;
    uUnder.value = uOver.value = this.textures[index];
    uProgress.value = 0;
  }

  /** Chamado a cada quadro. `angle` é null quando o celular não gira. */
  update(
    target: number,
    angle: number | null,
    tapping: boolean,
    delta: number,
  ) {
    const { uUnder, uOver, uProgress, uMode, uTap } = this.material.uniforms;

    const tap = tapping && steps[this.shown].tap ? 1 : 0;
    uTap.value += (tap - uTap.value) * Math.min(1, delta * 18);

    if (!this.transition) {
      const next = this.textures[target];
      if (target === this.shown || !next) return;
      if (angle !== null && !canShowScreen(this.shown, target, angle)) return;

      const forward = target > this.shown;
      const kind = steps[forward ? target : this.shown].transition;
      if (kind === 'turn' && angle !== null) {
        this.show(target);
        return;
      }
      // Ao voltar, a mesma transição toca ao contrário.
      uMode.value = MODES[kind];
      uUnder.value = this.textures[forward ? this.shown : target];
      uOver.value = this.textures[forward ? target : this.shown];
      this.transition = { target, forward, time: 0 };
    }

    const transition = this.transition;
    transition.time += delta / TRANSITION_SECONDS;
    if (transition.time >= 1) {
      this.show(transition.target);
      this.transition = null;
      return;
    }
    const eased = easeInOut(transition.time);
    uProgress.value = transition.forward ? eased : 1 - eased;
  }

  dispose() {
    this.controller.abort();
    this.material.dispose();
    for (const index of this.sources.keys()) this.release(index);
  }
}
