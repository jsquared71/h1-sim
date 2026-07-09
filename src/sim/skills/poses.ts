import { HOME_POSE, type JointName } from '../../shared/joints';
export type Pose = Record<JointName, number>;
export const stand: Pose = { ...HOME_POSE, left_knee:.08, right_knee:.08, left_ankle:-.04, right_ankle:-.04 };
export const crouch: Pose = { ...stand, left_hip_pitch:-.55, right_hip_pitch:-.55, left_knee:1.05, right_knee:1.05, left_ankle:-.34, right_ankle:-.34 };
export const recover: Pose = { ...stand, left_shoulder_pitch:1.2, right_shoulder_pitch:1.2, left_elbow:1.4, right_elbow:1.4 };
export function wavePose(t:number): Pose { return { ...stand, right_shoulder_pitch:-.25, right_shoulder_roll:-.28, right_elbow:1.2 + Math.sin(t*8)*.55 }; }
export function walkPose(t:number, vx:number, vy:number, wz:number): Pose { const a=Math.min(1,Math.hypot(vx,vy)+Math.abs(wz))*0.55; return { ...stand, left_hip_pitch:Math.sin(t*6)*a, right_hip_pitch:-Math.sin(t*6)*a, left_knee:.25+Math.max(0,-Math.sin(t*6))*a, right_knee:.25+Math.max(0,Math.sin(t*6))*a, left_ankle:-.12*Math.sin(t*6), right_ankle:.12*Math.sin(t*6), torso:wz*.18 }; }
