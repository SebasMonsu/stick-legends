// Utilidades de color: aclarar / oscurecer un color hex.
export function shade(hex, amt) {
  if (!hex || hex[0] !== '#') return hex;
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  let r = (n >> 16) & 255;
  let g = (n >> 8) & 255;
  let b = n & 255;
  const t = amt > 0 ? 255 : 0;
  const k = Math.abs(amt);
  r = Math.round(r + (t - r) * k);
  g = Math.round(g + (t - g) * k);
  b = Math.round(b + (t - b) * k);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

function hexToHsl(hex) {
  let h = hex.slice(1);
  if (h.length === 3) h = h.split('').map((c) => c + c).join('');
  const n = parseInt(h, 16);
  const r = ((n >> 16) & 255) / 255;
  const g = ((n >> 8) & 255) / 255;
  const b = (n & 255) / 255;
  const mx = Math.max(r, g, b);
  const mn = Math.min(r, g, b);
  const l = (mx + mn) / 2;
  if (mx === mn) return [0, 0, l];
  const d = mx - mn;
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
  let hh;
  if (mx === r) hh = (g - b) / d + (g < b ? 6 : 0);
  else if (mx === g) hh = (b - r) / d + 2;
  else hh = (r - g) / d + 4;
  return [hh * 60, s, l];
}

function hslToHex(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    const a = s * Math.min(l, 1 - l);
    const c = l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1));
    return Math.round(Math.max(0, Math.min(1, c)) * 255);
  };
  return `#${((1 << 24) | (f(0) << 16) | (f(8) << 8) | f(4)).toString(16).slice(1)}`;
}

// COLORES de los personajes: 0 = normal, 1 azul, 2 verde, 3 rojo, 4 violeta, 5 dorado, 6 negro
export const COLOR_NAMES = ['NORMAL', 'AZUL', 'VERDE', 'ROJO', 'VIOLETA', 'DORADO', 'NEGRO'];
export const COLOR_SWATCH = ['#ffffff', '#3a7bff', '#3fd45c', '#ff3a2a', '#b45aff', '#ffc83a', '#22222a'];
const HUES = [0, 218, 128, 2, 282, 44, 0];

export function recolor(colors, v) {
  if (!v || !colors) return colors;
  const out = {};
  for (const [k, c] of Object.entries(colors)) {
    if (typeof c !== 'string' || c[0] !== '#' || (c.length !== 7 && c.length !== 4)) { out[k] = c; continue; }
    let [h, s, l] = hexToHsl(c);
    if (v === 6) {
      l = l * 0.35;
      s *= 0.4;
    } else {
      if (s < 0.12) {
        // negro / gris / blanco: se tiñe
        if (l < 0.25) l = 0.3;
        else if (l > 0.85) l = 0.78;
      }
      h = HUES[v];
      s = v === 5 ? 0.88 : Math.max(s, 0.6);
      if (v === 5) l = Math.min(0.78, l * 1.05 + 0.12);
    }
    out[k] = hslToHex(h, s, l);
  }
  return out;
}
