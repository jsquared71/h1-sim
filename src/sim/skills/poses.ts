import { HOME_POSE, type JointPose } from '../../shared/joints';

export const stand: JointPose = {
  ...HOME_POSE,
  left_knee: 0.08,
  right_knee: 0.08,
  left_ankle: -0.04,
  right_ankle: -0.04,
};

export const crouch: JointPose = {
  ...stand,
  left_hip_pitch: -0.55,
  right_hip_pitch: -0.55,
  left_knee: 1.05,
  right_knee: 1.05,
  left_ankle: -0.34,
  right_ankle: -0.34,
};

export const recover: JointPose = {
  ...stand,
  left_shoulder_pitch: 1.2,
  right_shoulder_pitch: 1.2,
  left_elbow: 1.4,
  right_elbow: 1.4,
};

export function balancePose(roll: number, pitch: number): JointPose {
  const ankleCompensation = Math.max(-0.2, Math.min(0.2, pitch * -0.35));
  const hipCompensation = Math.max(-0.25, Math.min(0.25, roll * -0.25));

  return {
    ...stand,
    left_ankle: stand.left_ankle + ankleCompensation,
    right_ankle: stand.right_ankle + ankleCompensation,
    left_hip_roll: hipCompensation,
    right_hip_roll: -hipCompensation,
  };
}

export function wavePose(time: number): JointPose {
  return {
    ...stand,
    right_shoulder_pitch: -0.25,
    right_shoulder_roll: -0.28,
    right_elbow: 1.2 + Math.sin(time * 8) * 0.55,
  };
}

export function bowPose(depth = 0.45): JointPose {
  return {
    ...stand,
    left_hip_pitch: -depth,
    right_hip_pitch: -depth,
    left_knee: depth * 0.62,
    right_knee: depth * 0.62,
    left_ankle: -depth * 0.25,
    right_ankle: -depth * 0.25,
  };
}

export function walkPose(time: number, vx: number, vy: number, wz: number): JointPose {
  const commandMagnitude = Math.min(1, Math.hypot(vx, vy) + Math.abs(wz));
  const stride = commandMagnitude * 0.55;
  const phase = Math.sin(time * 6);

  return {
    ...stand,
    left_hip_yaw: vy * 0.12,
    right_hip_yaw: vy * 0.12,
    left_hip_pitch: phase * stride,
    right_hip_pitch: -phase * stride,
    left_knee: 0.25 + Math.max(0, -phase) * stride,
    right_knee: 0.25 + Math.max(0, phase) * stride,
    left_ankle: -0.12 * phase,
    right_ankle: 0.12 * phase,
    torso: wz * 0.18,
  };
}
