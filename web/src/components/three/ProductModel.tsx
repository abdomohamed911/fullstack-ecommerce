import { useMemo } from "react";
import * as THREE from "three";
import type { ArtKey } from "../../data/catalogue";

interface ModelProps {
  art: ArtKey;
  colour: string;
}

const STEEL = "#d7dde1";
const OAK = "#b08a5a";
const LEATHER = "#6b4a33";
const BRASS = "#b08d57";
const LINEN = "#efe6d5";

/** Surface recipes so each family reads as its material: metal, wood, wool, enamel. */
function Surface({
  color,
  metalness = 0.08,
  roughness = 0.72,
  envMapIntensity = 1.6,
}: {
  color: string;
  metalness?: number;
  roughness?: number;
  envMapIntensity?: number;
}) {
  return (
    <meshStandardMaterial
      color={color}
      metalness={metalness}
      roughness={roughness}
      envMapIntensity={envMapIntensity}
    />
  );
}

/** A closed 2D outline from a list of points, with optional holes. */
function outline(points: Array<[number, number]>, holes: Array<Array<[number, number]>> = []) {
  const shape = new THREE.Shape();
  points.forEach(([x, y], index) => {
    if (index === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  });
  shape.closePath();
  for (const hole of holes) {
    const path = new THREE.Path();
    hole.forEach(([x, y], index) => {
      if (index === 0) path.moveTo(x, y);
      else path.lineTo(x, y);
    });
    path.closePath();
    shape.holes.push(path);
  }
  return shape;
}

/** A rounded rectangle outline, for boards, mats and panels. */
function roundedRect(width: number, height: number, radius: number) {
  const w = width / 2;
  const h = height / 2;
  const r = Math.min(radius, w, h);
  const shape = new THREE.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  return shape;
}

function circleHole(cx: number, cy: number, radius: number) {
  const path = new THREE.Path();
  path.absarc(cx, cy, radius, 0, Math.PI * 2, true);
  return path;
}

/** A 2D outline extruded into a solid, centred on its own depth. */
function Slab({
  shape,
  depth,
  bevel = 0.012,
  colour,
  metalness,
  roughness,
  envMapIntensity,
  position,
  rotation,
}: {
  shape: THREE.Shape;
  depth: number;
  bevel?: number;
  colour: string;
  metalness?: number;
  roughness?: number;
  envMapIntensity?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
}) {
  return (
    <mesh castShadow receiveShadow position={position} rotation={rotation}>
      <extrudeGeometry
        args={[
          shape,
          {
            depth,
            bevelEnabled: bevel > 0,
            bevelThickness: bevel,
            bevelSize: bevel,
            bevelSegments: 2,
            curveSegments: 24,
          },
        ]}
      />
      <Surface color={colour} metalness={metalness} roughness={roughness} envMapIntensity={envMapIntensity} />
    </mesh>
  );
}

/** A turned solid of revolution from a profile of [radius, height] pairs. */
function Turned({
  profile,
  colour,
  metalness,
  roughness,
  position,
  rotation,
  scale,
}: {
  profile: Array<[number, number]>;
  colour: string;
  metalness?: number;
  roughness?: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}) {
  const points = useMemo(() => profile.map(([r, y]) => new THREE.Vector2(r, y)), [profile]);
  return (
    <mesh castShadow receiveShadow position={position} rotation={rotation} scale={scale}>
      <latheGeometry args={[points, 64]} />
      <Surface color={colour} metalness={metalness} roughness={roughness} />
    </mesh>
  );
}

function Knife({ colour }: { colour: string }) {
  // Side silhouette of a chef's knife: straight spine, curved belly to a fine
  // tip, a heel that steps down, a bolster, then a tapered handle with a
  // rounded butt. Extruded with a small bevel so the profile reads in a still.
  const blade = useMemo(
    () =>
      outline([
        [-1.5, 0.06],
        [-1.42, 0.115],
        [-1.2, 0.172],
        [-0.62, 0.19],
        [-0.12, 0.19],
        [-0.02, 0.175],
        [-0.02, -0.16],
        [-0.18, -0.172],
        [-0.6, -0.16],
        [-1.02, -0.075],
        [-1.24, -0.03],
        [-1.42, 0.02],
      ]),
    [],
  );
  const handle = useMemo(
    () =>
      outline([
        [0.09, 0.145],
        [0.56, 0.128],
        [0.78, 0.105],
        [0.86, 0.055],
        [0.86, -0.055],
        [0.78, -0.105],
        [0.56, -0.128],
        [0.09, -0.145],
      ]),
    [],
  );
  const scale = useMemo(
    () =>
      outline([
        [0.09, 0.145],
        [0.56, 0.128],
        [0.78, 0.105],
        [0.86, 0.055],
        [0.86, -0.055],
        [0.78, -0.105],
        [0.56, -0.128],
        [0.09, -0.145],
      ]),
    [],
  );
  return (
    <group rotation={[0.14, -0.12, 0.05]} scale={0.72} position={[0.2, 0.02, 0]}>
      {/* Blade: steel at a metalness the environment can actually light. */}
      <Slab shape={blade} depth={0.03} bevel={0.009} colour={STEEL} metalness={0.86} roughness={0.3} />
      {/* Bolster: a steel collar spanning the handle thickness, so nothing floats. */}
      <mesh castShadow position={[0.045, 0.0, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.163, 0.163, 0.19, 32]} />
        <Surface color="#c2c9ce" metalness={0.86} roughness={0.3} />
      </mesh>
      {/* Tang: a bright steel core the two scales sit either side of. */}
      <Slab
        shape={handle}
        depth={0.03}
        bevel={0.004}
        colour="#c9d0d5"
        metalness={0.84}
        roughness={0.32}
        position={[0, 0, 0]}
      />
      {/* Two scale halves, each with real thickness and rounded long edges. */}
      {[0.072, -0.072].map((z) => (
        <Slab
          key={z}
          shape={scale}
          depth={0.062}
          bevel={0.022}
          colour={colour}
          metalness={0.05}
          roughness={0.62}
          position={[0, 0, z]}
        />
      ))}
      {/* Rounded butt cap, so the handle ends in a curve rather than a cut edge. */}
      <mesh castShadow position={[0.858, 0, 0]} scale={[0.55, 1, 1.5]}>
        <sphereGeometry args={[0.062, 24, 24]} />
        <Surface color={colour} metalness={0.05} roughness={0.62} />
      </mesh>
      {/* Three pins through the scales. */}
      {[0.2, 0.45, 0.7].map((x) => (
        <mesh key={x} castShadow position={[x, 0.02, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.019, 0.019, 0.235, 20]} />
          <Surface color="#d7dde1" metalness={0.86} roughness={0.28} />
        </mesh>
      ))}
    </group>
  );
}

function Skillet({ colour }: { colour: string }) {
  const body = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.5, 0.0],
      [0.6, 0.05],
      [0.635, 0.14],
      [0.635, 0.22],
      [0.585, 0.235],
      [0.565, 0.15],
      [0.5, 0.07],
      [0.0, 0.07],
    ],
    [],
  );
  return (
    <group rotation={[0.2, -0.35, 0]} scale={1.15}>
      <Turned profile={body} colour={colour} metalness={0.42} roughness={0.52} position={[0, -0.12, 0]} />
      {/* Handle starts inside the wall so the two parts are one piece. */}
      <mesh castShadow position={[0.98, 0.04, 0]} rotation={[0, 0, Math.PI / 2 - 0.12]}>
        <cylinderGeometry args={[0.052, 0.085, 0.78, 24]} />
        <Surface color={colour} metalness={0.42} roughness={0.52} />
      </mesh>
      <mesh castShadow position={[1.36, 0.14, 0]} rotation={[0, 0, 0.06]}>
        <torusGeometry args={[0.075, 0.028, 14, 28]} />
        <Surface color={colour} metalness={0.42} roughness={0.52} />
      </mesh>
      {[-0.35, 0.35].map((z) => (
        <mesh key={z} position={[0.6, 0.06, z]} rotation={[0, 0, 0.4]}>
          <boxGeometry args={[0.14, 0.05, 0.16]} />
          <Surface color={colour} metalness={0.42} roughness={0.52} />
        </mesh>
      ))}
    </group>
  );
}

function PourOver({ colour }: { colour: string }) {
  const carafe = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.3, 0.0],
      [0.34, 0.06],
      [0.33, 0.3],
      [0.22, 0.52],
      [0.17, 0.62],
      [0.2, 0.66],
      [0.19, 0.68],
      [0.15, 0.66],
      [0.13, 0.55],
      [0.0, 0.55],
    ],
    [],
  );
  const dripper = useMemo<Array<[number, number]>>(
    () => [
      [0.08, 0.0],
      [0.32, 0.34],
      [0.34, 0.36],
      [0.3, 0.38],
      [0.06, 0.06],
    ],
    [],
  );
  return (
    <group rotation={[0.05, -0.3, 0]} scale={1.0} position={[0, -0.2, 0]}>
      <group position={[-0.3, 0, 0.05]}>
        <Turned profile={carafe} colour={colour} metalness={0.08} roughness={0.3} />
        <mesh castShadow position={[0.26, 0.4, 0]} rotation={[Math.PI / 2, 0, -0.35]}>
          <torusGeometry args={[0.16, 0.035, 14, 32, Math.PI * 1.25]} />
          <Surface color={colour} metalness={0.08} roughness={0.3} />
        </mesh>
      </group>
      <group position={[0.52, 0, 0.05]} scale={1.05}>
        <Turned profile={dripper} colour={colour} metalness={0.08} roughness={0.32} />
        <mesh castShadow position={[0, 0.36, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.33, 0.022, 12, 48]} />
          <Surface color={colour} metalness={0.08} roughness={0.32} />
        </mesh>
        <mesh castShadow position={[0.36, 0.22, 0]} rotation={[0, 0, -0.5]}>
          <boxGeometry args={[0.16, 0.035, 0.09]} />
          <Surface color={colour} metalness={0.08} roughness={0.32} />
        </mesh>
      </group>
    </group>
  );
}

function Board({ colour }: { colour: string }) {
  const shape = useMemo(() => {
    const board = roundedRect(1.5, 1.0, 0.09);
    board.holes.push(circleHole(0.56, 0.3, 0.07));
    return board;
  }, []);
  const juice = useMemo(() => {
    const groove = roundedRect(1.22, 0.72, 0.07);
    groove.holes.push(roundedRect(1.12, 0.62, 0.06));
    return groove;
  }, []);
  return (
    <group rotation={[-0.55, 0.28, 0.04]} scale={1.1}>
      <Slab shape={shape} depth={0.075} bevel={0.012} colour={colour} metalness={0.02} roughness={0.6} />
      <Slab
        shape={juice}
        depth={0.012}
        bevel={0.004}
        colour="#3d2a1c"
        roughness={0.9}
        position={[0, -0.03, 0.048]}
      />
    </group>
  );
}

function Mug({ colour }: { colour: string }) {
  // Built to a real 350 ml enamel camp mug (Falcon: 8 cm tall, 8 cm across the
  // rim, 8 cm at the base). At this scene's scale 1 cm is 0.075 units, so the
  // mug is 0.6 tall with a 0.30 radius, a 2 mm wall (0.016), a rolled rim that
  // stands 0.007 proud, and a flat strap handle 1 cm wide standing 3 cm off the
  // body. The body is one lathe, so the inside is the same enamel as the
  // outside; only the rolled rim carries a dark band.
  const body = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.295, 0.0],
      [0.298, 0.04],
      [0.302, 0.55],
      [0.302, 0.583],
      [0.296, 0.598],
      [0.286, 0.598],
      [0.284, 0.582],
      [0.286, 0.06],
      [0.284, 0.03],
      [0.0, 0.03],
    ],
    [],
  );
  const handle = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.298, 0.4, 0),
      new THREE.Vector3(0.45, 0.37, 0),
      new THREE.Vector3(0.52, 0.29, 0),
      new THREE.Vector3(0.45, 0.21, 0),
      new THREE.Vector3(0.298, 0.16, 0),
    ]);
    return new THREE.TubeGeometry(curve, 48, 0.011, 10, false);
  }, []);
  return (
    <group rotation={[0.26, -0.5, 0]} position={[0, -0.44, 0]} scale={1.15}>
      <Turned profile={body} colour={colour} metalness={0.05} roughness={0.34} />
      {/* The strap is a tube flattened across the mug, so it reads as 1 cm of
          flat enamel strap rather than wire. */}
      <mesh castShadow geometry={handle} scale={[1, 1, 3.4]}>
        <Surface color={colour} metalness={0.05} roughness={0.34} />
      </mesh>
      {/* Exposed steel edge of the rolled rim: a thin dark band on the rim only. */}
      <mesh castShadow position={[0, 0.599, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.293, 0.007, 20, 96]} />
        <Surface color="#3b3d40" metalness={0.4} roughness={0.4} />
      </mesh>
    </group>
  );
}
function Towels({ colour }: { colour: string }) {
  // A folded stack: each towel rolls over at the front, with a woven hem band
  // and a fringe, so the layers read as cloth rather than slabs.
  const panel = useMemo(() => roundedRect(1.26, 0.66, 0.06), []);
  return (
    <group rotation={[-0.42, 0.3, 0]} scale={1.08}>
      {[0, 1, 2].map((layer) => (
        <group key={layer} position={[0, -0.18 + layer * 0.1, 0]} rotation={[0, layer * 0.05 - 0.02, 0]}>
          <Slab shape={panel} depth={0.085} bevel={0.035} colour={colour} roughness={0.98} position={[0, 0, 0]} rotation={[-Math.PI / 2, 0, 0]} />
          {/* Rounded fold at the front edge. */}
          <mesh castShadow position={[0, 0, 0.32]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.043, 0.043, 1.24, 20]} />
            <Surface color={colour} roughness={0.98} />
          </mesh>
          {/* Hem band just behind the fold. */}
          <mesh position={[0, 0.046, 0.2]}>
            <boxGeometry args={[1.24, 0.012, 0.07]} />
            <Surface color={LINEN} roughness={0.95} />
          </mesh>
          {Array.from({ length: 11 }).map((_, i) => (
            <mesh key={i} position={[-0.56 + i * 0.112, -0.004, 0.355]}>
              <boxGeometry args={[0.016, 0.07, 0.05]} />
              <Surface color={colour} roughness={0.98} />
            </mesh>
          ))}
        </group>
      ))}
    </group>
  );
}

function Riser({ colour }: { colour: string }) {
  // A monitor riser: one top panel with two side panels joined underneath it,
  // each set in slightly from the ends so the top reads as a lip.
  const top = useMemo(() => roundedRect(1.56, 0.68, 0.06), []);
  const leg = useMemo(
    () =>
      outline([
        [-0.1, 0],
        [0.1, 0],
        [0.14, -0.5],
        [-0.14, -0.5],
      ]),
    [],
  );
  return (
    <group rotation={[-0.1, -0.26, 0]} scale={1.05} position={[0, 0.06, 0]}>
      <Slab
        shape={top}
        depth={0.09}
        bevel={0.01}
        colour={colour}
        metalness={0.02}
        roughness={0.52}
        position={[0, 0.24, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      />
      {[-0.62, 0.62].map((x) => (
        <Slab
          key={x}
          shape={leg}
          depth={0.56}
          bevel={0.012}
          colour={colour}
          metalness={0.02}
          roughness={0.55}
          position={[x, 0.19, -0.28]}
        />
      ))}
      <mesh position={[0, 0.3, -0.3]}>
        <boxGeometry args={[1.46, 0.055, 0.045]} />
        <Surface color={colour} metalness={0.02} roughness={0.55} />
      </mesh>
    </group>
  );
}
function Lamp({ colour }: { colour: string }) {
  const base = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.34, 0.0],
      [0.34, 0.04],
      [0.14, 0.09],
      [0.0, 0.09],
    ],
    [],
  );
  const shade = useMemo<Array<[number, number]>>(
    () => [
      [0.05, 0.34],
      [0.3, 0.02],
      [0.285, 0.0],
      [0.03, 0.31],
    ],
    [],
  );
  return (
    <group rotation={[0.06, -0.38, 0]} position={[0, -0.36, 0]} scale={1.05}>
      <Turned profile={base} colour={colour} metalness={0.8} roughness={0.32} />
      <mesh castShadow position={[0, 0.38, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.62, 20]} />
        <Surface color={colour} metalness={0.8} roughness={0.32} />
      </mesh>
      <mesh castShadow position={[0, 0.7, 0]}>
        <sphereGeometry args={[0.055, 20, 20]} />
        <Surface color={colour} metalness={0.8} roughness={0.32} />
      </mesh>
      <group position={[0, 0.6, 0]} rotation={[0.18, 0, 0.06]}>
        <Turned profile={shade} colour={colour} metalness={0.6} roughness={0.4} />
        <mesh position={[0, 0.05, 0]}>
          <sphereGeometry args={[0.09, 20, 20]} />
          <meshStandardMaterial color="#fff2cf" emissive="#ffd98a" emissiveIntensity={1.6} />
        </mesh>
      </group>
    </group>
  );
}

function Notebook({ colour }: { colour: string }) {
  const cover = useMemo(() => roundedRect(0.8, 1.08, 0.03), []);
  return (
    <group rotation={[-1.28, 0.06, 0.12]} scale={1.05}>
      <Slab shape={cover} depth={0.09} bevel={0.008} colour={colour} roughness={0.7} />
      <Slab
        shape={roundedRect(0.74, 1.02, 0.02)}
        depth={0.075}
        bevel={0.004}
        colour="#f4efe3"
        roughness={0.95}
        position={[0.03, 0, 0.012]}
      />
      <Slab
        shape={roundedRect(0.8, 1.08, 0.03)}
        depth={0.012}
        bevel={0.004}
        colour={colour}
        roughness={0.7}
        position={[0, 0, 0.092]}
      />
      <mesh position={[0.26, 0, 0.05]}>
        <boxGeometry args={[0.035, 1.1, 0.12]} />
        <Surface color="#2a2a2e" roughness={0.8} />
      </mesh>
      <mesh position={[-0.37, 0, 0.05]}>
        <boxGeometry args={[0.05, 1.06, 0.12]} />
        <Surface color={colour} roughness={0.6} />
      </mesh>
    </group>
  );
}

function DeskMat({ colour }: { colour: string }) {
  const mat = useMemo(() => roundedRect(1.6, 0.98, 0.06), []);
  const stitch = useMemo(() => {
    const frame = roundedRect(1.52, 0.9, 0.05);
    frame.holes.push(roundedRect(1.5, 0.88, 0.045));
    return frame;
  }, []);
  return (
    <group rotation={[-0.8, 0.14, 0]} scale={1.05}>
      <Slab shape={mat} depth={0.05} bevel={0.014} colour={colour} roughness={0.98} />
      <Slab
        shape={stitch}
        depth={0.01}
        bevel={0.003}
        colour={LINEN}
        roughness={0.95}
        position={[0, 0, 0.064]}
      />
      {/* A corner lifted off the desk. */}
      <mesh position={[0.66, 0.4, 0.02]} rotation={[0.5, -0.35, 0.2]}>
        <boxGeometry args={[0.26, 0.05, 0.2]} />
        <Surface color={colour} roughness={0.98} />
      </mesh>
    </group>
  );
}

function Pencil({ colour }: { colour: string }) {
  return (
    <group rotation={[0.1, -0.2, Math.PI / 2 - 0.08]} scale={1.05}>
      <mesh castShadow>
        <cylinderGeometry args={[0.052, 0.052, 1.0, 6]} />
        <Surface color={colour} metalness={0.55} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0, 0.57, 0]}>
        <coneGeometry args={[0.052, 0.16, 6]} />
        <Surface color="#e3d6bd" metalness={0.02} roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0, 0.655, 0]}>
        <coneGeometry args={[0.016, 0.05, 12]} />
        <Surface color="#2b2b2e" metalness={0.4} roughness={0.5} />
      </mesh>
      <mesh castShadow position={[0, -0.56, 0]}>
        <cylinderGeometry args={[0.054, 0.054, 0.12, 24]} />
        <Surface color={BRASS} metalness={0.9} roughness={0.28} />
      </mesh>
      <mesh castShadow position={[0, -0.65, 0]}>
        <cylinderGeometry args={[0.05, 0.048, 0.07, 24]} />
        <Surface color="#e8d6b8" roughness={0.85} />
      </mesh>
    </group>
  );
}

function Tote({ colour }: { colour: string }) {
  // A flat canvas tote: a tapered body, a folded hem along the opening and two
  // leather handles whose ends are stitched into that hem.
  const body = useMemo(
    () =>
      outline([
        [-0.52, -0.44],
        [0.52, -0.44],
        [0.58, 0.4],
        [-0.58, 0.4],
      ]),
    [],
  );
  return (
    <group rotation={[0.06, -0.36, 0]} scale={0.82} position={[0, -0.12, 0]}>
      <Slab shape={body} depth={0.3} bevel={0.02} colour={colour} roughness={0.88} position={[0, 0, -0.15]} />
      {/* Folded hem along the opening. */}
      <mesh castShadow position={[0, 0.4, -0.15]}>
        <boxGeometry args={[1.13, 0.07, 0.32]} />
        <Surface color={colour} roughness={0.92} />
      </mesh>
      {/* Handles: two arcs, each end buried in the hem. */}
      {[-0.26, 0.26].map((x) => (
        <mesh key={x} castShadow position={[x, 0.42, -0.15]}>
          <torusGeometry args={[0.2, 0.032, 14, 32, Math.PI]} />
          <Surface color={LEATHER} roughness={0.55} />
        </mesh>
      ))}
      {/* Stitched leather patch on the front. */}
      <mesh position={[0, 0.03, 0.152]}>
        <boxGeometry args={[0.3, 0.16, 0.012]} />
        <Surface color={LEATHER} roughness={0.5} />
      </mesh>
    </group>
  );
}
function Wallet({ colour }: { colour: string }) {
  // A closed bifold: a back panel, a front panel set in from it, a card in the
  // top slot and a soft fold down the left edge, so it reads as a wallet.
  return (
    <group rotation={[0.14, 0.44, 0]} scale={1.0} position={[0, -0.02, 0]}>
      <Slab
        shape={roundedRect(0.94, 0.64, 0.05)}
        depth={0.06}
        bevel={0.012}
        colour={colour}
        roughness={0.45}
        position={[0, 0, -0.05]}
      />
      <mesh position={[0.03, 0.31, 0.019]}>
        <boxGeometry args={[0.56, 0.16, 0.008]} />
        <Surface color="#e6dcc6" roughness={0.7} />
      </mesh>
      <Slab
        shape={roundedRect(0.86, 0.58, 0.045)}
        depth={0.05}
        bevel={0.01}
        colour={colour}
        roughness={0.42}
        position={[0.03, -0.01, 0.03]}
      />
      {/* Fold: a soft roll down the left edge. */}
      <mesh castShadow position={[-0.45, -0.01, 0.015]}>
        <cylinderGeometry args={[0.05, 0.05, 0.6, 20]} />
        <Surface color={colour} roughness={0.42} />
      </mesh>
      {/* Stitched edge inset on the front panel. */}
      <mesh position={[0.03, 0.245, 0.082]}>
        <boxGeometry args={[0.78, 0.012, 0.004]} />
        <Surface color="#8d7a63" roughness={0.8} />
      </mesh>
      <mesh position={[0.03, -0.27, 0.082]}>
        <boxGeometry args={[0.78, 0.012, 0.004]} />
        <Surface color="#8d7a63" roughness={0.8} />
      </mesh>
      <mesh position={[0.35, -0.13, 0.086]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.045, 0.045, 0.008, 20]} />
        <Surface color="#8d9297" metalness={0.7} roughness={0.35} />
      </mesh>
    </group>
  );
}
function Duffel({ colour }: { colour: string }) {
  return (
    <group rotation={[0.08, -0.3, 0]} scale={1.0}>
      <mesh castShadow receiveShadow rotation={[0, 0, Math.PI / 2]}>
        <capsuleGeometry args={[0.33, 0.9, 16, 36]} />
        <Surface color={colour} roughness={0.86} />
      </mesh>
      {[-0.45, 0.45].map((x) => (
        <mesh key={x} castShadow position={[x, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.345, 0.345, 0.09, 36]} />
          <Surface color={LEATHER} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, 0.31, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.018, 0.018, 0.98, 12]} />
        <Surface color="#2a2a2e" roughness={0.7} />
      </mesh>
      <mesh position={[0.3, 0.33, 0.06]}>
        <boxGeometry args={[0.05, 0.02, 0.12]} />
        <Surface color="#8d9297" metalness={0.7} roughness={0.35} />
      </mesh>
      {[-0.26, 0.26].map((x) => (
        <mesh key={x} castShadow position={[x, 0.31, 0]}>
          <torusGeometry args={[0.2, 0.026, 12, 28, Math.PI]} />
          <Surface color={LEATHER} roughness={0.55} />
        </mesh>
      ))}
      {[-0.26, 0.26].map((x) => (
        <mesh key={`grip-${x}`} position={[x, 0.28, 0]}>
          <boxGeometry args={[0.09, 0.09, 0.07]} />
          <Surface color={LEATHER} roughness={0.55} />
        </mesh>
      ))}
      {[-0.18, 0.18].map((x) => (
        <mesh key={`band-${x}`} position={[x, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[0.34, 0.022, 10, 40]} />
          <Surface color={LEATHER} roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, -0.05, 0.31]}>
        <boxGeometry args={[0.26, 0.14, 0.03]} />
        <Surface color={LEATHER} roughness={0.6} />
      </mesh>
    </group>
  );
}

function Blanket({ colour }: { colour: string }) {
  // Three folded layers with staggered edges, the top one rolling over the
  // front, a piece hanging down over the edge, a woven band and a fringe.
  const panel = useMemo(() => roundedRect(1.42, 0.98, 0.07), []);
  return (
    <group rotation={[-0.34, 0.3, 0]} scale={0.86}>
      {[0, 1, 2].map((layer) => (
        <Slab
          key={layer}
          shape={panel}
          depth={0.09}
          bevel={0.045}
          colour={colour}
          roughness={0.98}
          position={[0, -0.26 + layer * 0.12, layer * 0.015]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      ))}
      {/* Top layer rolling over the front edge. */}
      <mesh castShadow position={[0, 0.0, 0.49]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.052, 0.052, 1.4, 22]} />
        <Surface color={colour} roughness={0.98} />
      </mesh>
      {/* A folded end hanging down over the edge. */}
      <mesh castShadow position={[0.3, -0.1, 0.52]} rotation={[0.18, 0, 0.05]}>
        <boxGeometry args={[0.74, 0.3, 0.07]} />
        <Surface color={colour} roughness={0.98} />
      </mesh>
      {/* Woven edge band on the top fold. */}
      <mesh position={[0, 0.02, 0.42]}>
        <boxGeometry args={[1.4, 0.014, 0.1]} />
        <Surface color={LINEN} roughness={0.95} />
      </mesh>
      {[-0.36, 0.36].map((x) => (
        <mesh key={x} position={[x, 0.01, 0]}>
          <boxGeometry args={[0.085, 0.012, 0.96]} />
          <Surface color={LINEN} roughness={0.95} />
        </mesh>
      ))}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-0.6 + i * 0.11, -0.05, 0.56]}>
          <boxGeometry args={[0.017, 0.09, 0.05]} />
          <Surface color={colour} roughness={0.98} />
        </mesh>
      ))}
    </group>
  );
}

function Rucksack({ colour }: { colour: string }) {
  // A canvas pack: the body is centred on z by its own offset, so the front
  // pocket, the compression strap and the shoulder straps all sit on real faces.
  const body = useMemo(() => roundedRect(0.82, 1.0, 0.2), []);
  return (
    <group rotation={[0.04, -0.3, 0]} scale={1.02} position={[0, -0.02, 0]}>
      <Slab shape={body} depth={0.44} bevel={0.05} colour={colour} roughness={0.9} position={[0, 0, -0.22]} />
      <Slab
        shape={roundedRect(0.84, 0.42, 0.17)}
        depth={0.46}
        bevel={0.04}
        colour={colour}
        roughness={0.78}
        position={[0, 0.32, -0.23]}
      />
      {/* Front pocket, sitting on the front face. */}
      <Slab
        shape={roundedRect(0.58, 0.4, 0.12)}
        depth={0.1}
        bevel={0.02}
        colour={colour}
        roughness={0.85}
        position={[0, -0.24, 0.2]}
      />
      <mesh position={[0, -0.1, 0.31]}>
        <boxGeometry args={[0.12, 0.2, 0.02]} />
        <Surface color={LEATHER} roughness={0.6} />
      </mesh>
      {/* Compression strap across the front. */}
      <mesh position={[0, 0.06, 0.315]}>
        <boxGeometry args={[0.74, 0.06, 0.02]} />
        <Surface color={LEATHER} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.06, 0.33]}>
        <boxGeometry args={[0.1, 0.09, 0.02]} />
        <Surface color="#8d9297" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh position={[0, -0.02, 0.33]}>
        <boxGeometry args={[0.1, 0.06, 0.02]} />
        <Surface color="#8d9297" metalness={0.7} roughness={0.35} />
      </mesh>
      {/* Haul handle, rising off the top face. */}
      <mesh castShadow position={[0, 0.5, -0.05]}>
        <torusGeometry args={[0.1, 0.022, 12, 24, Math.PI]} />
        <Surface color={LEATHER} roughness={0.6} />
      </mesh>
      {/* Shoulder straps, both ends stitched into the back panel. */}
      {[-0.2, 0.2].map((x) => (
        <group key={x}>
          <mesh castShadow position={[x, 0.14, -0.29]} rotation={[0.03, 0, x > 0 ? -0.04 : 0.04]}>
            <boxGeometry args={[0.11, 0.46, 0.05]} />
            <Surface color={LEATHER} roughness={0.6} />
          </mesh>
          <mesh castShadow position={[x, 0.36, -0.24]}>
            <boxGeometry args={[0.11, 0.12, 0.1]} />
            <Surface color={LEATHER} roughness={0.6} />
          </mesh>
          <mesh castShadow position={[x, -0.24, -0.29]} rotation={[0.16, 0, x > 0 ? -0.05 : 0.05]}>
            <boxGeometry args={[0.1, 0.26, 0.05]} />
            <Surface color={LEATHER} roughness={0.6} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
function Stool({ colour }: { colour: string }) {
  const seat = useMemo(() => roundedRect(1.1, 0.62, 0.1), []);
  const legs: Array<[number, number, number]> = [
    [-0.42, -0.2, 0.16],
    [0.42, -0.2, -0.16],
    [-0.42, 0.2, -0.16],
    [0.42, 0.2, 0.16],
  ];
  return (
    <group rotation={[0.1, -0.35, 0]} scale={1.0}>
      <Slab
        shape={seat}
        depth={0.07}
        bevel={0.015}
        colour={colour}
        roughness={0.95}
        position={[0, 0.42, 0]}
        rotation={[Math.PI / 2, 0, 0]}
      />
      {legs.map(([x, z, tilt]) => (
        <mesh
          key={`${x}-${z}`}
          castShadow
          position={[x, -0.08, z]}
          rotation={[z > 0 ? -tilt : tilt, 0, x > 0 ? -0.14 : 0.14]}
        >
          <cylinderGeometry args={[0.038, 0.05, 1.02, 16]} />
          <Surface color={OAK} roughness={0.6} />
        </mesh>
      ))}
      {[-0.2, 0.2].map((z) => (
        <mesh key={`stretcher-${z}`} position={[0, -0.2, z * 1.3]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.022, 0.022, 0.86, 12]} />
          <Surface color={OAK} roughness={0.6} />
        </mesh>
      ))}
    </group>
  );
}

function Cup({ colour }: { colour: string }) {
  const body = useMemo<Array<[number, number]>>(
    () => [
      [0.0, 0.0],
      [0.24, 0.0],
      [0.29, 0.06],
      [0.32, 0.66],
      [0.29, 0.66],
      [0.26, 0.1],
      [0.0, 0.1],
    ],
    [],
  );
  return (
    <group rotation={[0.05, -0.42, 0]} position={[0, -0.34, 0]} scale={1.1}>
      <Turned profile={body} colour={colour} metalness={0.22} roughness={0.28} />
      <mesh castShadow position={[0.28, 0.4, 0]} rotation={[0, 0, -0.3]}>
        <torusGeometry args={[0.19, 0.03, 14, 28, Math.PI * 1.5]} />
        <Surface color={colour} metalness={0.22} roughness={0.28} />
      </mesh>
      <mesh position={[0, 0.665, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.26, 0.29, 48]} />
        <Surface color={colour} metalness={0.25} roughness={0.3} />
      </mesh>
    </group>
  );
}

/**
 * Every product is a real profile: outlines extruded into solids and turned
 * profiles revolved into vessels, rather than boxes and cylinders. Parts meet
 * each other so nothing floats, and only the body takes the chosen colour.
 */
export function ProductModel({ art, colour }: ModelProps) {
  switch (art) {
    case "knife":
      return <Knife colour={colour} />;
    case "skillet":
      return <Skillet colour={colour} />;
    case "pourOver":
      return <PourOver colour={colour} />;
    case "board":
      return <Board colour={colour} />;
    case "mug":
      return <Mug colour={colour} />;
    case "towel":
      return <Towels colour={colour} />;
    case "riser":
      return <Riser colour={colour} />;
    case "lamp":
      return <Lamp colour={colour} />;
    case "notebook":
      return <Notebook colour={colour} />;
    case "mat":
      return <DeskMat colour={colour} />;
    case "pencil":
      return <Pencil colour={colour} />;
    case "tote":
      return <Tote colour={colour} />;
    case "wallet":
      return <Wallet colour={colour} />;
    case "duffel":
      return <Duffel colour={colour} />;
    case "blanket":
      return <Blanket colour={colour} />;
    case "rucksack":
      return <Rucksack colour={colour} />;
    case "stool":
      return <Stool colour={colour} />;
    case "cup":
      return <Cup colour={colour} />;
    default:
      return (
        <mesh castShadow>
          <boxGeometry args={[1, 1, 1]} />
          <Surface color={colour} />
        </mesh>
      );
  }
}
