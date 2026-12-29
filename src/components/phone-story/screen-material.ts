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
  private readonly textures: (Texture | undefined)[] = [];
  private shown = 0;
  private transition: {
    target: number;
    forward: boolean;
    time: number;
  } | null = null;

  constructor() {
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

  /** A primeira tela a aparecer, sem transição. */
  start(index: number) {
    this.shown = index;
  }

  /** Baixa uma tela e já a envia para a placa de vídeo, para não travar na troca. */
  async load(index: number, gl: WebGLRenderer, signal: AbortSignal) {
    const response = await fetch(steps[index].screen, { signal });
    if (!response.ok) throw new Error(`Tela não encontrada: ${response.url}`);
    const image = await createImageBitmap(await response.blob(), {
      imageOrientation: 'flipY',
    });
    if (signal.aborted) return;

    const texture = new Texture(image);
    texture.flipY = false;
    texture.colorSpace = SRGBColorSpace;
    texture.anisotropy = gl.capabilities.getMaxAnisotropy();
    texture.minFilter = LinearMipmapLinearFilter;
    texture.magFilter = LinearFilter;
    texture.needsUpdate = true;
    gl.initTexture(texture);
    this.textures[index] = texture;
    if (index === this.shown) this.show(index);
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
    this.material.dispose();
    for (const texture of this.textures) {
      (texture?.image as ImageBitmap | undefined)?.close();
      texture?.dispose();
    }
  }
}
