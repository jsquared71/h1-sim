export const JOINTS = [
  'left_hip_yaw','left_hip_roll','left_hip_pitch','left_knee','left_ankle',
  'right_hip_yaw','right_hip_roll','right_hip_pitch','right_knee','right_ankle',
  'torso','left_shoulder_pitch','left_shoulder_roll','left_shoulder_yaw','left_elbow',
  'right_shoulder_pitch','right_shoulder_roll','right_shoulder_yaw','right_elbow',
] as const;
export type JointName = typeof JOINTS[number];
export const HOME_POSE: Record<JointName, number> = Object.fromEntries(JOINTS.map(j => [j, 0])) as Record<JointName, number>;
export const LIMITS: Record<JointName, [number, number, number]> = {
left_hip_yaw:[-.43,.43,200],left_hip_roll:[-.43,.43,200],left_hip_pitch:[-1.57,1.57,200],left_knee:[-.26,2.05,300],left_ankle:[-.87,.52,40],
right_hip_yaw:[-.43,.43,200],right_hip_roll:[-.43,.43,200],right_hip_pitch:[-1.57,1.57,200],right_knee:[-.26,2.05,300],right_ankle:[-.87,.52,40],
torso:[-2.35,2.35,200],left_shoulder_pitch:[-2.87,2.87,40],left_shoulder_roll:[-.34,3.11,40],left_shoulder_yaw:[-1.3,4.45,18],left_elbow:[-1.25,2.61,18],
right_shoulder_pitch:[-2.87,2.87,40],right_shoulder_roll:[-3.11,.34,40],right_shoulder_yaw:[-4.45,1.3,18],right_elbow:[-1.25,2.61,18],
};
export const clampJoint = (joint: JointName, value: number) => Math.min(LIMITS[joint][1], Math.max(LIMITS[joint][0], value));
