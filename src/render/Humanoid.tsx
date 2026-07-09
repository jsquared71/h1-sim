import { useFrame } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { useSimStore } from '../app/store';

interface LimbProps {
  color: string;
  position: [number, number, number];
  radius: number;
  length: number;
  rotation?: [number, number, number];
}

function Limb({ color, position, radius, length, rotation = [0, 0, 0] }: LimbProps) {
  return (
    <mesh position={position} rotation={rotation}>
      <capsuleGeometry args={[radius, length, 8, 16]} />
      <meshStandardMaterial color={color} />
    </mesh>
  );
}

export function Humanoid() {
  const root = useRef<THREE.Group>(null);
  const state = useSimStore((store) => store.state);

  useFrame(() => {
    if (!root.current || !state) return;
    const pose = state.rootPose;
    if (!pose) return;

    // MuJoCo is Z-up; Three.js is Y-up. Map (x, y, z) -> (x, z, -y).
    root.current.position.set(pose.position[0], pose.position[2], -pose.position[1]);
    root.current.quaternion.set(pose.quaternion[1], pose.quaternion[3], -pose.quaternion[2], pose.quaternion[0]);
  });

  return (
    <group ref={root} position={[0, 0, 0]}>
      <Limb color="#e6edf3" position={[0, 1.05, 0]} radius={0.18} length={0.45} />
      <mesh position={[0, 1.42, 0]}>
        <sphereGeometry args={[0.14]} />
        <meshStandardMaterial color="#9fb3c8" />
      </mesh>

      {[-0.12, 0.12].map((x, index) => {
        const side = index === 0 ? 'left' : 'right';
        const knee = state?.q?.[`${side}_knee`] ?? 0;
        return (
          <group key={side}>
            <Limb color="#58a6ff" position={[x, 0.65, 0]} radius={0.055} length={0.55} rotation={[0, 0, knee]} />
            <mesh position={[x, 0.24, 0.04]} scale={[1, 0.25, 1.8]}>
              <boxGeometry args={[0.14, 0.08, 0.22]} />
              <meshStandardMaterial color="#f78166" />
            </mesh>
            <Limb color="#7ee787" position={[x, 0.98, 0]} radius={0.045} length={0.5} rotation={[0, 0, index === 0 ? -0.3 : 0.3]} />
          </group>
        );
      })}

      {[-0.32, 0.32].map((x, index) => {
        const side = index === 0 ? 'left' : 'right';
        const elbow = state?.q?.[`${side}_elbow`] ?? 0;
        return (
          <Limb
            key={side}
            color="#d2a8ff"
            position={[x, 1.17, 0]}
            radius={0.04}
            length={0.55}
            rotation={[0, 0, elbow + (index === 0 ? 0.55 : -0.55)]}
          />
        );
      })}
    </group>
  );
}
