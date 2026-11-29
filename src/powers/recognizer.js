// Reconocedor de dibujos (algoritmo "$P point-cloud", sirve para dibujos de varios trazos).
// Compara lo que dibujás con plantillas y devuelve la más parecida.
// Para enseñarle un dibujo nuevo, agregá una plantilla a TEMPLATES (trazos en una caja de 0 a 100).
const N = 32;

const circle = (cx, cy, r, n = 24) => Array.from({ length: n + 1 }, (_, i) => {
  const a = (i / n) * Math.PI * 2;
  return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
});

export const TEMPLATES = [
  // espada: hoja + guarda + mango
  { kind: 'espada', strokes: [[[50, 0], [50, 72]], [[28, 72], [72, 72]], [[50, 72], [50, 100]]] },
  { kind: 'espada', strokes: [[[50, 0], [44, 10], [44, 72], [56, 72], [56, 10], [50, 0]], [[30, 72], [70, 72]], [[50, 72], [50, 100]]] },
  { kind: 'espada', strokes: [[[90, 10], [25, 75]], [[15, 60], [40, 85]], [[25, 75], [10, 90]]] },
  { kind: 'espada', strokes: [[[10, 10], [75, 75]], [[60, 85], [85, 60]], [[75, 75], [90, 90]]] },
  // casa: techo triangular + paredes
  { kind: 'casa', strokes: [[[10, 45], [50, 5], [90, 45]], [[18, 45], [18, 100], [82, 100], [82, 45]]] },
  { kind: 'casa', strokes: [[[15, 45], [15, 100], [85, 100], [85, 45], [15, 45], [50, 5], [85, 45]]] },
  { kind: 'casa', strokes: [[[10, 45], [50, 5], [90, 45], [10, 45]], [[18, 45], [18, 100], [82, 100], [82, 45]], [[42, 100], [42, 70], [58, 70], [58, 100]]] },
  // muro: rectángulo alto
  { kind: 'muro', strokes: [[[35, 0], [65, 0], [65, 100], [35, 100], [35, 0]]] },
  { kind: 'muro', strokes: [[[38, 0], [38, 100]], [[62, 0], [62, 100]], [[38, 0], [62, 0]], [[38, 100], [62, 100]]] },
  // plataforma: rectángulo largo y finito
  { kind: 'plataforma', strokes: [[[0, 44], [100, 44], [100, 56], [0, 56], [0, 44]]] },
  { kind: 'plataforma', strokes: [[[0, 50], [100, 50]]] },
  { kind: 'plataforma', strokes: [[[0, 46], [100, 46]], [[0, 54], [100, 54]]] },
  // pelota: círculo
  { kind: 'pelota', strokes: [circle(50, 50, 48)] },
  { kind: 'pelota', strokes: [circle(50, 50, 48, 20).reverse()] },
];

// las plantillas se preparan la primera vez que se usan
let prepared = null;
function templates() {
  if (!prepared) prepared = TEMPLATES.map((t) => ({ ...t, points: normalize(toPoints(t.strokes.map((s) => s.map(([x, y]) => ({ x, y }))))) }));
  return prepared;
}

function toPoints(strokes) {
  const pts = [];
  strokes.forEach((s, id) => s.forEach((p) => pts.push({ x: p.x, y: p.y, id })));
  return pts;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

function pathLength(pts) {
  let d = 0;
  for (let i = 1; i < pts.length; i++) if (pts[i].id === pts[i - 1].id) d += dist(pts[i - 1], pts[i]);
  return d;
}

function resample(points, n) {
  const pts = points.map((p) => ({ ...p }));
  const I = pathLength(pts) / (n - 1);
  let D = 0;
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    if (pts[i].id !== pts[i - 1].id) continue;
    const d = dist(pts[i - 1], pts[i]);
    if (D + d >= I && d > 0) {
      const q = {
        x: pts[i - 1].x + ((I - D) / d) * (pts[i].x - pts[i - 1].x),
        y: pts[i - 1].y + ((I - D) / d) * (pts[i].y - pts[i - 1].y),
        id: pts[i].id,
      };
      out.push(q);
      pts.splice(i, 0, q);
      D = 0;
    } else D += d;
  }
  while (out.length < n) out.push({ ...pts[pts.length - 1] });
  return out.slice(0, n);
}

function normalize(points) {
  let pts = resample(points, N);
  const minX = Math.min(...pts.map((p) => p.x));
  const maxX = Math.max(...pts.map((p) => p.x));
  const minY = Math.min(...pts.map((p) => p.y));
  const maxY = Math.max(...pts.map((p) => p.y));
  const size = Math.max(maxX - minX, maxY - minY) || 1;
  pts = pts.map((p) => ({ x: (p.x - minX) / size, y: (p.y - minY) / size, id: p.id }));
  const cx = pts.reduce((s, p) => s + p.x, 0) / N;
  const cy = pts.reduce((s, p) => s + p.y, 0) / N;
  return pts.map((p) => ({ x: p.x - cx, y: p.y - cy, id: p.id }));
}

function cloudDistance(a, b, start) {
  const matched = new Array(N).fill(false);
  let sum = 0;
  let i = start;
  do {
    let min = Infinity;
    let index = -1;
    for (let j = 0; j < N; j++) {
      if (matched[j]) continue;
      const d = dist(a[i], b[j]);
      if (d < min) { min = d; index = j; }
    }
    matched[index] = true;
    sum += (1 - ((i - start + N) % N) / N) * min;
    i = (i + 1) % N;
  } while (i !== start);
  return sum;
}

function match(a, b) {
  const step = Math.floor(Math.sqrt(N));
  let min = Infinity;
  for (let i = 0; i < N; i += step) min = Math.min(min, cloudDistance(a, b, i), cloudDistance(b, a, i));
  return min;
}

// strokes: [[{x,y}, ...], ...] en cualquier escala. Devuelve { kind, score } o null.
export function recognize(strokes) {
  const pts = toPoints(strokes.filter((s) => s.length > 1));
  if (pts.length < 4 || pathLength(pts) < 20) return null;
  const cloud = normalize(pts);
  let best = null;
  for (const t of templates()) {
    const d = match(cloud, t.points);
    if (!best || d < best.d) best = { kind: t.kind, d };
  }
  return best;
}
