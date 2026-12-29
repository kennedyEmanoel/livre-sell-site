'use client';

import { useEffect, useMemo } from 'react';
import {
  AdditiveBlending,
  BufferGeometry,
  CircleGeometry,
  CylinderGeometry,
  Float32BufferAttribute,
  type Material,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
  ShapeGeometry,
  TorusGeometry,
} from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/* Medidas em centímetros. */
export const PHONE_HEIGHT = 14.9;
const WIDTH = 7.15;
const DEPTH = 0.83;
const BEZEL = 0.246;
const RADIUS = 1.19;
const FRONT = DEPTH / 2;
const BACK = -DEPTH / 2;

const SCREEN = {
  width: WIDTH - BEZEL * 2,
  height: PHONE_HEIGHT - BEZEL * 2,
  radius: RADIUS - BEZEL,
};
/** Um ponto da tela do app (390 de largura), em centímetros. */
const POINT = SCREEN.width / 390;

function roundedRect(width: number, height: number, radius: number): Shape {
  const x = width / 2;
  const y = height / 2;
  const shape = new Shape();
  shape.moveTo(-x + radius, -y);
  shape.lineTo(x - radius, -y);
  shape.absarc(x - radius, -y + radius, radius, -Math.PI / 2, 0, false);
  shape.lineTo(x, y - radius);
  shape.absarc(x - radius, y - radius, radius, 0, Math.PI / 2, false);
  shape.lineTo(-x + radius, y);
  shape.absarc(-x + radius, y - radius, radius, Math.PI / 2, Math.PI, false);
  shape.lineTo(-x, -y + radius);
  shape.absarc(-x + radius, -y + radius, radius, Math.PI, Math.PI * 1.5, false);
  return shape;
}

/**
 * Placa com espessura e bordas arredondadas, centralizada no eixo Z. Os pontos
 * e as normais saem direto da fórmula, o que é bem mais rápido que extrudar.
 */
function slab(
  width: number,
  height: number,
  depth: number,
  radius: number,
  bevel: number,
): BufferGeometry {
  const CORNER = 20;
  const BEVEL = 6;
  const positions: number[] = [];
  const normals: number[] = [];
  const indices: number[] = [];

  // Contorno, no sentido anti-horário: ponto recuado e direção para fora.
  const outline: { x: number; y: number; nx: number; ny: number }[] = [];
  for (let corner = 0; corner < 4; corner += 1) {
    const signX = corner === 0 || corner === 3 ? 1 : -1;
    const signY = corner < 2 ? 1 : -1;
    for (let step = 0; step <= CORNER; step += 1) {
      const angle = ((corner + step / CORNER) * Math.PI) / 2;
      const nx = Math.cos(angle);
      const ny = Math.sin(angle);
      outline.push({
        x: signX * (width / 2 - radius) + nx * (radius - bevel),
        y: signY * (height / 2 - radius) + ny * (radius - bevel),
        nx,
        ny,
      });
    }
  }
  const count = outline.length;

  // Laterais: anéis de trás para a frente, com a parede reta no meio.
  const addRing = (z: number, tilt: number) => {
    const out = Math.cos(tilt);
    const up = Math.sin(tilt);
    for (const { x, y, nx, ny } of outline) {
      positions.push(
        x + nx * bevel * out,
        y + ny * bevel * out,
        z + bevel * up,
      );
      normals.push(nx * out, ny * out, up);
    }
  };
  const wall = depth / 2 - bevel;
  for (let i = 0; i <= BEVEL; i += 1) {
    addRing(-wall, (i / BEVEL - 1) * (Math.PI / 2));
  }
  for (let i = 0; i <= BEVEL; i += 1) {
    addRing(wall, (i / BEVEL) * (Math.PI / 2));
  }
  for (let ring = 0; ring < BEVEL * 2 + 1; ring += 1) {
    for (let i = 0; i < count; i += 1) {
      const next = (i + 1) % count;
      const [a, b] = [ring * count + i, ring * count + next];
      indices.push(a, b, b + count, a, b + count, a + count);
    }
  }

  // Tampas de trás e da frente.
  for (const side of [-1, 1]) {
    const start = positions.length / 3;
    for (const { x, y } of outline) {
      positions.push(x, y, (side * depth) / 2);
      normals.push(0, 0, side);
    }
    for (let i = 1; i < count - 1; i += 1) {
      if (side > 0) indices.push(start, start + i, start + i + 1);
      else indices.push(start, start + i + 1, start + i);
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new Float32BufferAttribute(normals, 3));
  geometry.setIndex(indices);
  return geometry;
}

/** Placa plana com a imagem ocupando de ponta a ponta. */
function screenPlane(): BufferGeometry {
  const { width, height, radius } = SCREEN;
  const geometry = new ShapeGeometry(roundedRect(width, height, radius), 24);
  const position = geometry.attributes.position;
  const uv = geometry.attributes.uv;
  for (let i = 0; i < position.count; i += 1) {
    uv.setXY(
      i,
      position.getX(i) / width + 0.5,
      position.getY(i) / height + 0.5,
    );
  }
  return geometry;
}

function createParts() {
  const geometries = {
    body: slab(WIDTH, PHONE_HEIGHT, DEPTH, RADIUS, 0.13),
    glass: new ShapeGeometry(
      roundedRect(WIDTH - 0.16, PHONE_HEIGHT - 0.16, RADIUS - 0.08),
      24,
    ),
    screen: screenPlane(),
    island: new ShapeGeometry(
      roundedRect(112 * POINT, 33 * POINT, 16.5 * POINT),
      16,
    ),
    dot: new CircleGeometry(1, 40),
    button: new RoundedBoxGeometry(0.14, 1, 0.3, 3, 0.06),
    cameraPlate: slab(3.75, 3.75, 0.24, 0.98, 0.09),
    lensRing: new TorusGeometry(0.71, 0.075, 14, 56),
    lensBarrel: new CylinderGeometry(0.74, 0.76, 0.16, 56),
  };
  const materials = {
    titanium: new MeshStandardMaterial({
      color: '#a09d97',
      metalness: 1,
      roughness: 0.34,
    }),
    glass: new MeshStandardMaterial({ color: '#050506', roughness: 0.25 }),
    black: new MeshStandardMaterial({ color: '#000000', roughness: 0.4 }),
    back: new MeshPhysicalMaterial({
      color: '#2b2b2f',
      metalness: 0.25,
      roughness: 0.52,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
    }),
    plate: new MeshPhysicalMaterial({
      color: '#242428',
      metalness: 0.3,
      roughness: 0.3,
      clearcoat: 0.6,
      clearcoatRoughness: 0.2,
    }),
    lens: new MeshPhysicalMaterial({
      color: '#07080d',
      metalness: 0.4,
      roughness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.03,
    }),
    lensCore: new MeshStandardMaterial({
      color: '#1c2550',
      metalness: 0.8,
      roughness: 0.18,
    }),
    flash: new MeshStandardMaterial({
      color: '#fff3d6',
      emissive: '#fff3d6',
      emissiveIntensity: 0.25,
      roughness: 0.5,
    }),
    // Só o reflexo do vidro, somado por cima da tela.
    glare: new MeshStandardMaterial({
      color: '#000000',
      roughness: 0.12,
      envMapIntensity: 0.55,
      transparent: true,
      blending: AdditiveBlending,
      depthWrite: false,
    }),
  };
  return { geometries, materials };
}

const LENSES: [x: number, y: number][] = [
  [0.82, 0.82],
  [0.82, -0.82],
  [-0.82, 0],
];

/** O celular, de frente para +Z e centralizado na origem. */
export function Phone3D({ screen }: { screen: Material }) {
  const { geometries: g, materials: m } = useMemo(() => createParts(), []);

  useEffect(
    () => () => {
      Object.values(g).forEach((geometry) => geometry.dispose());
      Object.values(m).forEach((material) => material.dispose());
    },
    [g, m],
  );

  const top = SCREEN.height / 2;
  return (
    <group>
      <mesh geometry={g.body} material={m.titanium} />

      {/* Frente */}
      <mesh geometry={g.glass} material={m.glass} position-z={FRONT + 0.004} />
      <mesh geometry={g.screen} material={screen} position-z={FRONT + 0.014} />
      <group position={[0, top - (11 + 16.5) * POINT, FRONT + 0.024]}>
        <mesh geometry={g.island} material={m.black} />
        <mesh
          geometry={g.dot}
          material={m.lensCore}
          position={[38 * POINT, 0, 0.006]}
          scale={5 * POINT}
        />
      </group>
      <mesh geometry={g.screen} material={m.glare} position-z={FRONT + 0.036} />

      {/* Botões: ação e volume à esquerda, ligar à direita */}
      <mesh
        geometry={g.button}
        material={m.titanium}
        position={[-WIDTH / 2, 4.35, 0]}
        scale-y={0.85}
      />
      <mesh
        geometry={g.button}
        material={m.titanium}
        position={[-WIDTH / 2, 2.85, 0]}
        scale-y={1.3}
      />
      <mesh
        geometry={g.button}
        material={m.titanium}
        position={[-WIDTH / 2, 1.25, 0]}
        scale-y={1.3}
      />
      <mesh
        geometry={g.button}
        material={m.titanium}
        position={[WIDTH / 2, 2.35, 0]}
        scale-y={2.1}
      />

      {/* Traseira, com as câmeras */}
      <group position-z={BACK - 0.004} rotation-y={Math.PI}>
        <mesh geometry={g.glass} material={m.back} />
        <group
          position={[
            -WIDTH / 2 + 0.32 + 1.875,
            PHONE_HEIGHT / 2 - 0.32 - 1.875,
            0.06,
          ]}
        >
          <mesh geometry={g.cameraPlate} material={m.plate} />
          {LENSES.map(([x, y]) => (
            <group key={`${x},${y}`} position={[-x, y, 0.12]}>
              <mesh
                geometry={g.lensBarrel}
                material={m.titanium}
                position-z={0.08}
                rotation-x={Math.PI / 2}
              />
              <mesh
                geometry={g.lensRing}
                material={m.titanium}
                position-z={0.16}
              />
              <mesh
                geometry={g.dot}
                material={m.lens}
                position-z={0.165}
                scale={0.66}
              />
              <mesh
                geometry={g.dot}
                material={m.lensCore}
                position-z={0.17}
                scale={0.27}
              />
              <mesh
                geometry={g.dot}
                material={m.lens}
                position-z={0.175}
                scale={0.15}
              />
            </group>
          ))}
          <mesh
            geometry={g.dot}
            material={m.flash}
            position={[1.05, 1.15, 0.125]}
            scale={0.24}
          />
        </group>
      </group>
    </group>
  );
}
