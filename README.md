# H1 Sim

A browser-based Unitree H1 humanoid simulator scaffold built with React, Vite, TypeScript, Three.js, and a worker-owned MuJoCo WASM loading path.

## What is included

- Three-pane app shell with a dominant 3D viewport, right-side skill/telemetry controls, and a bottom skill scripting drawer.
- Worker-thread MuJoCo loader using the official `@mujoco/mujoco` WebAssembly package. The worker attempts to load `/public/models/h1/scene.xml`, steps MuJoCo when the model is present, and reports an explicit error state when assets are missing.
- Shared joint tables, limits, torque clamps, PD torque computation, and message types that match the 19 actuated H1 DOF from the v0.1 specification.
- Placeholder model vendor directory for the future `google-deepmind/mujoco_menagerie/unitree_h1` import.

## Commands

```bash
npm install
npm run dev
npm run build
```

## Phase 0 status

This project no longer fabricates physics telemetry. If the H1 menagerie assets are not vendored into `public/models/h1/`, the app shows a MuJoCo-unavailable status instead of pretending to simulate. To reach the Phase 0 ragdoll criterion, copy the upstream `unitree_h1` directory into `public/models/h1/` with its `scene.xml`, meshes, and license.
