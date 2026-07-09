# Unitree H1 model vendor directory

Place the BSD-3-Clause `google-deepmind/mujoco_menagerie/unitree_h1` contents here, including `scene.xml`, meshes, and `LICENSE`.

The simulator worker now attempts to load `/models/h1/scene.xml` through `@mujoco/mujoco`. If the file is absent, the UI reports a MuJoCo-unavailable state and does not synthesize fake physics telemetry.
