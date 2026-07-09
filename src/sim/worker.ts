import { JOINTS, type JointName } from '../shared/joints';
import type { SimCommand, SimState, TeleopCommand } from '../shared/messages';
import { pdStep } from './pd';
import { crouch, recover, stand, walkPose, wavePose, type Pose } from './skills/poses';
const q=Object.fromEntries(JOINTS.map(j=>[j,0])) as Record<JointName,number>, qd={...q}, tau={...q};
let target:Pose={...stand}, skill='STAND', time=0, wall=performance.now(), cmd:TeleopCommand={vx:0,vy:0,wz:0,speed:1}, logs:string[]=['Simulator worker ready'], userSkills=['bow'], push=0;
function pose(){ if(skill==='CROUCH') target=crouch; else if(skill==='WAVE') target=wavePose(time); else if(skill==='RECOVER') target=recover; else if(skill==='WALK') target=walkPose(time,cmd.vx*cmd.speed,cmd.vy*cmd.speed,cmd.wz*cmd.speed); else if(skill==='bow') target={...stand,left_hip_pitch:-.45,right_hip_pitch:-.45,left_knee:.28,right_knee:.28,left_ankle:-.12,right_ankle:-.12}; else target=stand; }
function step(){ const dt=.002; pose(); Object.assign(tau,pdStep(q,qd,target,dt)); time+=dt; if(push>0){ q.torso += Math.sin(time*40)*0.002; push--; } }
function publish(){ const now=performance.now(); const state:SimState={time,rate:((time)/(Math.max(.001,(now-wall)/1000))),skill,q:{...q},qd:{...qd},tau:{...tau},imu:{pitch:(q.left_hip_pitch+q.right_hip_pitch)/2,roll:(q.left_hip_roll-q.right_hip_roll)/2,gyro:[0,0,cmd.wz],accel:[0,0,9.81]},contacts:{left:true,right:true,leftForce:320+Math.sin(time*6)*40,rightForce:320-Math.sin(time*6)*40},com:[cmd.vx*time*.05,cmd.vy*time*.05,1.02],logs,userSkills}; (postMessage as any)(state); logs=[]; }
setInterval(()=>{ for(let i=0;i<8;i++) step(); publish(); },16);
onmessage=(ev:MessageEvent<SimCommand>)=>{const m=ev.data; if(m.type==='skill'){skill=m.skill; logs.push(`skill: ${skill}`)} else if(m.type==='teleop') cmd=m.command; else if(m.type==='reset'){ for(const j of JOINTS){q[j]=0;qd[j]=0} time=0; wall=performance.now(); skill='STAND'; logs.push('reset'); } else if(m.type==='script'){ if(m.source.includes('registerSkill')) { userSkills=['bow']; logs.push('script loaded: bow'); }} else if(m.type==='push'){push=50; logs.push('push impulse applied');}}
