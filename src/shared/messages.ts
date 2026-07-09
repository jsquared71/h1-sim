import type { JointName } from './joints';

export type BuiltInSkillName = 'STAND' | 'CROUCH' | 'WALK' | 'WAVE' | 'RECOVER' | 'BALANCE';
export type SkillName = BuiltInSkillName | string;
export type SimBackend = 'mujoco' | 'unavailable';
export type SimRunState = 'loading' | 'running' | 'paused' | 'error';

export interface TeleopCommand {
  vx: number;
  vy: number;
  wz: number;
  speed: number;
}

export type SimCommand =
  | { type: 'skill'; skill: SkillName }
  | { type: 'teleop'; command: TeleopCommand }
  | { type: 'reset' }
  | { type: 'script'; source: string }
  | { type: 'push' };

export interface ImuTelemetry {
  pitch: number | null;
  roll: number | null;
  gyro: [number, number, number] | null;
  accel: [number, number, number] | null;
}

export interface ContactTelemetry {
  left: boolean | null;
  right: boolean | null;
  leftForce: number | null;
  rightForce: number | null;
}

export interface RootPose {
  position: [number, number, number];
  quaternion: [number, number, number, number];
}

export interface SimState {
  backend: SimBackend;
  runState: SimRunState;
  modelStatus: string;
  time: number;
  rate: number | null;
  skill: string;
  q: Record<JointName, number>;
  qd: Record<JointName, number>;
  tau: Record<JointName, number>;
  qpos: number[];
  qvel: number[];
  rootPose: RootPose | null;
  imu: ImuTelemetry;
  contacts: ContactTelemetry;
  com: [number, number, number] | null;
  logs: string[];
  userSkills: string[];
}
