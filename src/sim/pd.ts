import { JOINTS, LIMITS, clampJoint, type JointName, type JointPose } from '../shared/joints';

export interface GainPair {
  kp: number;
  kd: number;
}

export function gains(joint: JointName): GainPair {
  if (joint.includes('knee')) return { kp: 300, kd: 6 };
  if (joint.includes('ankle')) return { kp: 40, kd: 2 };
  if (joint === 'torso') return { kp: 300, kd: 6 };
  if (joint.includes('shoulder') || joint.includes('elbow')) return { kp: 100, kd: 2 };
  return { kp: 200, kd: 5 };
}

export function computePdTorques(q: JointPose, qd: JointPose, target: JointPose): JointPose {
  const tau = {} as JointPose;

  for (const joint of JOINTS) {
    const { kp, kd } = gains(joint);
    const [, , torqueLimit] = LIMITS[joint];
    const targetPosition = clampJoint(joint, target[joint]);
    const requestedTorque = kp * (targetPosition - q[joint]) - kd * qd[joint];
    tau[joint] = Math.max(-torqueLimit, Math.min(torqueLimit, requestedTorque));
  }

  return tau;
}
