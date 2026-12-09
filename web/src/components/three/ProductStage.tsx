import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, PresentationControls } from "@react-three/drei";
import { Suspense, useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import type { Group } from "three";
import type { ArtKey } from "../../data/catalogue";
import { ProductModel } from "./ProductModel";

/** Studio environment map so metal has something to reflect. */
function StudioEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = env.texture;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Spin({ children, speed }: { children: React.ReactNode; speed: number }) {
  const ref = useRef<Group>(null);
  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * speed;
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
  className?: string;
}

/**
 * The 3D stage: warm ground, three soft lights, a shadow catcher, and the model
 * built from primitives. No texture or model files, so it loads with the bundle.
 */
export function ProductStage({ art, colour, spin = 0, interactive = true, className }: ProductStageProps) {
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
      shadows
      dpr={[1, 1.8]}
      camera={{ position: [1.15, 0.95, 3.1], fov: 34 }}
      gl={{ antialias: true }}
    >
      <color attach="background" args={["#ece3d1"]} />
      <ambientLight intensity={0.65} />
      <directionalLight
        position={[3, 5, 4]}
        intensity={2.1}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-4, 2, -3]} intensity={0.55} color="#ffd9b0" />

      <StudioEnvironment />
      <Suspense fallback={null}>
        {interactive ? (
          <PresentationControls
            global
            snap
            rotation={[0.08, 0.5, 0]}
            polar={[-0.25, 0.45]}
            azimuth={[-1, 1]}
            config={{ mass: 2, tension: 220 }}
          >
            {model}
          </PresentationControls>
        ) : (
          model
        )}

        <ContactShadows position={[0, -0.62, 0]} opacity={0.4} scale={7} blur={2.4} far={1.8} />
        <Environment resolution={64}>
          <Lightformer intensity={2} position={[0, 4, 2]} scale={[6, 3, 1]} />
          <Lightformer intensity={1.1} position={[-4, 1, 2]} scale={[3, 4, 1]} color="#ffe6c9" />
          <Lightformer intensity={0.8} position={[4, 0, -2]} scale={[3, 4, 1]} color="#cfd8e3" />
        </Environment>
      </Suspense>
    </Canvas>
  );
}
