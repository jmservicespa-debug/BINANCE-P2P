// Decoración navideña de JM Cambios: guirnalda de pino con luces, gorros de Santa, nieve, ramitas,
// esferas y "Felices Fiestas", con el morado y dorado de la marca más verde pino y rojo navideño.
// Se activa sola del 1 de diciembre al 6 de enero (fecha del dispositivo) y después desaparece.
// No toca tasas, montos ni WhatsApp: solo dibuja adornos en zonas libres.

export function temporadaNavidad(d = new Date()) {
  const m = d.getMonth() + 1, dia = d.getDate();
  return m === 12 || (m === 1 && dia <= 6);
}

// ?navidad=si la muestra fuera de temporada (para probar); ?navidad=no la apaga.
export function hayNavidad(d = new Date(), search = (typeof location !== 'undefined' ? location.search : '')) {
  const p = new URLSearchParams(search).get('navidad');
  if (p === 'no') return false;
  if (p === 'si') return true;
  return temporadaNavidad(d);
}

const ORO = ['#FFF6CF', '#F2C14E', '#A8781F'];
const MORADO = ['#B07AD6', '#5E1B73', '#2A0834'];
const ROJO = ['#FF8A8A', '#C8102E', '#6E0614'];
const TONOS = { oro: ORO, morado: MORADO, rojo: ROJO };
const VERDES = ['#0B2E20', '#123F2B', '#1B5638', '#276F48', '#3E8C5D'];

// Azar con semilla: los adornos salen iguales cada vez (los flyers no cambian de un día a otro).
function azar(semilla) {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ------------------------------------------------------------------ formas (compartidas por canvas y SVG)

// Agujas de pino a lo largo de una línea horizontal (guirnalda) → [x1, y1, x2, y2, verde]
function agujasGuirnalda(rnd, x0, x1, y, alto, k = 1) {
  const out = [];
  for (let x = x0; x <= x1; x += 2.4 * k) {
    const caida = Math.sin(((x - x0) / 150) * Math.PI) * 3 * k;       // ondulación suave
    for (let i = 0; i < 3; i++) {
      const bx = x + rnd() * 3 * k, by = y + caida + (rnd() - 0.5) * alto * 0.45;
      const ang = rnd() * Math.PI * 2, len = (7 + rnd() * 10) * k;
      out.push([bx, by, bx + Math.cos(ang) * len, by + Math.sin(ang) * len * 0.8, Math.floor(rnd() * VERDES.length)]);
    }
  }
  return out;
}

// Ramita de pino: tallo + agujas a ambos lados, más cortas hacia la punta.
function agujasRamita(rnd, x, y, ang, largo, k = 1) {
  const out = [], dx = Math.cos(ang), dy = Math.sin(ang);
  for (let s = 0; s < largo; s += 2.6 * k) {
    const px = x + dx * s, py = y + dy * s, f = 1 - (s / largo) * 0.45;
    for (const lado of [-1, 1]) {
      const a = ang + lado * (0.55 + rnd() * 0.5), len = (12 + rnd() * 9) * k * f;
      out.push([px, py, px + Math.cos(a) * len, py + Math.sin(a) * len, Math.floor(rnd() * VERDES.length)]);
    }
  }
  return out;
}

// Gorro de Santa en una caja de 104 × 92 (la base del gorro queda en y ≈ 80).
const GORRO = {
  cono: 'M14 76 C18 44 38 16 62 11 C78 8 90 20 93 40 C84 33 75 36 71 46 C67 56 76 66 88 76 Z',
  sombra: 'M60 12 C78 9 90 20 93 40 C84 33 75 36 71 46 C67 56 76 66 88 76 L70 76 C60 60 58 34 60 12 Z',
  piel: 'M8 72 Q3 79 8 85 Q13 91 24 88 Q36 92 48 88 Q60 92 72 88 Q84 92 93 86 Q99 79 94 71 Q86 65 74 68 Q62 64 50 68 Q38 64 26 68 Q14 65 8 72 Z',
  pompon: [93, 42, 9.5],
};

const HOJA = 'M0 0 Q6 -7 13 -4 Q14 -10 20 -9 Q19 -3 26 0 Q19 3 20 9 Q14 10 13 4 Q6 7 0 0 Z';   // hoja de acebo

// ------------------------------------------------------------------ dibujo en canvas (flyers)

const VERDES_CLAROS = ['#1F6040', '#2E7D4F', '#3E8C5D', '#58A570', '#7DBF8E'];
function trazar(g, segs, grosor, paleta = VERDES) {
  g.save(); g.lineCap = 'round'; g.lineWidth = grosor;
  paleta.forEach((color, i) => {
    g.strokeStyle = color; g.beginPath();
    for (const s of segs) if (s[4] === i) { g.moveTo(s[0], s[1]); g.lineTo(s[2], s[3]); }
    g.stroke();
  });
  g.restore();
}

function esfera(g, x, y, r, tono, hilo = 0) {
  const [claro, medio, oscuro] = TONOS[tono];
  const capH = Math.max(5, r * 0.42), capW = r * 0.62, cy = y + hilo + capH + r - 2;
  g.save();
  if (hilo) { g.strokeStyle = 'rgba(200,150,50,.95)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + hilo + 2); g.stroke(); }
  g.shadowColor = 'rgba(30,4,30,.3)'; g.shadowBlur = r * 0.9; g.shadowOffsetY = r * 0.25;
  const grad = g.createRadialGradient(x - r * 0.38, cy - r * 0.42, r * 0.08, x, cy, r * 1.05);
  grad.addColorStop(0, claro); grad.addColorStop(0.5, medio); grad.addColorStop(1, oscuro);
  g.fillStyle = grad; g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'transparent';
  if (tono !== 'oro') {
    g.save(); g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.clip();
    g.strokeStyle = 'rgba(242,193,78,.9)'; g.lineWidth = Math.max(1.5, r * 0.11);
    g.beginPath(); g.ellipse(x, cy + r * 0.05, r * 1.02, r * 0.28, 0, 0, Math.PI); g.stroke(); g.restore();
  }
  const cap = g.createLinearGradient(x - capW / 2, 0, x + capW / 2, 0);
  cap.addColorStop(0, '#9C7425'); cap.addColorStop(0.5, '#FBE3A0'); cap.addColorStop(1, '#9C7425');
  g.fillStyle = cap; g.beginPath(); g.roundRect(x - capW / 2, y + hilo, capW, capH, 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)';
  g.beginPath(); g.ellipse(x - r * 0.38, cy - r * 0.4, r * 0.2, r * 0.12, -0.7, 0, Math.PI * 2); g.fill();
  g.restore();
}

function luz(g, x, y, r, color) {
  g.save();
  const halo = g.createRadialGradient(x, y, 0, x, y, r * 3.2);
  halo.addColorStop(0, color + 'CC'); halo.addColorStop(1, color + '00');
  g.fillStyle = halo; g.beginPath(); g.arc(x, y, r * 3.2, 0, Math.PI * 2); g.fill();
  g.fillStyle = color; g.globalAlpha = 0.9; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  g.globalAlpha = 1; g.fillStyle = '#FFFBEA'; g.beginPath(); g.arc(x - r * 0.2, y - r * 0.2, r * 0.45, 0, Math.PI * 2); g.fill();
  g.restore();
}

function destello(g, x, y, s, color = '#F2C14E') {
  g.save(); g.fillStyle = color; g.shadowColor = 'rgba(255,214,120,.9)'; g.shadowBlur = s * 0.9;
  g.beginPath(); g.moveTo(x, y - s);
  g.quadraticCurveTo(x + s * 0.12, y - s * 0.12, x + s, y); g.quadraticCurveTo(x + s * 0.12, y + s * 0.12, x, y + s);
  g.quadraticCurveTo(x - s * 0.12, y + s * 0.12, x - s, y); g.quadraticCurveTo(x - s * 0.12, y - s * 0.12, x, y - s);
  g.fill(); g.restore();
}

function copo(g, x, y, r, color = '#FFFFFF', alpha = 0.95) {
  g.save(); g.translate(x, y); g.globalAlpha = alpha; g.strokeStyle = color; g.lineCap = 'round';
  g.lineWidth = Math.max(1.4, r * 0.13); g.shadowColor = 'rgba(255,255,255,.8)'; g.shadowBlur = r * 0.5;
  for (let i = 0; i < 6; i++) {
    g.rotate(Math.PI / 3); g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r);
    g.moveTo(0, -r * 0.55); g.lineTo(-r * 0.24, -r * 0.78); g.moveTo(0, -r * 0.55); g.lineTo(r * 0.24, -r * 0.78);
    g.moveTo(0, -r * 0.28); g.lineTo(-r * 0.15, -r * 0.42); g.moveTo(0, -r * 0.28); g.lineTo(r * 0.15, -r * 0.42); g.stroke();
  }
  g.restore();
}

function gorro(g, x, y, ancho, giro = -0.25) {
  g.save(); g.translate(x, y); g.rotate(giro); g.scale(ancho / 100, ancho / 100); g.translate(-50, -80);
  g.shadowColor = 'rgba(30,4,20,.35)'; g.shadowBlur = 8; g.shadowOffsetY = 3;
  const rojo = g.createLinearGradient(14, 10, 90, 76); rojo.addColorStop(0, '#E8314A'); rojo.addColorStop(1, '#9A0D22');
  g.fillStyle = rojo; g.fill(new Path2D(GORRO.cono));
  g.shadowColor = 'transparent';
  g.fillStyle = 'rgba(80,0,15,.28)'; g.fill(new Path2D(GORRO.sombra));
  g.fillStyle = '#FFFFFF'; g.fill(new Path2D(GORRO.piel));
  g.strokeStyle = 'rgba(150,140,170,.45)'; g.lineWidth = 1.6; g.stroke(new Path2D(GORRO.piel));
  const [px, py, pr] = GORRO.pompon;
  const pom = g.createRadialGradient(px - 3, py - 3, 1, px, py, pr); pom.addColorStop(0, '#FFFFFF'); pom.addColorStop(1, '#DCD6E4');
  g.fillStyle = pom; g.beginPath(); g.arc(px, py, pr, 0, Math.PI * 2); g.fill();
  g.restore();
}

function acebo(g, x, y, k = 1, giro = 0) {
  g.save(); g.translate(x, y); g.rotate(giro); g.scale(k, k);
  const hoja = new Path2D(HOJA);
  for (const [a, c] of [[-2.4, '#1B5638'], [-0.7, '#276F48']]) {
    g.save(); g.rotate(a); g.fillStyle = c; g.fill(hoja); g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 0.8; g.stroke(hoja); g.restore();
  }
  for (const [bx, by] of [[-3, 2], [4, 3], [0, -3]]) {
    const b = g.createRadialGradient(bx - 1.5, by - 1.5, 0.5, bx, by, 4.5); b.addColorStop(0, '#FF7A7A'); b.addColorStop(1, '#A30B22');
    g.fillStyle = b; g.beginPath(); g.arc(bx, by, 4.3, 0, Math.PI * 2); g.fill();
  }
  g.restore();
}

function saludo(g, x, y, size, color) {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
  g.font = `italic 600 ${size}px "Playfair Display", Georgia, serif`;
  const w = g.measureText('Felices Fiestas').width;
  g.fillText('Felices Fiestas', x, y);
  destello(g, x - w / 2 - size * 0.55, y - size * 0.05, size * 0.3);
  destello(g, x + w / 2 + size * 0.55, y - size * 0.05, size * 0.3);
  g.restore();
}

function guirnaldaArriba(g, W, semilla) {
  const rnd = azar(semilla);
  trazar(g, agujasGuirnalda(rnd, -12, W + 12, 12, 26, 1.15), 2.3);
  const colores = ['#FFD36B', '#FF5A5F', '#FFF1C2', '#FFD36B', '#C9A0FF'];
  let i = 0;
  for (let x = 26; x < W; x += 58) luz(g, x + (rnd() - 0.5) * 10, 14 + Math.sin(((x + 12) / 150) * Math.PI) * 3 + (rnd() - 0.5) * 8, 4.2, colores[i++ % colores.length]);
}

function esquinas(g, W, H, semilla) {
  const rnd = azar(semilla);
  trazar(g, agujasRamita(rnd, -16, H + 6, -0.6, 150, 1.25), 2.6, VERDES_CLAROS);
  trazar(g, agujasRamita(rnd, W + 16, H + 6, Math.PI + 0.6, 150, 1.25), 2.6, VERDES_CLAROS);
  acebo(g, 40, H - 44, 1.6, 0.3); acebo(g, W - 40, H - 44, 1.6, -0.3);
  esfera(g, 96, H - 72, 13, 'oro'); esfera(g, W - 96, H - 72, 13, 'rojo');
}

// Posiciones pensadas para cada plantilla (zonas libres: entre el logo y "DESDE…", remolinos morados, esquinas).
const CUADRADO = {
  gorro: [82, 50, 70, -0.28],
  esferas: [[470, 18, 14, 'rojo', 10], [536, 20, 11, 'oro', 22], [655, 20, 12, 'oro', 18], [706, 18, 13, 'morado', 8]],
  saludo: [592, 94, 31, '#531463'],
  destellos: [[92, 200, 10], [176, 246, 7], [252, 166, 8]],
  copos: [[880, 186, 17], [1006, 244, 12], [1046, 158, 9], [952, 142, 8], [24, 862, 10], [1056, 862, 10]],
};
const LAYOUT = {
  CL: CUADRADO, EU: CUADRADO, BRVE: CUADRADO,
  CO: { ...CUADRADO, saludo: [576, 94, 27, '#531463'], esferas: CUADRADO.esferas.map((e) => (e[0] > 690 ? [690, ...e.slice(1)] : e)) },
  TCOVE: {
    gorro: [104, 62, 64, -0.28],
    esferas: [[868, 18, 18, 'oro', 34], [936, 20, 14, 'rojo', 62], [1004, 18, 16, 'oro', 24]],
    saludo: [640, 100, 38, '#F7DFA0'],
    destellos: [[840, 300, 7], [1030, 320, 9]],
    copos: [[960, 150, 9], [1046, 230, 12], [60, 1590, 14], [1020, 1600, 14], [540, 1622, 9], [300, 1612, 7], [780, 1612, 7]],
  },
};

export function decorarFlyer(g, W, H, clave, activo = hayNavidad()) {
  const L = LAYOUT[clave];
  if (!activo || !L) return;
  const semilla = [...clave].reduce((a, c) => a * 31 + c.charCodeAt(0), 7);
  for (const [x, y, r] of L.copos) copo(g, x, y, r);
  for (const [x, y, s] of L.destellos) destello(g, x, y, s);
  guirnaldaArriba(g, W, semilla);
  for (const [x, y, r, tono, hilo] of L.esferas) esfera(g, x, y, r, tono, hilo);
  esquinas(g, W, H, semilla + 1);
  const [sx, sy, size, color] = L.saludo; saludo(g, sx, sy, size, color);
  const [hx, hy, ancho, giro] = L.gorro; gorro(g, hx, hy, ancho, giro);
}

// ------------------------------------------------------------------ página web (cotizador)

const r1 = (n) => Math.round(n * 10) / 10;
function svgAgujas(segs, grosor) {
  return VERDES.map((c, i) => {
    const d = segs.filter((s) => s[4] === i).map((s) => `M${r1(s[0])} ${r1(s[1])}L${r1(s[2])} ${r1(s[3])}`).join('');
    return d ? `<path d="${d}" stroke="${c}" stroke-width="${grosor}" stroke-linecap="round" fill="none"/>` : '';
  }).join('');
}

let nid = 0;
function svgEsfera(cx, cy, r, tono, hilo = 0) {
  const [c, m, o] = TONOS[tono], id = `nve${nid++}`, capH = Math.max(4, r * 0.42), capW = r * 0.62, by = cy + hilo + capH + r - 1;
  const franja = tono === 'oro' ? '' : `<path d="M${cx - r} ${r1(by + 2)}Q${cx} ${r1(by + r * 0.62)} ${cx + r} ${r1(by + 2)}" fill="none" stroke="#F2C14E" stroke-width="${r1(Math.max(1.3, r * 0.11))}" opacity=".9" clip-path="url(#${id}c)"/>`;
  return `<defs><radialGradient id="${id}" cx="32%" cy="30%" r="75%"><stop offset="0" stop-color="${c}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${o}"/></radialGradient>`
    + `<clipPath id="${id}c"><circle cx="${cx}" cy="${r1(by)}" r="${r}"/></clipPath></defs>`
    + (hilo ? `<line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy + hilo + 1}" stroke="#C9963A" stroke-width="1.3"/>` : '')
    + `<rect x="${r1(cx - capW / 2)}" y="${cy + hilo}" width="${r1(capW)}" height="${r1(capH)}" rx="1.5" fill="#D9AE52"/>`
    + `<circle cx="${cx}" cy="${r1(by)}" r="${r}" fill="url(#${id})"/>${franja}`
    + `<ellipse cx="${r1(cx - r * 0.38)}" cy="${r1(by - r * 0.4)}" rx="${r1(r * 0.2)}" ry="${r1(r * 0.12)}" fill="#fff" opacity=".75"/>`;
}

function svgGorro(ancho, cls = 'nv-gorro') {
  const id = `nvg${nid++}`, [px, py, pr] = GORRO.pompon;
  return `<svg class="${cls}" viewBox="0 0 104 92" width="${ancho}" height="${r1(ancho * 0.885)}" aria-hidden="true">`
    + `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#E8314A"/><stop offset="1" stop-color="#9A0D22"/></linearGradient></defs>`
    + `<path d="${GORRO.cono}" fill="url(#${id})"/><path d="${GORRO.sombra}" fill="#50000F" opacity=".28"/>`
    + `<path d="${GORRO.piel}" fill="#fff" stroke="#968CAA" stroke-opacity=".45" stroke-width="1.6"/>`
    + `<circle cx="${px}" cy="${py}" r="${pr}" fill="#fff" stroke="#DCD6E4" stroke-width="1.2"/></svg>`;
}

const svgCopo = (s, color = '#fff') => `<svg viewBox="-12 -12 24 24" width="${s}" height="${s}"><g stroke="${color}" stroke-width="1.5" stroke-linecap="round" fill="none">`
  + [0, 60, 120, 180, 240, 300].map((a) => `<g transform="rotate(${a})"><path d="M0 0V-11M0-6L-2.6-8.6M0-6L2.6-8.6M0-3L-1.7-4.6M0-3L1.7-4.6"/></g>`).join('') + '</g></svg>';
const chispa = (s) => `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z" fill="#F2C14E"/></svg>`;

function htmlGuirnalda() {
  const W = 520, rnd = azar(2026);
  const tile = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} 40" width="${W}" height="40">${svgAgujas(agujasGuirnalda(rnd, -14, W + 14, 16, 22, 1), 2.1)}</svg>`;
  const luces = Array.from({ length: 28 }, (_, i) => `<i style="left:${r1((i + 0.5) * 100 / 28)}%;--c:${['#FFD36B', '#FF5A5F', '#FFF1C2', '#C9A0FF'][i % 4]};--d:${r1((i % 5) * 0.45)}s;top:${10 + (i % 3) * 4}px"></i>`).join('');
  return `<div class="nv-guirnalda" aria-hidden="true" style="background-image:url('data:image/svg+xml,${encodeURIComponent(tile)}')">${luces}</div>`;
}

function htmlRamaCard() {
  const rnd = azar(77);
  const agujas = svgAgujas([...agujasRamita(rnd, 168, 6, Math.PI + 0.18, 120, 0.85), ...agujasRamita(rnd, 168, 10, Math.PI - 0.5, 70, 0.75)], 1.8);
  const esferas = [[96, 14, 11, 'oro', 18], [124, 16, 8, 'rojo', 34], [146, 12, 12, 'morado', 10], [72, 16, 8, 'rojo', 6]]
    .map(([x, y, r, t, h], i) => `<g class="nv-e" style="--d:${i * 0.4}s">${svgEsfera(x, y, r, t, h)}</g>`).join('');
  const acebos = `<g transform="translate(150 12)"><path d="${HOJA}" fill="#1B5638" transform="rotate(-140)"/><path d="${HOJA}" fill="#276F48" transform="rotate(-40)"/><circle cx="-3" cy="2" r="4" fill="#C8102E"/><circle cx="4" cy="3" r="4" fill="#B00C25"/><circle cx="0" cy="-3" r="4" fill="#D8213A"/></g>`;
  return `<svg class="nv-rama" viewBox="0 0 176 90" width="176" height="90" aria-hidden="true">${agujas}${esferas}${acebos}</svg>`;
}

function htmlPinos() {
  const pino = (x, h, star) => {
    const w = h * 0.62, y = 120 - 14;
    const capas = [0, 1, 2].map((i) => { const t = y - h + i * h * 0.26, ww = w * (0.5 + i * 0.25); return `<path d="M${x} ${r1(t)}L${r1(x + ww)} ${r1(t + h * 0.42)}H${r1(x - ww)}Z" fill="${VERDES[2 + (i % 2)]}"/>`; }).join('');
    const nieve = `<path d="M${r1(x - w * 0.5)} ${r1(y - h * 0.32)}q${r1(w * 0.25)} 5 ${r1(w * 0.5)} 0t${r1(w * 0.5)} 0" stroke="#fff" stroke-width="3" fill="none" opacity=".9"/>`;
    const tronco = `<rect x="${r1(x - h * 0.05)}" y="${r1(y - h * 0.1)}" width="${r1(h * 0.1)}" height="${r1(h * 0.14)}" fill="#5B3A29"/>`;
    const estrella = star ? `<g transform="translate(${x} ${r1(y - h - 8)}) scale(1.8)"><path d="M0-11L3.2-3.5 11-3.4 4.8 1.5 7 9 0 4.6-7 9-4.8 1.5-11-3.4-3.2-3.5Z" fill="#F2C14E" class="nv-estrella"/></g>` : '';
    const bolas = star ? [[-0.25, 0.55, '#C8102E'], [0.22, 0.7, '#F2C14E'], [-0.1, 0.85, '#7B2E95'], [0.3, 0.9, '#C8102E']].map(([fx, fy, c]) => `<circle cx="${r1(x + fx * w)}" cy="${r1(y - h + fy * h)}" r="3.2" fill="${c}"/>`).join('') : '';
    return tronco + capas + nieve + bolas + estrella;
  };
  const arboles = [[60, 52], [118, 74], [176, 46], [600, 96, true], [548, 58], [656, 64], [1020, 50], [1080, 78], [1140, 54]].map(([x, h, s]) => pino(x, h, s)).join('');
  return `<div class="nv-pinos" aria-hidden="true"><svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice">${arboles}`
    + `<path d="M0 108Q150 96 300 106T600 104T900 106T1200 102V120H0Z" fill="#fff"/><path d="M0 108Q150 96 300 106T600 104T900 106T1200 102" stroke="#E4DAF0" stroke-width="2" fill="none"/></svg></div>`;
}

export function aplicarNavidadWeb(activo = hayNavidad()) {
  if (!activo || typeof document === 'undefined') return;
  document.documentElement.classList.add('navidad');
  const $q = (s) => document.querySelector(s), $all = (s) => document.querySelectorAll(s);
  // Gorro en el logo y en el botón de WhatsApp
  $q('.topbar .brand .mark')?.insertAdjacentHTML('beforeend', svgGorro(26));
  $q('.wa-float')?.insertAdjacentHTML('beforeend', svgGorro(34, 'nv-gorro nv-gorro-wa'));
  // Cinta "Felices Fiestas" + guirnalda con luces bajo el menú
  $q('.topbar')?.insertAdjacentHTML('afterend', `<div class="nv-cinta" role="note"><i aria-hidden="true">${chispa(10)}</i><span><em>Felices Fiestas</em> · Esta Navidad, envía cariño a tu familia, sin comisión</span><i aria-hidden="true">${chispa(10)}</i></div>${htmlGuirnalda()}`);
  // Ramita con esferas y acebo en el cuadro de cotización
  $q('#cotizar')?.insertAdjacentHTML('afterbegin', htmlRamaCard());
  // Destellos y copos suaves en la portada
  $q('.hero-wrap')?.insertAdjacentHTML('afterbegin', `<div class="nv-chispas" aria-hidden="true">${[14, 9, 12, 7, 10].map((s, i) => `<i style="--i:${i}">${chispa(s)}</i>`).join('')}${[30, 22, 18].map((s, i) => `<b style="--i:${i}">${svgCopo(s, '#B9A0DA')}</b>`).join('')}</div>`);
  // Nieve cayendo en las franjas moradas
  $all('.band.dark').forEach((b) => b.insertAdjacentHTML('afterbegin', '<div class="nv-nieve" aria-hidden="true"><i></i><i></i></div>'));
  // Gorritos en las banderas de destinos
  $all('.dest-links .fl').forEach((f) => f.insertAdjacentHTML('beforeend', svgGorro(22, 'nv-gorro nv-gorro-fl')));
  // Fila de pinos nevados antes del pie
  $q('footer.pie')?.insertAdjacentHTML('beforebegin', htmlPinos());
}
