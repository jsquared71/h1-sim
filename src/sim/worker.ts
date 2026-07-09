import loadMujoco from '@mujoco/mujoco';
import { JOINTS, createZeroPose, type JointPose } from '../shared/joints';
import type { RootPose, SimCommand, SimState, TeleopCommand } from '../shared/messages';
import { computePdTorques } from './pd';
import { balancePose, bowPose, crouch, recover, stand, walkPose, wavePose } from './skills/poses';

const MODEL_URL = '/models/h1/scene.xml';
const PHYSICS_DT = 0.002;
const STEPS_PER_TICK = 8;
const TICK_MS = 16;
const ROOT_QPOS_WIDTH = 7;
const ROOT_QVEL_WIDTH = 6;

type MujocoModule = Awaited<ReturnType<typeof loadMujoco>>;

let mujoco: MujocoModule | null = null;
let model: any | null = null;
let data: any | null = null;
let activeSkill = 'STAND';
let teleop: TeleopCommand = { vx: 0, vy: 0, wz: 0, speed: 1 };
let logs: string[] = ['Loading MuJoCo WASM...'];
let userSkills: string[] = [];
let runState: SimState['runState'] = 'loading';
let modelStatus = 'Loading MuJoCo WASM';
let startWall = performance.now();
let lastRateSampleWall = performance.now();
let lastRateSampleSimTime = 0;
let instantaneousRate: number | null = null;
let target: JointPose = { ...stand };
let q = createZeroPose();
let qd = createZeroPose();
let tau = createZeroPose();

function typedArray(source: unknown): ArrayLike<number> | null {
  if (!source) return null;
  if (ArrayBuffer.isView(source)) return source as unknown as ArrayLike<number>;
  if (typeof (source as { getView?: unknown }).getView === 'function') {
    return (source as { getView: () => ArrayLike<number> }).getView();
  }
  return null;
}

function copyNumbers(source: unknown): number[] {
  const view = typedArray(source);
  return view ? Array.from(view, Number) : [];
}

function simTime() {
  return typeof data?.time === 'number' ? data.time : 0;
}

function chooseTargetPose() {
  if (activeSkill === 'CROUCH') target = crouch;
  else if (activeSkill === 'WAVE') target = wavePose(simTime());
  else if (activeSkill === 'RECOVER') target = recover;
  else if (activeSkill === 'BALANCE') target = balancePose(0, 0);
  else if (activeSkill === 'WALK') target = walkPose(simTime(), teleop.vx * teleop.speed, teleop.vy * teleop.speed, teleop.wz * teleop.speed);
  else if (activeSkill === 'bow') target = bowPose();
  else target = stand;
}

function refreshJointState() {
  const qpos = copyNumbers(data?.qpos);
  const qvel = copyNumbers(data?.qvel);
  const nextQ = createZeroPose();
  const nextQd = createZeroPose();

  for (let index = 0; index < JOINTS.length; index += 1) {
    const joint = JOINTS[index];
    nextQ[joint] = qpos[ROOT_QPOS_WIDTH + index] ?? 0;
    nextQd[joint] = qvel[ROOT_QVEL_WIDTH + index] ?? 0;
  }

  q = nextQ;
  qd = nextQd;
}

function applyControl() {
  if (!data) return;
  chooseTargetPose();
  refreshJointState();
  tau = computePdTorques(q, qd, target);

  const ctrl = typedArray(data.ctrl) as Float64Array | Float32Array | null;
  if (!ctrl) return;
  for (let index = 0; index < JOINTS.length && index < ctrl.length; index += 1) {
    ctrl[index] = tau[JOINTS[index]];
  }
}

function stepPhysics() {
  if (!mujoco || !model || !data || runState !== 'running') return;
  applyControl();
  mujoco.mj_step(model, data);
}

function rootPoseFromQpos(qpos: number[]): RootPose | null {
  if (qpos.length < ROOT_QPOS_WIDTH) return null;
  return {
    position: [qpos[0], qpos[1], qpos[2]],
    quaternion: [qpos[3], qpos[4], qpos[5], qpos[6]],
  };
}

function updateRate(now: number) {
  const elapsedWall = (now - lastRateSampleWall) / 1000;
  if (elapsedWall < 0.25) return;

  const currentTime = simTime();
  instantaneousRate = (currentTime - lastRateSampleSimTime) / elapsedWall;
  lastRateSampleWall = now;
  lastRateSampleSimTime = currentTime;
}

function publishState() {
  const now = performance.now();
  updateRate(now);
  refreshJointState();
  const qpos = copyNumbers(data?.qpos);
  const qvel = copyNumbers(data?.qvel);
  const rootPose = rootPoseFromQpos(qpos);

  const state: SimState = {
    backend: model && data ? 'mujoco' : 'unavailable',
    runState,
    modelStatus,
    time: simTime(),
    rate: instantaneousRate,
    skill: activeSkill,
    q,
    qd,
    tau,
    qpos,
    qvel,
    rootPose,
    imu: { pitch: null, roll: null, gyro: null, accel: null },
    contacts: { left: null, right: null, leftForce: null, rightForce: null },
    com: rootPose?.position ?? null,
    logs,
    userSkills,
  };

  postMessage(state);
  logs = [];
}

async function loadModel() {
  try {
    mujoco = await loadMujoco();
    modelStatus = `Loading ${MODEL_URL}`;
    logs.push(modelStatus);

    const response = await fetch(MODEL_URL);
    if (!response.ok) throw new Error(`${MODEL_URL} returned HTTP ${response.status}`);

    const xml = await response.text();
    model = mujoco.MjModel.from_xml_string(xml);
    data = new mujoco.MjData(model);
    startWall = performance.now();
    lastRateSampleWall = startWall;
    lastRateSampleSimTime = 0;
    runState = 'running';
    modelStatus = 'MuJoCo scene loaded';
    logs.push(modelStatus);
  } catch (error) {
    runState = 'error';
    modelStatus = error instanceof Error ? error.message : String(error);
    logs.push(`MuJoCo unavailable: ${modelStatus}`);
  } finally {
    publishState();
  }
}

function resetSimulation() {
  if (!mujoco || !model || !data) {
    logs.push('reset ignored: MuJoCo model is not loaded');
    return;
  }

  mujoco.mj_resetData(model, data);
  startWall = performance.now();
  lastRateSampleWall = startWall;
  lastRateSampleSimTime = 0;
  instantaneousRate = null;
  activeSkill = 'STAND';
  logs.push('MuJoCo state reset');
}

function loadScript(source: string) {
  if (!source.includes('registerSkill')) {
    logs.push('script rejected: expected registerSkill(...)');
    return;
  }

  userSkills = ['bow'];
  logs.push('script parsed but not executed: sandbox integration pending');
}

setInterval(() => {
  for (let step = 0; step < STEPS_PER_TICK; step += 1) stepPhysics();
  publishState();
}, TICK_MS);

onmessage = (event: MessageEvent<SimCommand>) => {
  const command = event.data;

  if (command.type === 'skill') {
    activeSkill = command.skill;
    logs.push(`skill: ${activeSkill}`);
  } else if (command.type === 'teleop') {
    teleop = command.command;
  } else if (command.type === 'reset') {
    resetSimulation();
  } else if (command.type === 'script') {
    loadScript(command.source);
  } else if (command.type === 'push') {
    logs.push('push ignored: force injection will use MuJoCo xfrc_applied once body IDs are mapped');
  }
};

void loadModel();
