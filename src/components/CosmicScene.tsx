"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  Group,
  LineBasicMaterial,
  PointsMaterial,
  Vector3,
  type LineLoop,
} from "three";

type CosmicSceneProps = {
  dimmed: boolean;
  bloom: boolean;
};

type NebulaProps = {
  colorA: string;
  colorB: string;
  opacity: number;
  position: [number, number, number];
  scale: [number, number, number];
  speed: number;
};

const STAR_COUNT = 4600;

function seededRandom(seed: number) {
  let value = seed;
  return () => {
    value = (value * 1664525 + 1013904223) % 4294967296;
    return value / 4294967296;
  };
}

function createNebulaTexture(colorA: string, colorB: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;

  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }

  const gradient = context.createRadialGradient(256, 256, 20, 256, 256, 256);
  gradient.addColorStop(0, colorA);
  gradient.addColorStop(0.42, colorB);
  gradient.addColorStop(1, "rgba(0,0,0,0)");

  context.fillStyle = gradient;
  context.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 240; i += 1) {
    const radius = Math.random() * 80 + 8;
    const x = Math.random() * 512;
    const y = Math.random() * 512;
    const noise = context.createRadialGradient(x, y, 0, x, y, radius);
    noise.addColorStop(0, "rgba(255,255,255,0.045)");
    noise.addColorStop(1, "rgba(255,255,255,0)");
    context.fillStyle = noise;
    context.fillRect(x - radius, y - radius, radius * 2, radius * 2);
  }

  const texture = new CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
}

function createStarGeometry() {
  const random = seededRandom(1217);
  const positions = new Float32Array(STAR_COUNT * 3);
  const colors = new Float32Array(STAR_COUNT * 3);
  const palette = [
    new Color("#ffffff"),
    new Color("#ffd7e4"),
    new Color("#ff739e"),
    new Color("#9fe8ff"),
    new Color("#fff2c8"),
  ];

  for (let i = 0; i < STAR_COUNT; i += 1) {
    const radius = 5 + random() * 10;
    const theta = random() * Math.PI * 2;
    const phi = Math.acos(2 * random() - 1);
    const clusterPull = random() > 0.72 ? 0.42 : 1;
    const x = radius * Math.sin(phi) * Math.cos(theta) * clusterPull;
    const y = radius * Math.sin(phi) * Math.sin(theta) * clusterPull;
    const z = radius * Math.cos(phi) - 4;

    positions[i * 3] = x;
    positions[i * 3 + 1] = y;
    positions[i * 3 + 2] = z;

    const color = palette[Math.floor(random() * palette.length)];
    const brightness = 0.55 + random() * 0.7;
    colors[i * 3] = color.r * brightness;
    colors[i * 3 + 1] = color.g * brightness;
    colors[i * 3 + 2] = color.b * brightness;
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(positions, 3));
  geometry.setAttribute("color", new BufferAttribute(colors, 3));
  return geometry;
}

function createConnectionGeometry() {
  const random = seededRandom(4242);
  const points: number[] = [];

  for (let i = 0; i < 86; i += 1) {
    const base = new Vector3(
      (random() - 0.5) * 9,
      (random() - 0.5) * 5.8,
      -2.5 - random() * 3.6,
    );
    const next = base
      .clone()
      .add(new Vector3((random() - 0.5) * 0.7, (random() - 0.5) * 0.45, 0));

    points.push(base.x, base.y, base.z, next.x, next.y, next.z);
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(new Float32Array(points), 3));
  return geometry;
}

function createHeartGeometry() {
  const points: Vector3[] = [];

  for (let i = 0; i < 180; i += 1) {
    const t = (i / 180) * Math.PI * 2;
    const x = 16 * Math.sin(t) ** 3;
    const y =
      13 * Math.cos(t) -
      5 * Math.cos(2 * t) -
      2 * Math.cos(3 * t) -
      Math.cos(4 * t);

    points.push(new Vector3(x * 0.055, y * 0.055 - 0.2, -1.85));
  }

  return new BufferGeometry().setFromPoints(points);
}

function Nebula({ colorA, colorB, opacity, position, scale, speed }: NebulaProps) {
  const sprite = useRef<Group>(null);
  const texture = useMemo(() => createNebulaTexture(colorA, colorB), [colorA, colorB]);

  useFrame(({ clock }) => {
    if (!sprite.current) {
      return;
    }

    sprite.current.rotation.z = Math.sin(clock.elapsedTime * speed) * 0.08;
  });

  if (!texture) {
    return null;
  }

  return (
    <group ref={sprite}>
      <sprite position={position} scale={scale}>
        <spriteMaterial
          map={texture}
          transparent
          opacity={opacity}
          depthWrite={false}
          blending={AdditiveBlending}
          toneMapped={false}
        />
      </sprite>
    </group>
  );
}

function CosmicLayer({ dimmed, bloom }: CosmicSceneProps) {
  const group = useRef<Group>(null);
  const heart = useRef<LineLoop>(null);
  const starMaterial = useRef<PointsMaterial>(null);
  const connectionMaterial = useRef<LineBasicMaterial>(null);
  const heartGeometry = useMemo(() => createHeartGeometry(), []);
  const starGeometry = useMemo(() => createStarGeometry(), []);
  const connectionGeometry = useMemo(() => createConnectionGeometry(), []);

  const memoryNodes = useMemo(
    () => [
      [-0.7, 0.28, -1.75],
      [0.7, 0.28, -1.75],
      [-1.0, -0.25, -1.75],
      [1.0, -0.25, -1.75],
      [-0.54, -0.78, -1.75],
      [0.54, -0.78, -1.75],
      [0, -1.28, -1.75],
    ] as [number, number, number][],
    [],
  );

  useFrame(({ clock, mouse }) => {
    const time = clock.elapsedTime;

    if (group.current) {
      group.current.rotation.y = time * 0.012 + mouse.x * 0.05;
      group.current.rotation.x = mouse.y * 0.03;
    }

    if (starMaterial.current) {
      starMaterial.current.opacity = bloom ? 1 : dimmed ? 0.18 : 0.72;
      starMaterial.current.size = bloom ? 0.03 : 0.018;
    }

    if (connectionMaterial.current) {
      connectionMaterial.current.opacity = bloom ? 0.42 : dimmed ? 0.08 : 0.2;
    }

    if (heart.current) {
      heart.current.rotation.z = Math.sin(time * 0.28) * 0.025;
      heart.current.rotation.y = Math.sin(time * 0.18) * 0.08;
      const heartMaterial = heart.current.material as LineBasicMaterial;
      heartMaterial.opacity = bloom ? 0.74 : dimmed ? 0.14 : 0.38;
    }
  });

  return (
    <group ref={group}>
      <points geometry={starGeometry}>
        <pointsMaterial
          ref={starMaterial}
          vertexColors
          transparent
          opacity={0.72}
          size={0.018}
          sizeAttenuation
          depthWrite={false}
        />
      </points>

      <lineSegments geometry={connectionGeometry}>
        <lineBasicMaterial
          ref={connectionMaterial}
          color="#f7b8c9"
          transparent
          opacity={0.2}
          blending={AdditiveBlending}
        />
      </lineSegments>

      <lineLoop ref={heart} geometry={heartGeometry}>
        <lineBasicMaterial
          color="#ff6f9f"
          transparent
          opacity={0.36}
          blending={AdditiveBlending}
        />
      </lineLoop>

      {memoryNodes.map((position, index) => (
        <mesh key={index} position={position}>
          <sphereGeometry args={[bloom ? 0.045 : 0.032, 18, 18]} />
          <meshBasicMaterial
            color={index % 2 === 0 ? "#ffd7e8" : "#9fe8ff"}
            transparent
            opacity={bloom ? 0.92 : 0.68}
            blending={AdditiveBlending}
          />
        </mesh>
      ))}

      <Nebula
        colorA="rgba(255,90,132,0.42)"
        colorB="rgba(255,24,92,0.12)"
        opacity={bloom ? 0.58 : dimmed ? 0.12 : 0.32}
        position={[-2.45, 1.28, -3.2]}
        scale={[4.3, 2.6, 1]}
        speed={0.25}
      />
      <Nebula
        colorA="rgba(145,226,255,0.22)"
        colorB="rgba(255,143,181,0.12)"
        opacity={bloom ? 0.5 : dimmed ? 0.1 : 0.24}
        position={[2.3, -1.05, -3.7]}
        scale={[3.8, 2.3, 1]}
        speed={0.18}
      />
    </group>
  );
}

export function CosmicScene({ dimmed, bloom }: CosmicSceneProps) {
  return (
    <div className="cosmic-canvas" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 5.6], fov: 58 }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
          preserveDrawingBuffer: true,
          powerPreference: "high-performance",
        }}
        style={{ width: "100%", height: "100%" }}
      >
        <ambientLight intensity={0.45} />
        <pointLight position={[2.8, 3, 2]} intensity={bloom ? 2.3 : 1.2} color="#ffc4d8" />
        <pointLight position={[-3, -2, 1]} intensity={0.7} color="#8bdfff" />
        <CosmicLayer dimmed={dimmed} bloom={bloom} />
      </Canvas>
    </div>
  );
}
