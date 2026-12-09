import { RoundedBox } from "@react-three/drei";
import type { ArtKey } from "../../data/catalogue";

interface ModelProps {
  art: ArtKey;
  colour: string;
}

/** One material recipe per family, so metal reads as metal and wool as wool. */
function Surface({
  color,
  metalness = 0.08,
  roughness = 0.72,
}: {
  color: string;
  metalness?: number;
  roughness?: number;
}) {
  return <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />;
}

const DARK = "#1d1d1f";

/**
 * Every product is built from primitives rather than loaded from a file, so the
 * catalogue weighs nothing and any colour option can be applied to it.
 */
export function ProductModel({ art, colour }: ModelProps) {
  switch (art) {
    case "skillet":
      return (
        <group>
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.62, 0.58, 0.12, 64]} />
            <Surface color={colour} metalness={0.35} roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.061, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.55, 64]} />
            <Surface color={DARK} metalness={0.2} roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0.95, 0.02, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.055, 0.075, 0.75, 24]} />
            <Surface color={colour} metalness={0.35} roughness={0.55} />
          </mesh>
        </group>
      );
    case "knife":
      return (
        <group rotation={[0, 0, 0.08]}>
          <mesh castShadow position={[-0.25, 0.06, 0]}>
            <boxGeometry args={[0.95, 0.02, 0.16]} />
            <Surface color="#c9ced2" metalness={0.95} roughness={0.18} />
          </mesh>
          <mesh castShadow position={[-0.22, 0.02, 0]} rotation={[0, 0, -0.05]}>
            <boxGeometry args={[0.9, 0.1, 0.02]} />
            <Surface color="#c9ced2" metalness={0.95} roughness={0.2} />
          </mesh>
          <mesh castShadow position={[0.42, 0.06, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.5, 24]} />
            <Surface color={colour} metalness={0.15} roughness={0.55} />
          </mesh>
        </group>
      );
    case "pourOver":
      return (
        <group>
          <mesh castShadow position={[0, 0.62, 0]}>
            <coneGeometry args={[0.3, 0.42, 48, 1, true]} />
            <Surface color={colour} metalness={0.05} roughness={0.35} />
          </mesh>
          <mesh castShadow position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.34, 0.3, 0.62, 48]} />
            <Surface color={colour} metalness={0.05} roughness={0.35} />
          </mesh>
          <mesh castShadow position={[0.4, 0, 0]}>
            <torusGeometry args={[0.18, 0.045, 16, 32, Math.PI * 1.35]} />
            <Surface color={colour} metalness={0.05} roughness={0.35} />
          </mesh>
        </group>
      );
    case "board":
      return (
        <group rotation={[-0.12, 0.2, 0]}>
          <RoundedBox args={[1.5, 0.09, 1]} radius={0.04} smoothness={4} castShadow receiveShadow>
            <Surface color={colour} metalness={0.02} roughness={0.62} />
          </RoundedBox>
          <mesh position={[0.58, 0.06, 0.33]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.055, 24]} />
            <Surface color={DARK} roughness={0.9} />
          </mesh>
        </group>
      );
    case "mug":
      return (
        <group>
          <mesh castShadow>
            <cylinderGeometry args={[0.34, 0.31, 0.6, 48, 1, true]} />
            <Surface color={colour} metalness={0.15} roughness={0.32} />
          </mesh>
          <mesh position={[0, -0.29, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.31, 48]} />
            <Surface color={colour} metalness={0.15} roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0.36, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.2, 0.05, 16, 40, Math.PI * 1.4]} />
            <Surface color={colour} metalness={0.15} roughness={0.32} />
          </mesh>
        </group>
      );
    case "towel":
      return (
        <group rotation={[-0.05, 0.3, 0]}>
          {[0, 1, 2].map((layer) => (
            <RoundedBox
              key={layer}
              args={[1.3, 0.12, 0.7]}
              radius={0.05}
              smoothness={4}
              position={[0, -0.24 + layer * 0.13, 0]}
              rotation={[0, layer * 0.02, 0]}
              castShadow
              receiveShadow
            >
              <Surface color={colour} roughness={0.95} />
            </RoundedBox>
          ))}
        </group>
      );
    case "riser":
      return (
        <group>
          <RoundedBox
            args={[1.5, 0.1, 0.66]}
            radius={0.03}
            smoothness={4}
            position={[0, 0.18, 0]}
            castShadow
            receiveShadow
          >
            <Surface color={colour} metalness={0.02} roughness={0.55} />
          </RoundedBox>
          {[-0.62, 0.62].map((x) => (
            <mesh key={x} castShadow position={[x, -0.14, 0]}>
              <boxGeometry args={[0.08, 0.55, 0.5]} />
              <Surface color={colour} metalness={0.02} roughness={0.6} />
            </mesh>
          ))}
        </group>
      );
    case "lamp":
      return (
        <group>
          <mesh castShadow position={[0, -0.5, 0]}>
            <cylinderGeometry args={[0.32, 0.36, 0.06, 48]} />
            <Surface color={colour} metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, -0.12, 0]}>
            <cylinderGeometry args={[0.03, 0.03, 0.78, 20]} />
            <Surface color={colour} metalness={0.85} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, 0.36, 0]} rotation={[0.22, 0, 0]}>
            <coneGeometry args={[0.34, 0.34, 48, 1, true]} />
            <Surface color={colour} metalness={0.7} roughness={0.38} />
          </mesh>
          <mesh position={[0, 0.2, 0.02]}>
            <sphereGeometry args={[0.09, 24, 24]} />
            <meshStandardMaterial color="#ffe9b8" emissive="#ffd98a" emissiveIntensity={1.4} />
          </mesh>
        </group>
      );
    case "notebook":
      return (
        <group rotation={[-0.08, 0.4, 0]}>
          <RoundedBox args={[0.78, 1.08, 0.12]} radius={0.02} smoothness={4} castShadow receiveShadow>
            <Surface color={colour} roughness={0.7} />
          </RoundedBox>
          <RoundedBox
            args={[0.72, 1.02, 0.1]}
            radius={0.01}
            smoothness={3}
            position={[0.03, 0, 0]}
            castShadow
          >
            <Surface color="#f4efe3" roughness={0.95} />
          </RoundedBox>
          <mesh position={[-0.36, 0, 0]}>
            <boxGeometry args={[0.04, 1.06, 0.13]} />
            <Surface color={DARK} roughness={0.8} />
          </mesh>
        </group>
      );
    case "mat":
      return (
        <group rotation={[-0.35, 0.15, 0]}>
          <RoundedBox args={[1.6, 0.04, 0.95]} radius={0.02} smoothness={4} castShadow receiveShadow>
            <Surface color={colour} roughness={0.98} />
          </RoundedBox>
        </group>
      );
    case "pencil":
      return (
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.05, 0.05, 1.1, 24]} />
            <Surface color={colour} metalness={0.8} roughness={0.3} />
          </mesh>
          <mesh castShadow position={[0, 0.63, 0]}>
            <coneGeometry args={[0.05, 0.16, 24]} />
            <Surface color={DARK} metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh castShadow position={[0, -0.6, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.1, 24]} />
            <Surface color={DARK} metalness={0.7} roughness={0.35} />
          </mesh>
        </group>
      );
    case "tote":
      return (
        <group>
          <RoundedBox args={[1.1, 0.9, 0.42]} radius={0.04} smoothness={4} castShadow receiveShadow>
            <Surface color={colour} roughness={0.85} />
          </RoundedBox>
          {[-0.3, 0.3].map((x) => (
            <mesh key={x} castShadow position={[x, 0.62, 0]}>
              <torusGeometry args={[0.22, 0.035, 12, 32, Math.PI]} />
              <Surface color="#6b4a33" roughness={0.6} />
            </mesh>
          ))}
        </group>
      );
    case "wallet":
      return (
        <group rotation={[-0.15, 0.35, 0]}>
          <RoundedBox args={[0.9, 0.6, 0.1]} radius={0.03} smoothness={4} castShadow receiveShadow>
            <Surface color={colour} roughness={0.55} />
          </RoundedBox>
          <RoundedBox args={[0.72, 0.4, 0.02]} radius={0.02} smoothness={3} position={[0.06, 0.16, 0.06]}>
            <Surface color="#efe6d5" roughness={0.9} />
          </RoundedBox>
        </group>
      );
    case "duffel":
      return (
        <group>
          <mesh castShadow rotation={[0, 0, Math.PI / 2]} receiveShadow>
            <capsuleGeometry args={[0.4, 0.9, 12, 32]} />
            <Surface color={colour} roughness={0.85} />
          </mesh>
          <mesh castShadow position={[0, 0.45, 0]}>
            <torusGeometry args={[0.3, 0.04, 12, 32, Math.PI]} />
            <Surface color="#6b4a33" roughness={0.6} />
          </mesh>
        </group>
      );
    case "blanket":
      return (
        <group rotation={[-0.1, 0.25, 0]}>
          <RoundedBox args={[1.5, 0.16, 1.1]} radius={0.06} smoothness={4} castShadow receiveShadow>
            <Surface color={colour} roughness={0.98} />
          </RoundedBox>
          <RoundedBox args={[1.4, 0.14, 0.28]} radius={0.05} smoothness={4} position={[0, 0.02, 0.28]}>
            <Surface color="#efe6d5" roughness={0.98} />
          </RoundedBox>
        </group>
      );
    case "rucksack":
      return (
        <group>
          <RoundedBox args={[0.9, 1.15, 0.5]} radius={0.14} smoothness={5} castShadow receiveShadow>
            <Surface color={colour} roughness={0.9} />
          </RoundedBox>
          <RoundedBox
            args={[0.94, 0.4, 0.54]}
            radius={0.12}
            smoothness={4}
            position={[0, 0.36, 0.01]}
            castShadow
          >
            <Surface color={colour} roughness={0.75} />
          </RoundedBox>
          {[-0.22, 0.22].map((x) => (
            <mesh key={x} castShadow position={[x, 0.12, 0.28]}>
              <boxGeometry args={[0.08, 0.5, 0.03]} />
              <Surface color="#3f3a33" roughness={0.7} />
            </mesh>
          ))}
        </group>
      );
    case "stool":
      return (
        <group>
          <RoundedBox
            args={[1.1, 0.1, 0.66]}
            radius={0.03}
            smoothness={4}
            position={[0, 0.42, 0]}
            castShadow
            receiveShadow
          >
            <Surface color={colour} roughness={0.95} />
          </RoundedBox>
          {[
            [-0.44, -0.24],
            [0.44, -0.24],
            [-0.44, 0.24],
            [0.44, 0.24],
          ].map(([x, z]) => (
            <mesh
              key={`${x}-${z}`}
              castShadow
              position={[x, -0.1, z]}
              rotation={[z > 0 ? -0.16 : 0.16, 0, x > 0 ? 0.14 : -0.14]}
            >
              <cylinderGeometry args={[0.045, 0.055, 1.02, 16]} />
              <Surface color="#b08a5a" roughness={0.6} />
            </mesh>
          ))}
        </group>
      );
    case "cup":
      return (
        <group>
          <mesh castShadow>
            <cylinderGeometry args={[0.32, 0.24, 0.62, 48, 1, true]} />
            <Surface color={colour} metalness={0.2} roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[0.24, 48]} />
            <Surface color={colour} metalness={0.2} roughness={0.4} />
          </mesh>
        </group>
      );
    default:
      return (
        <RoundedBox args={[1, 1, 1]} radius={0.08} smoothness={4} castShadow>
          <Surface color={colour} />
        </RoundedBox>
      );
  }
}
