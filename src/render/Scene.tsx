import { Grid, OrbitControls } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { Humanoid } from './Humanoid';

export function Scene() {
  return (
    <Canvas camera={{ position: [2, 1.6, 3], fov: 50 }}>
      <ambientLight intensity={0.8} />
      <directionalLight position={[3, 5, 2]} intensity={1.5} />
      <Grid args={[12, 12]} position={[0, 0, 0]} />
      <Humanoid />
      <OrbitControls makeDefault />
    </Canvas>
  );
}
