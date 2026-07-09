import { JOINTS, LIMITS, type JointName, clampJoint } from '../shared/joints';
export const gains = (joint: JointName) => joint.includes('knee') ? [300,6] : joint.includes('ankle') ? [40,2] : joint==='torso' ? [300,6] : joint.includes('shoulder') || joint.includes('elbow') ? [100,2] : [200,5];
export function pdStep(q:Record<JointName,number>, qd:Record<JointName,number>, target:Record<JointName,number>, dt:number){
 const tau={} as Record<JointName,number>;
 for(const j of JOINTS){const [kp,kd]=gains(j); const max=LIMITS[j][2]; const raw=kp*(clampJoint(j,target[j])-q[j])-kd*qd[j]; tau[j]=Math.max(-max,Math.min(max,raw)); qd[j]+=tau[j]*dt*0.08; qd[j]*=.995; q[j]=clampJoint(j,q[j]+qd[j]*dt);}
 return tau;
}
