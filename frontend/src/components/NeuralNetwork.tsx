// frontend/src/components/NeuralNetwork.tsx
import React, { useRef, useMemo, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

interface Node {
  pos: THREE.Vector3;
  vel: THREE.Vector3;
  originalPos: THREE.Vector3;
}

interface PulseSignal {
  start: number;
  end: number;
  progress: number;
  speed: number;
}

interface NeuralNetworkProps {
  particleCount?: number;
  proximityThreshold?: number;
  pointColor?: string;
  lineColor?: string;
  pulseColor?: string;
  pulseCount?: number;
  interactive?: boolean;
  reducedMotion?: boolean;
}

const MOUSE_INFLUENCE_RADIUS = 5.5;
const MOUSE_GRAVITY = 0.08;

function seededValue(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

export const NeuralNetwork: React.FC<NeuralNetworkProps> = ({
  particleCount,
  proximityThreshold,
  pointColor = '#ffffff',
  lineColor = '#52525b',
  pulseColor = '#ffffff',
  pulseCount,
  interactive = true,
  reducedMotion = false
}) => {
  const pointsRef = useRef<THREE.Points>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const pulsesRef = useRef<THREE.Points>(null);
  const groupRef = useRef<THREE.Group>(null);
  const { viewport } = useThree();

  const isMobile = useMemo(() => typeof window !== 'undefined' && window.innerWidth < 768, []);

  const PARTICLE_COUNT = useMemo(() => particleCount || (isMobile ? 40 : 85), [particleCount, isMobile]);
  const PROXIMITY_THRESHOLD = useMemo(() => proximityThreshold || (isMobile ? 3.8 : 3.4), [proximityThreshold, isMobile]);
  const maxLineConnections = useMemo(() => (isMobile ? 120 : 260), [isMobile]);
  const PULSE_COUNT = useMemo(() => pulseCount || (isMobile ? 12 : 22), [pulseCount, isMobile]);

  const mouse3D = useRef(new THREE.Vector3());
  const forceDirection = useRef(new THREE.Vector3());
  const tempPulseVector = useRef(new THREE.Vector3());
  const nodesRef = useRef<Node[]>([]);
  const pulsesDataRef = useRef<PulseSignal[]>([]);

  const initialPointsPositions = useMemo(() => {
    const arr = new Float32Array(PARTICLE_COUNT * 3);
    const boundaryX = viewport.width * 0.95;
    const boundaryY = viewport.height * 0.95;
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      arr[i * 3] = (seededValue(i * 3 + 1) - 0.5) * boundaryX;
      arr[i * 3 + 1] = (seededValue(i * 3 + 2) - 0.5) * boundaryY;
      arr[i * 3 + 2] = (seededValue(i * 3 + 3) - 0.5) * 3;
    }
    return arr;
  }, [PARTICLE_COUNT, viewport.width, viewport.height]);

  const initialLinePositions = useMemo(() => new Float32Array(maxLineConnections * 2 * 3), [maxLineConnections]);
  const initialPulsePositions = useMemo(() => new Float32Array(PULSE_COUNT * 3), [PULSE_COUNT]);

  useEffect(() => {
    const boundaryX = viewport.width * 0.95;
    const boundaryY = viewport.height * 0.95;
    const nextNodes: Node[] = [];
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const pos = new THREE.Vector3(
        (seededValue(i * 3 + 1) - 0.5) * boundaryX,
        (seededValue(i * 3 + 2) - 0.5) * boundaryY,
        (seededValue(i * 3 + 3) - 0.5) * 3
      );
      const vel = new THREE.Vector3(
        (seededValue(i * 7 + 11) - 0.5) * 0.008,
        (seededValue(i * 7 + 13) - 0.5) * 0.008,
        (seededValue(i * 7 + 17) - 0.5) * 0.006
      );
      nextNodes.push({ pos, vel, originalPos: pos.clone() });
    }
    nodesRef.current = nextNodes;

    const nextPulses: PulseSignal[] = [];
    for (let i = 0; i < PULSE_COUNT; i++) {
      nextPulses.push({
        start: Math.floor(seededValue(i * 5 + 1) * PARTICLE_COUNT),
        end: Math.floor(seededValue(i * 5 + 2) * PARTICLE_COUNT),
        progress: seededValue(i * 5 + 3),
        speed: 0.005 + seededValue(i * 5 + 4) * 0.01
      });
    }
    pulsesDataRef.current = nextPulses;
  }, [PARTICLE_COUNT, PULSE_COUNT, viewport.width, viewport.height]);

  useFrame((state) => {
    if (reducedMotion) return;
    const nodes = nodesRef.current;
    const activePulses = pulsesDataRef.current;
    if (nodes.length === 0) return;

    const { pointer } = state;
    const time = state.clock.getElapsedTime();

    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(time * 0.1) * 0.08;
      groupRef.current.rotation.x = Math.cos(time * 0.08) * 0.05;
    }

    const m3D = mouse3D.current;
    if (interactive) {
      m3D.set(pointer.x * (viewport.width / 2), pointer.y * (viewport.height / 2), 0);
    } else {
      m3D.set(9999, 9999, 9999);
    }

    const boundaryX = viewport.width * 0.9;
    const boundaryY = viewport.height * 0.9;

    nodes.forEach((node) => {
      node.pos.add(node.vel);
      node.pos.x += Math.sin(time * 0.8 + node.originalPos.y) * 0.0015;
      node.pos.y += Math.cos(time * 0.8 + node.originalPos.x) * 0.0015;

      if (interactive) {
        const distToMouse = node.pos.distanceTo(m3D);
        if (distToMouse < MOUSE_INFLUENCE_RADIUS) {
          const forceDir = forceDirection.current;
          forceDir.subVectors(m3D, node.pos).normalize();
          const factor = (1 - distToMouse / MOUSE_INFLUENCE_RADIUS) * MOUSE_GRAVITY;
          node.pos.addScaledVector(forceDir, factor);
        }
      }

      if (Math.abs(node.pos.x) > boundaryX) {
        node.vel.x *= -1;
        node.pos.x = Math.sign(node.pos.x) * boundaryX;
      }
      if (Math.abs(node.pos.y) > boundaryY) {
        node.vel.y *= -1;
        node.pos.y = Math.sign(node.pos.y) * boundaryY;
      }
      if (Math.abs(node.pos.z) > 4) {
        node.vel.z *= -1;
        node.pos.z = Math.sign(node.pos.z) * 4;
      }
    });

    if (pointsRef.current) {
      const positionAttr = pointsRef.current.geometry.attributes.position as THREE.BufferAttribute;
      nodes.forEach((node, idx) => {
        positionAttr.setXYZ(idx, node.pos.x, node.pos.y, node.pos.z);
      });
      positionAttr.needsUpdate = true;
    }

    if (linesRef.current) {
      const linePosAttr = linesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      let lineIdx = 0;
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          if (lineIdx >= maxLineConnections) break;
          const n1 = nodes[i];
          const n2 = nodes[j];
          if (n1.pos.distanceTo(n2.pos) < PROXIMITY_THRESHOLD) {
            linePosAttr.setXYZ(lineIdx * 2, n1.pos.x, n1.pos.y, n1.pos.z);
            linePosAttr.setXYZ(lineIdx * 2 + 1, n2.pos.x, n2.pos.y, n2.pos.z);
            lineIdx++;
          }
        }
      }
      for (let i = lineIdx; i < maxLineConnections; i++) {
        linePosAttr.setXYZ(i * 2, 0, 0, 0);
        linePosAttr.setXYZ(i * 2 + 1, 0, 0, 0);
      }
      linePosAttr.needsUpdate = true;
    }

    if (pulsesRef.current) {
      const pulsePosAttr = pulsesRef.current.geometry.attributes.position as THREE.BufferAttribute;
      activePulses.forEach((pulse, idx) => {
        pulse.progress += pulse.speed;
        if (pulse.progress >= 1) {
          pulse.progress = 0;
          pulse.start = (pulse.start + 7) % nodes.length;
          let found = false;
          const startNode = nodes[pulse.start];
          for (let k = 1; k <= 6; k++) {
            const candidate = (pulse.start + k * 5) % nodes.length;
            if (candidate !== pulse.start && startNode.pos.distanceTo(nodes[candidate].pos) < PROXIMITY_THRESHOLD) {
              pulse.end = candidate;
              found = true;
              break;
            }
          }
          if (!found) {
            pulse.end = (pulse.start + 1) % nodes.length;
          }
        }

        const startNode = nodes[pulse.start];
        const endNode = nodes[pulse.end];
        if (startNode && endNode) {
          const vec = tempPulseVector.current;
          vec.lerpVectors(startNode.pos, endNode.pos, pulse.progress);
          pulsePosAttr.setXYZ(idx, vec.x, vec.y, vec.z);
        }
      });
      pulsePosAttr.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initialPointsPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={pointColor}
          size={isMobile ? 0.16 : 0.13}
          sizeAttenuation={true}
          transparent
          opacity={0.7}
        />
      </points>

      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initialLinePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={lineColor} transparent opacity={0.35} linewidth={1} />
      </lineSegments>

      <points ref={pulsesRef}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[initialPulsePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color={pulseColor}
          size={isMobile ? 0.22 : 0.18}
          sizeAttenuation={true}
          transparent
          opacity={0.85}
        />
      </points>
    </group>
  );
};

export default NeuralNetwork;
