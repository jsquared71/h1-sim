export const JOINTS = [
  'left_hip_yaw',
  'left_hip_roll',
  'left_hip_pitch',
  'left_knee',
  'left_ankle',
  'right_hip_yaw',
  'right_hip_roll',
  'right_hip_pitch',
  'right_knee',
  'right_ankle',
  'torso',
  'left_shoulder_pitch',
  'left_shoulder_roll',
  'left_shoulder_yaw',
  'left_elbow',
  'right_shoulder_pitch',
  'right_shoulder_roll',
  'right_shoulder_yaw',
  'right_elbow',
] as const;

export type JointName = (typeof JOINTS)[number];
export type JointPose = Record<JointName, number>;
export type JointLimit = [min: number, max: number, torqueLimit: number];

export const HOME_POSE: JointPose = Object.fromEntries(JOINTS.map((joint) => [joint, 0])) as JointPose;

export const LIMITS: Record<JointName, JointLimit> = {
  left_hip_yaw: [-0.43, 0.43, 200],
  left_hip_roll: [-0.43, 0.43, 200],
  left_hip_pitch: [-1.57, 1.57, 200],
  left_knee: [-0.26, 2.05, 300],
  left_ankle: [-0.87, 0.52, 40],
  right_hip_yaw: [-0.43, 0.43, 200],
  right_hip_roll: [-0.43, 0.43, 200],
  right_hip_pitch: [-1.57, 1.57, 200],
  right_knee: [-0.26, 2.05, 300],
  right_ankle: [-0.87, 0.52, 40],
  torso: [-2.35, 2.35, 200],
  left_shoulder_pitch: [-2.87, 2.87, 40],
  left_shoulder_roll: [-0.34, 3.11, 40],
  left_shoulder_yaw: [-1.3, 4.45, 18],
  left_elbow: [-1.25, 2.61, 18],
  right_shoulder_pitch: [-2.87, 2.87, 40],
  right_shoulder_roll: [-3.11, 0.34, 40],
  right_shoulder_yaw: [-4.45, 1.3, 18],
  right_elbow: [-1.25, 2.61, 18],
};

export function createZeroPose(): JointPose {
  return { ...HOME_POSE };
}

export function clampJoint(joint: JointName, value: number) {
  const [min, max] = LIMITS[joint];
  return Math.min(max, Math.max(min, value));
}
