import { useEffect, useMemo, useState } from 'react';
import { defaultScript } from '../editor/defaultScript';
import { Scene } from '../render/Scene';
import { JOINTS } from '../shared/joints';
import type { BuiltInSkillName } from '../shared/messages';
import { SimClient } from './simClient';
import { useSimStore } from './store';
import './style.css';

const BUILT_IN_SKILLS: BuiltInSkillName[] = ['STAND', 'CROUCH', 'WALK', 'WAVE', 'RECOVER', 'BALANCE'];

export function App() {
  const setState = useSimStore((store) => store.setState);
  const state = useSimStore((store) => store.state);
  const consoleLines = useSimStore((store) => store.console);
  const [script, setScript] = useState(defaultScript);
  const client = useMemo(() => new SimClient(setState), [setState]);

  useEffect(() => {
    const keys = new Set<string>();
    const sendTeleop = () => {
      client.send({
        type: 'teleop',
        command: {
          vx: (keys.has('w') ? 1 : 0) - (keys.has('s') ? 1 : 0),
          vy: (keys.has('a') ? 1 : 0) - (keys.has('d') ? 1 : 0),
          wz: (keys.has('q') ? 1 : 0) - (keys.has('e') ? 1 : 0),
          speed: keys.has('shift') ? 1.8 : 1,
        },
      });
    };
    const onKeyDown = (event: KeyboardEvent) => {
      keys.add(event.key.toLowerCase());
      sendTeleop();
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keys.delete(event.key.toLowerCase());
      sendTeleop();
    };

    addEventListener('keydown', onKeyDown);
    addEventListener('keyup', onKeyUp);
    return () => {
      removeEventListener('keydown', onKeyDown);
      removeEventListener('keyup', onKeyUp);
    };
  }, [client]);

  return (
    <main>
      <section className="viewport" aria-label="3D robot viewport">
        <Scene />
      </section>

      <aside>
        <h1>H1 Sim</h1>
        <p className="muted">Client-side humanoid simulator prototype</p>
        <p className={`status ${state?.runState ?? 'loading'}`}>
          {state?.backend === 'mujoco' ? 'MuJoCo' : 'MuJoCo unavailable'} · {state?.modelStatus ?? 'starting worker'}
        </p>

        <div className="skills">
          {BUILT_IN_SKILLS.map((skill) => (
            <button key={skill} onClick={() => client.send({ type: 'skill', skill })}>
              {skill}
            </button>
          ))}
          {state?.userSkills.map((skill) => (
            <button key={skill} onClick={() => client.send({ type: 'skill', skill })}>
              {skill}
            </button>
          ))}
          <button onClick={() => client.send({ type: 'reset' })}>RESET</button>
          <button onClick={() => client.send({ type: 'push' })}>Push</button>
        </div>

        <h2>Telemetry</h2>
        <div className="cards">
          <b>Skill</b>
          <span>{state?.skill ?? 'starting...'}</span>
          <b>RT rate</b>
          <span>{state?.rate === null || state?.rate === undefined ? '—' : `${state.rate.toFixed(2)}×`}</span>
          <b>Time</b>
          <span>{state?.time.toFixed(2) ?? '0.00'} s</span>
          <b>IMU</b>
          <span>
            pitch {state?.imu.pitch == null ? '—' : state.imu.pitch.toFixed(2)} · roll {state?.imu.roll == null ? '—' : state.imu.roll.toFixed(2)}
          </span>
          <b>Contacts</b>
          <span>
            L {state?.contacts.leftForce == null ? '—' : `${state.contacts.leftForce.toFixed(0)}N`} · R {state?.contacts.rightForce == null ? '—' : `${state.contacts.rightForce.toFixed(0)}N`}
          </span>
        </div>

        <h2>Joints</h2>
        <div className="joints">
          {JOINTS.map((joint) => (
            <div key={joint}>
              <span>{joint}</span>
              <meter min="-3" max="3" value={state?.q[joint] ?? 0} />
              <code>{(state?.q[joint] ?? 0).toFixed(2)}</code>
            </div>
          ))}
        </div>
      </aside>

      <section className="drawer">
        <div className="drawerHeader">
          <h2>Skill script</h2>
          <button onClick={() => client.send({ type: 'script', source: script })}>Run on robot</button>
        </div>
        <textarea value={script} onChange={(event) => setScript(event.target.value)} spellCheck={false} />
        <pre>{consoleLines.join('\n')}</pre>
      </section>
    </main>
  );
}
