// Poses del stickman procedural. Cada pose son ángulos (en radianes) medidos desde
// "apuntando hacia abajo": 0 = abajo, +PI/2 = adelante, PI = arriba, -PI/2 = atrás.
// [superior, inferior] = muslo/canilla o brazo/antebrazo (ángulos absolutos).
//
// Estas poses son el "reemplazo" mientras no haya hoja de sprites, y también se
// usan para generar la plantilla de sprites (tools/plantilla-sprites.html).

const lerp = (a, b, k) => a + (b - a) * k;
const smooth = (k) => k * k * (3 - 2 * k);

function P(lean, legF, legB, armF, armB, extra = {}) {
  return { lean, legF, legB, armF, armB, headTilt: 0, airborne: false, rot: 0, bob: 0, ...extra };
}

function mixPose(a, b, k) {
  const m2 = (x, y) => [lerp(x[0], y[0], k), lerp(x[1], y[1], k)];
  return {
    lean: lerp(a.lean, b.lean, k),
    legF: m2(a.legF, b.legF), legB: m2(a.legB, b.legB),
    armF: m2(a.armF, b.armF), armB: m2(a.armB, b.armB),
    headTilt: lerp(a.headTilt, b.headTilt, k),
    rot: lerp(a.rot, b.rot, k),
    bob: lerp(a.bob, b.bob, k),
    lift: lerp(a.lift || 0, b.lift || 0, k),
    spinHip: a.spinHip || b.spinHip,
    airborne: k < 0.5 ? a.airborne : b.airborne,
  };
}

function keyframes(frames, p) {
  if (p <= frames[0][0]) return frames[0][1];
  for (let i = 0; i < frames.length - 1; i++) {
    const [p0, a] = frames[i];
    const [p1, b] = frames[i + 1];
    if (p <= p1) return mixPose(a, b, smooth((p - p0) / (p1 - p0 || 1)));
  }
  return frames[frames.length - 1][1];
}

const GUARD = P(0.1, [0.5, -0.05], [-0.15, -0.5], [0.7, 2.3], [0.3, 2.0]);

// --- ataques -------------------------------------------------------------
const JAB_WIND = P(0.02, [0.5, -0.05], [-0.2, -0.5], [0.4, 1.9], [0.3, 2.1]);
const JAB_HIT = P(0.25, [0.6, 0.0], [-0.3, -0.6], [1.57, 1.57], [0.2, 2.2], { headTilt: -0.1 });

const CROSS_WIND = P(-0.05, [0.5, -0.05], [-0.2, -0.5], [0.8, 2.4], [-0.3, 1.0]);
const CROSS_HIT = P(0.35, [0.7, 0.05], [-0.45, -0.7], [0.4, 2.2], [1.6, 1.57], { headTilt: -0.15 });

const KICK_WIND = P(-0.1, [0.9, -0.4], [-0.05, -0.2], [0.9, 2.4], [-0.6, -0.2]);
const KICK_HIT = P(-0.3, [1.95, 1.95], [0.05, -0.05], [0.4, 1.2], [-1.2, -0.9], { headTilt: 0.15 });

const AIR_WIND = P(0.0, [1.2, -0.6], [0.6, -0.9], [1.0, 2.5], [-0.7, -0.2], { airborne: true });
const AIR_HIT = P(-0.15, [1.2, 1.3], [0.4, -0.8], [-0.4, 0.3], [-1.3, -1.0], { airborne: true });

export const POSES = {
  idle: (t) => {
    const b = Math.sin(t * 3);
    return P(0.1 + b * 0.02, [0.5, -0.05], [-0.15, -0.5], [0.7 + b * 0.06, 2.3 + b * 0.05], [0.3 + b * 0.05, 2.0], { bob: b * 0.4 });
  },
  walk: (t) => {
    const s = Math.sin(t * 9);
    const c = Math.cos(t * 9);
    const tf = 0.55 * s;
    const tb = -0.55 * s;
    return P(0.15,
      [tf, tf - 0.6 * Math.max(0, c)],
      [tb, tb - 0.6 * Math.max(0, -c)],
      [0.6 - 0.25 * s, 2.0], [0.2 + 0.35 * s, 1.5], { bob: -Math.abs(c) * 0.8 });
  },
  jump: () => P(0.1, [1.1, 0.1], [0.2, -0.7], [2.4, 2.7], [-0.9, -0.4], { airborne: true }),
  fall: (t) => {
    const w = Math.sin(t * 10) * 0.1;
    return P(0.05, [0.45, 0.05], [-0.3, -0.45], [1.9 + w, 2.3], [-1.4 - w, -1.0], { airborne: true });
  },
  dash: () => P(0.65, [1.0, 0.2], [-0.9, -0.7], [-1.0, -0.6], [-1.4, -1.1], { airborne: true, headTilt: -0.2 }),

  attack1: (t, p) => keyframes([[0, GUARD], [0.18, JAB_WIND], [0.26, JAB_HIT], [0.5, JAB_HIT], [1, GUARD]], p),
  attack2: (t, p) => keyframes([[0, GUARD], [0.18, CROSS_WIND], [0.25, CROSS_HIT], [0.45, CROSS_HIT], [1, GUARD]], p),
  attack3: (t, p) => keyframes([[0, GUARD], [0.2, KICK_WIND], [0.27, KICK_HIT], [0.45, KICK_HIT], [1, GUARD]], p),
  airAttack: (t, p) => keyframes([[0, AIR_WIND], [0.25, AIR_HIT], [0.6, AIR_HIT], [1, AIR_WIND]], p),

  // vuelo estilo superhéroe (horizontal) y flotando quieto
  fly: (t) => {
    const w = Math.sin(t * 12) * 0.08;
    return P(1.3, [-1.25 + w, -1.35], [-1.45 - w, -1.6], [2.7, 2.8], [-0.4, -0.3], { airborne: true, headTilt: -0.7 });
  },
  hover: (t) => {
    const w = Math.sin(t * 4) * 0.12;
    return P(0.05, [0.25, 0.05], [-0.15, -0.35], [1.1 + w, 1.7], [-1.0 - w, -1.4], { airborne: true, bob: Math.sin(t * 4) });
  },

  // poderes
  laser: (t) => P(-0.12, [0.55, 0.0], [-0.3, -0.6], [0.6, 2.0], [0.2, 1.6], { headTilt: 0.35 }),
  throw: (t, p) => keyframes([
    [0, GUARD],
    [0.35, P(-0.25, [0.5, 0.0], [-0.3, -0.6], [3.0, 3.3], [-0.6, -0.3])],
    [0.5, P(0.35, [0.7, 0.1], [-0.4, -0.7], [1.7, 1.6], [-0.8, -0.5])],
    [1, GUARD],
  ], p),
  superPunch: (t, p) => keyframes([
    [0, GUARD],
    [0.38, P(-0.3, [0.8, 0.2], [-0.5, -0.8], [-1.4, -0.7], [1.0, 2.5], { headTilt: 0.2 })],
    [0.45, P(0.5, [1.0, 0.4], [-0.8, -1.0], [1.57, 1.57], [-0.6, -0.2], { headTilt: -0.2 })],
    [0.7, P(0.5, [1.0, 0.4], [-0.8, -1.0], [1.57, 1.57], [-0.6, -0.2], { headTilt: -0.2 })],
    [1, GUARD],
  ], p),
  flurry: (t) => {
    const a = Math.sin(t * 50);
    return P(0.3, [0.7, 0.05], [-0.4, -0.7],
      [1.4 + a * 0.35, 1.5 + a * 0.5], [1.4 - a * 0.35, 1.5 - a * 0.5], { headTilt: -0.1 });
  },
  giantPunch: (t, p) => keyframes([
    [0, GUARD],
    [0.28, P(-0.25, [0.8, 0.2], [-0.5, -0.8], [-1.2, -0.6], [1.0, 2.4], { headTilt: 0.15 })],
    [0.33, P(0.4, [1.0, 0.4], [-0.8, -1.0], [1.57, 1.57], [-0.5, -0.2])],
    [0.7, P(0.4, [1.0, 0.4], [-0.8, -1.0], [1.57, 1.57], [-0.5, -0.2])],
    [1, GUARD],
  ], p),
  // en moto: sentado, brazos al manubrio
  ride: (t) => P(0.4, [1.45, 0.25], [1.3, 0.15], [1.25, 1.65], [1.15, 1.55], { bob: Math.sin(t * 30) * 0.3, headTilt: -0.3 }),
  // cayendo con fuerza: rodillas arriba y puños hacia abajo
  slam: () => P(0.15, [1.7, -0.2], [1.2, -0.6], [0.3, 0.1], [-0.2, -0.1], { airborne: true, headTilt: 0.3 }),
  // tirando el gancho hacia arriba
  grappleUp: () => P(0.0, [0.5, -0.05], [-0.25, -0.55], [2.4, 2.45], [0.4, 1.8], { headTilt: -0.3 }),
  // lanzando un hechizo: brazos hacia adelante
  cast: (t, p) => keyframes([
    [0, GUARD],
    [0.3, P(-0.15, [0.5, -0.05], [-0.25, -0.55], [2.2, 2.6], [2.0, 2.4], { headTilt: 0.2 })],
    [0.45, P(0.25, [0.6, 0.0], [-0.35, -0.65], [1.57, 1.57], [1.4, 1.5], { headTilt: -0.1 })],
    [0.8, P(0.25, [0.6, 0.0], [-0.35, -0.65], [1.57, 1.57], [1.4, 1.5], { headTilt: -0.1 })],
    [1, GUARD],
  ], p),
  shoot: () => P(0.02, [0.55, 0.0], [-0.25, -0.55], [1.57, 1.57], [0.5, 1.9]),

  // ================= MOVIMIENTOS NUEVOS (todos los personajes) =================
  // arriba + golpe: gancho hacia arriba
  uppercut: (t, p) => keyframes([
    [0, GUARD],
    [0.2, P(0.35, [1.1, -0.2], [-0.4, -1.2], [0.3, 1.2], [0.5, 2.2], { bob: 5, headTilt: 0.2 })],
    [0.32, P(-0.1, [0.3, 0.0], [-0.5, -0.8], [3.0, 3.1], [-0.6, 0.4], { lift: -6, headTilt: -0.4 })],
    [0.6, P(-0.15, [0.3, 0.0], [-0.5, -0.8], [3.05, 3.1], [-0.6, 0.4], { lift: -8, headTilt: -0.4 })],
    [1, GUARD],
  ], p),
  // abajo + golpe: barrida baja
  sweep: (t, p) => keyframes([
    [0, GUARD],
    [0.2, P(0.5, [1.4, 0.2], [-0.3, -1.6], [1.0, 1.6], [-0.4, 0.2], { bob: 2 })],
    [0.32, P(0.55, [1.55, 1.6], [-0.2, -1.7], [1.2, 1.9], [-1.0, -0.6], { bob: 2 })],
    [0.6, P(0.55, [1.55, 1.6], [-0.2, -1.7], [1.2, 1.9], [-1.0, -0.6], { bob: 2 })],
    [1, GUARD],
  ], p),
  // impulso + golpe: rodillazo volador
  dashStrike: (t, p) => keyframes([
    [0, P(0.5, [1.0, 0.2], [-0.9, -0.7], [-1.0, -0.6], [-1.4, -1.1], { airborne: true })],
    [0.25, P(0.2, [1.9, 0.3], [-0.6, -1.2], [-1.2, -0.4], [-1.6, -0.9], { airborne: true, headTilt: -0.2 })],
    [0.65, P(0.2, [1.9, 0.3], [-0.6, -1.2], [-1.2, -0.4], [-1.6, -0.9], { airborne: true, headTilt: -0.2 })],
    [1, GUARD],
  ], p),
  // en el aire + abajo + golpe: patada en picada
  divekick: (t, p) => keyframes([
    [0, P(0.0, [1.4, 0.4], [0.5, -0.6], [2.4, 2.6], [-1.0, -0.6], { airborne: true })],
    [0.25, P(0.45, [0.75, 0.7], [-0.6, -1.4], [-1.6, -1.2], [-2.2, -1.8], { airborne: true, headTilt: 0.1 })],
    [1, P(0.45, [0.75, 0.7], [-0.6, -1.4], [-1.6, -1.2], [-2.2, -1.8], { airborne: true, headTilt: 0.1 })],
  ], p),
  // en el aire + arriba + golpe: mortal con patada (gira entero)
  flipKick: (t, p) => {
    const k = smooth(Math.min(1, p / 0.7));
    return P(-0.2, [2.4, 2.6], [0.6, -0.4], [1.0, 1.8], [-1.0, -0.4], { airborne: true, rot: -k * Math.PI * 2, spinHip: true, headTilt: 0.2 });
  },
  // golpe giratorio (combo largo)
  spinKick: (t, p) => {
    const k = smooth(Math.min(1, p / 0.65));
    return P(0.05, [1.9, 1.9], [0.0, -0.1], [1.4, 1.5], [-1.4, -1.5], { rot: -k * Math.PI * 2, spinHip: true, lift: -4, headTilt: 0.1 });
  },
  // zombi: brazos para adelante, camina rengo
  zombie: (t) => {
    const s = Math.sin(t * 5);
    return P(0.25 + s * 0.05, [0.35 * s, -0.2], [-0.35 * s, -0.4 - 0.2 * Math.max(0, s)], [1.55 + s * 0.08, 1.6], [1.45 - s * 0.08, 1.5], { headTilt: 0.35, bob: Math.abs(s) * 1.5 });
  },
  // victoria / burla: estilo propio de cada personaje (sig0..sig11)
  sig0: (t) => { // músculos
    const b = Math.sin(t * 6) * 0.15;
    return P(0.0, [0.45, -0.1], [-0.45, 0.1], [1.6 + b, 3.4 + b], [-1.6 - b, -3.4 - b], { bob: Math.abs(b) * 3 });
  },
  sig1: (t) => { // saluda con la mano
    const w = Math.sin(t * 10) * 0.45;
    return P(0.05, [0.3, -0.05], [-0.2, -0.3], [2.6, 3.0 + w], [0.2, 0.4], { headTilt: -0.15 });
  },
  sig2: (t) => { // baile
    const s = Math.sin(t * 8);
    return P(s * 0.25, [0.4 + s * 0.4, -0.3], [-0.4 + s * 0.4, -0.5], [1.8 - s * 1.2, 2.6], [-1.8 - s * 1.2, -2.6], { bob: Math.abs(s) * 3, headTilt: s * 0.3 });
  },
  sig3: (t) => { // reverencia
    const k = (Math.sin(t * 2.5) + 1) / 2;
    return P(0.1 + k * 0.9, [0.2, -0.05], [-0.15, -0.2], [0.6 + k * 0.6, 0.9], [-0.4, -0.2], { headTilt: 0.3 * k });
  },
  sig4: (t) => { // se ríe
    const s = Math.sin(t * 22) * 0.06;
    return P(-0.35 + s, [0.4, 0.1], [-0.3, -0.4], [0.6, 2.2], [0.4, 2.0], { headTilt: -0.4 + s, bob: s * 10 });
  },
  sig5: (t) => P(0.0, [0.3, 0.0], [-0.3, 0.0], [2.2, 2.6], [-2.2, -2.6], { rot: -(t * 9) % (Math.PI * 2), spinHip: true, lift: -2 }), // trompo
  sig6: (t) => { // salta festejando
    const h = Math.abs(Math.sin(t * 6));
    return P(0.0, [0.6 * h, -0.6 * h], [-0.6 * h, -0.8 * h], [2.7, 3.0], [-2.7, -3.0], { lift: -h * 14, headTilt: -0.25 });
  },
  sig7: (t) => { // boxea al aire
    const a = Math.sin(t * 26);
    return P(0.2, [0.6, 0.0], [-0.4, -0.7], [1.0 + a * 0.6, 1.4 + a * 0.2], [1.0 - a * 0.6, 1.4 - a * 0.2], { bob: Math.abs(Math.sin(t * 7)) * 2 });
  },
  sig8: (t) => { // medita flotando
    const f = Math.sin(t * 3);
    return P(0.0, [1.45, -1.3], [1.45, 1.3], [0.9, 1.6], [-0.9, -1.6], { airborne: true, lift: -6 - f * 3 });
  },
  sig9: (t) => { // señala al rival
    const k = Math.sin(t * 4) * 0.08;
    return P(0.15, [0.5, 0.0], [-0.3, -0.6], [1.57 + k, 1.57 + k], [-0.3, 0.6], { headTilt: -0.1 });
  },
  sig10: (t) => { // kata de karate
    const ph = Math.floor(t * 2) % 2;
    return ph ? P(0.1, [0.9, 0.0], [-0.9, 0.0], [1.57, 2.9], [-0.5, 1.2], { bob: 6 })
      : P(0.1, [0.9, 0.0], [-0.9, 0.0], [0.3, 2.4], [1.57, 1.57], { bob: 6 });
  },
  sig11: (t) => { // mortal para atrás
    const k = (t * 1.4) % 1;
    const air = Math.sin(k * Math.PI);
    return P(-0.1, [1.6 * air, -1.8 * air], [1.4 * air, -1.6 * air], [2.8, 3.0], [-2.8, -3.0], { rot: (k < 0.85 ? k / 0.85 : 1) * Math.PI * 2, spinHip: true, lift: -air * 22 });
  },

  hurt: (t) => {
    const s = Math.sin(t * 20) * 0.1;
    return P(-0.4, [0.35, 0.1], [-0.2, -0.3], [-0.7 + s, -0.2], [-1.3 - s, -0.8], { headTilt: -0.35 });
  },
  ko: (t) => {
    const k = smooth(Math.min(1, t / 0.45));
    return mixPose(
      P(-0.4, [0.35, 0.1], [-0.2, -0.3], [-0.7, -0.2], [-1.3, -0.8], { headTilt: -0.35 }),
      P(0, [0.1, 0.05], [-0.1, -0.05], [-0.5, -0.3], [0.4, 0.6], { rot: -Math.PI / 2 }),
      k,
    );
  },
};

export const SIG_COUNT = 12;

export function getPose(anim, time, progress = 0) {
  return (POSES[anim] || POSES.idle)(time, progress);
}
