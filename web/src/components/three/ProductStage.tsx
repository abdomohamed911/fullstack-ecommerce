import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import type { Group } from "three";
import type { ArtKey } from "../../data/catalogue";
import { ProductModel } from "./ProductModel";

function Spin({ children, speed }: { children: React.ReactNode; speed: number }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * speed;
  });
  return <group ref={ref}>{children}</group>;
}

/**
 * Drag to turn the object. The turn is unbounded: dragging keeps adding to the
 * same angle, so the object goes all the way round in either direction with no
 * stop point and no snap back. A release keeps the last bit of speed and lets
 * it decay. Pointer events cover a mouse, a finger and a pen alike.
 */
function DragTurn({ children }: { children: React.ReactNode }) {
  const ref = useRef<Group>(null);
  const drag = useRef({ active: false, lastX: 0, spin: 0, velocity: 0 });
  const gl = useThree((state) => state.gl);

  useEffect(() => {
    const el = gl.domElement;
    const down = (event: PointerEvent) => {
      drag.current.active = true;
      drag.current.lastX = event.clientX;
      drag.current.velocity = 0;
      el.setPointerCapture?.(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!drag.current.active) return;
      const dx = event.clientX - drag.current.lastX;
      drag.current.lastX = event.clientX;
      const step = dx * 0.012;
      drag.current.spin += step;
      drag.current.velocity = step;
    };
    const up = (event: PointerEvent) => {
      drag.current.active = false;
      el.releasePointerCapture?.(event.pointerId);
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", up);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", up);
    };
  }, [gl]);

  useFrame(() => {
    const state = drag.current;
    if (!state.active) {
      state.spin += state.velocity;
      state.velocity *= 0.95;
      if (Math.abs(state.velocity) < 0.0002) state.velocity = 0;
    }
    if (ref.current) ref.current.rotation.y = state.spin;
  });

  return <group ref={ref}>{children}</group>;
}

interface ProductStageProps {
  art: ArtKey;
  colour: string;
  /** Slow idle rotation, used for the hero and for cards that should not sit still. */
  spin?: number;
  /** Drag to turn the object. Off for decorative stages. */
  interactive?: boolean;
  /** Backdrop colour of the studio box. */
  bg?: string;
  /** Camera distance: larger pulls the piece back, smaller fills the frame. */
  distance?: number;
  className?: string;
}

/**
 * The 3D stage: a bright studio box, a key light, a fill from the opposite side
 * and a rim from behind, plus a shadow catcher. The environment is a bright
 * shell with light panels on four sides, so metal reflects light at every angle
 * instead of going black when it turns away from the key.
 */
export function ProductStage({ art, colour, spin = 0, interactive = true, bg = "#ece3d1", distance = 3.1, className }: ProductStageProps) {
  const model = (
    <group position={[0, 0.05, 0]}>
      {spin > 0 ? (
        <Spin speed={spin}>
          <ProductModel art={art} colour={colour} />
        </Spin>
      ) : (
        <ProductModel art={art} colour={colour} />
      )}
    </group>
  );

  return (
    <Canvas
      className={className}
      style={{ touchAction: "none" }}
      shadows
      dpr={[1, 1.8]}
      camera={{ position: [1.15, 0.95, distance], fov: 34 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={[bg]} />
      <ambientLight intensity={0.8} />
      <hemisphereLight args={["#ffffff", "#d9cdb6", 0.55]} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-4.5, 2, -2.5]} intensity={1.15} color="#ffd9b0" />
      <directionalLight position={[-1, 3.5, -6]} intensity={0.9} color="#dfe8ff" />

      <Suspense fallback={null}>
        {interactive ? <DragTurn>{model}</DragTurn> : model}

        <ContactShadows position={[0, -0.62, 0]} opacity={0.42} scale={7} blur={2.4} far={1.8} />

        <Environment resolution={256} frames={1}>
          {/* A bright shell, so every face has something to reflect. */}
          <mesh scale={40}>
            <sphereGeometry args={[1, 32, 32]} />
            <meshBasicMaterial color="#fbf7ef" side={THREE.BackSide} />
          </mesh>
          <Lightformer intensity={5} position={[2, 6, 6]} scale={[10, 6, 1]} color="#ffffff" />
          <Lightformer intensity={2.6} position={[-6, 2, 3]} scale={[8, 6, 1]} color="#eaf0ff" />
          <Lightformer intensity={3} position={[0, 3, -8]} scale={[12, 6, 1]} color="#ffffff" />
          <Lightformer form="ring" intensity={2} position={[-2, 8, 0]} scale={6} color="#ffffff" />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
