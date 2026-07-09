# H1 Sim

A browser-based Unitree H1 humanoid simulator scaffold built with React, Vite, TypeScript, Three.js, and a worker-owned deterministic control loop.

## What is included

- Three-pane app shell with a dominant 3D viewport, right-side skill/telemetry controls, and a bottom skill scripting drawer.
- Worker-thread simulator prototype with fixed-step PD control, canned pose skills, teleop-driven WALK gait preview, reset, and push perturbation commands.
- Shared joint tables, limits, torque clamps, and message types that match the 19 actuated H1 DOF from the v0.1 specification.
- Placeholder MuJoCo wrapper XML and model vendor directory for the future `mujoco_menagerie/unitree_h1` integration.

## Commands

```bash
npm install
npm run dev
npm run build
```

## Notes

This first implementation keeps the app fully client-side and runnable without vendored MuJoCo assets. The current simulator is a procedural physics/control stand-in designed to burn down UI, worker messaging, PD, telemetry, skill arbitration, and scripting-loop risks before wiring the full MuJoCo WASM model pipeline.
