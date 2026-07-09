import type { JointName } from './joints';
export type SkillName = 'STAND'|'CROUCH'|'WALK'|'WAVE'|'RECOVER'|'BALANCE'|'bow'|string;
export interface TeleopCommand { vx: number; vy: number; wz: number; speed: number; }
export type SimCommand = { type:'skill'; skill:SkillName } | { type:'teleop'; command:TeleopCommand } | { type:'reset' } | { type:'script'; source:string } | { type:'push' };
export interface SimState { time:number; rate:number; skill:string; q:Record<JointName,number>; qd:Record<JointName,number>; tau:Record<JointName,number>; imu:{pitch:number;roll:number;gyro:[number,number,number];accel:[number,number,number]}; contacts:{left:boolean;right:boolean;leftForce:number;rightForce:number}; com:[number,number,number]; logs:string[]; userSkills:string[]; }
