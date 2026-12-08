import { CONFIG, BASE_WORLD_WIDTH } from '../config.js';
import { baseGeometry } from './geometry.js';

// Agranda un escenario: repite sus plataformas y obstáculos a lo ancho
// (cada 1000 px, centrado). Antes de llamarla hay que fijar el ancho con setWorldWidth.
export function widenStage(def, W = CONFIG.WORLD_WIDTH) {
  const base = def.baseDef || def;
  if (W <= BASE_WORLD_WIDTH) return base;
  const pieces = base.geometry.slice(baseGeometry().length); // sin suelo/paredes/techo
  const first = (W - BASE_WORLD_WIDTH) / 2;
  const offsets = [];
  for (let o = first - Math.ceil(first / BASE_WORLD_WIDTH) * BASE_WORLD_WIDTH; o < W; o += BASE_WORLD_WIDTH) {
    if (o + BASE_WORLD_WIDTH > 0) offsets.push(Math.round(o));
  }
  const geometry = [...baseGeometry()];
  for (const o of offsets) {
    for (const p of pieces) {
      const x = p.x + o;
      if (x + p.w > CONFIG.STAGE_LEFT && x < CONFIG.STAGE_RIGHT) geometry.push({ ...p, x });
    }
  }
  const wide = { ...base, baseDef: base, worldWidth: W, geometry };
  if (base.paintGeometry) {
    wide.paintGeometry = (ctx, rnd) => {
      for (const o of offsets) {
        ctx.save();
        ctx.translate(o, 0);
        base.paintGeometry.call(base, ctx, rnd);
        ctx.restore();
      }
    };
  }
  return wide;
}
