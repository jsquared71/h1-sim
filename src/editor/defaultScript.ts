export const defaultScript = `registerSkill('bow', {
  onEnter(ctx) { ctx.log('bowing'); },
  onTick(ctx) {
    const depth = ctx.param('depth', 0.6, 0, 1.2);
    ctx.setPose({
      left_hip_pitch: -depth, right_hip_pitch: -depth,
      left_knee: depth * 0.4, right_knee: depth * 0.4,
      left_ankle: -depth * 0.2, right_ankle: -depth * 0.2,
      torso: 0,
    });
  },
});`;
