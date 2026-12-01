// Decoración navideña de JM Cambios: elegante, con los colores de la marca (morado + dorado).
// Se activa sola del 1 de diciembre al 6 de enero (fecha del dispositivo) y después desaparece.
// No toca tasas, montos ni WhatsApp: solo dibuja adornos en zonas libres.

// Estilo elegido: 'colgantes' (esferas colgando + destellos) o 'marco' (marco dorado + "Felices Fiestas").
export const NAVIDAD_ESTILO = 'colgantes';

export function temporadaNavidad(d = new Date()) {
  const m = d.getMonth() + 1, dia = d.getDate();
  return m === 12 || (m === 1 && dia <= 6);
}

// Permite ver la decoración fuera de temporada o probar el otro estilo: ?navidad=colgantes | marco | no
export function estiloNavidad(d = new Date(), search = (typeof location !== 'undefined' ? location.search : '')) {
  const p = new URLSearchParams(search).get('navidad');
  if (p === 'no') return null;
  if (p === 'colgantes' || p === 'marco') return p;
  return temporadaNavidad(d) ? NAVIDAD_ESTILO : null;
}

const ORO = ['#FFF6CF', '#F2C14E', '#A8781F'];
const MORADO = ['#B07AD6', '#5E1B73', '#2A0834'];

// ------------------------------------------------------------------ dibujo en canvas (flyers)

function esfera(g, x, len, r, tono, top = 0) {
  const [claro, medio, oscuro] = tono === 'oro' ? ORO : MORADO;
  const capH = Math.max(6, r * 0.42), capW = r * 0.62, cy = top + len + capH + r - 2;
  g.save();
  g.strokeStyle = 'rgba(200,150,50,.95)'; g.lineWidth = 2;               // hilo
  g.beginPath(); g.moveTo(x, top); g.lineTo(x, top + len + 2); g.stroke();
  g.shadowColor = 'rgba(40,6,50,.28)'; g.shadowBlur = r * 0.9; g.shadowOffsetY = r * 0.25;
  const grad = g.createRadialGradient(x - r * 0.38, cy - r * 0.42, r * 0.08, x, cy, r * 1.05);
  grad.addColorStop(0, claro); grad.addColorStop(0.5, medio); grad.addColorStop(1, oscuro);
  g.fillStyle = grad; g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.fill();
  g.shadowColor = 'transparent';
  if (tono !== 'oro') {                                                      // franja dorada fina en las moradas
    g.save(); g.beginPath(); g.arc(x, cy, r, 0, Math.PI * 2); g.clip();
    g.strokeStyle = 'rgba(242,193,78,.85)'; g.lineWidth = Math.max(1.5, r * 0.11);
    g.beginPath(); g.ellipse(x, cy + r * 0.05, r * 1.02, r * 0.28, 0, 0, Math.PI); g.stroke(); g.restore();
  }
  const cap = g.createLinearGradient(x - capW / 2, 0, x + capW / 2, 0);    // tapita
  cap.addColorStop(0, '#9C7425'); cap.addColorStop(0.5, '#FBE3A0'); cap.addColorStop(1, '#9C7425');
  g.fillStyle = cap; g.beginPath(); g.roundRect(x - capW / 2, top + len, capW, capH, 2); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)';                                    // brillo
  g.beginPath(); g.ellipse(x - r * 0.38, cy - r * 0.4, r * 0.2, r * 0.12, -0.7, 0, Math.PI * 2); g.fill();
  g.restore();
}

function destello(g, x, y, s, color = '#F2C14E', alpha = 1) {
  g.save(); g.globalAlpha = alpha; g.fillStyle = color;
  g.shadowColor = 'rgba(255,214,120,.9)'; g.shadowBlur = s * 0.9;
  g.beginPath(); g.moveTo(x, y - s);
  g.quadraticCurveTo(x + s * 0.12, y - s * 0.12, x + s, y);
  g.quadraticCurveTo(x + s * 0.12, y + s * 0.12, x, y + s);
  g.quadraticCurveTo(x - s * 0.12, y + s * 0.12, x - s, y);
  g.quadraticCurveTo(x - s * 0.12, y - s * 0.12, x, y - s);
  g.fill(); g.restore();
}

function saludo(g, x, y, size, color, chispa = '#E2A93B') {
  g.save(); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = color;
  g.font = `italic 600 ${size}px "Playfair Display", Georgia, serif`;
  const w = g.measureText('Felices Fiestas').width;
  g.fillText('Felices Fiestas', x, y);
  destello(g, x - w / 2 - size * 0.55, y - size * 0.05, size * 0.3, chispa);
  destello(g, x + w / 2 + size * 0.55, y - size * 0.05, size * 0.3, chispa);
  g.restore();
}

function marco(g, W, H, oro = '#D9A93E') {
  g.save();
  g.strokeStyle = oro; g.lineWidth = 3; g.strokeRect(14, 14, W - 28, H - 28);
  g.globalAlpha = 0.7; g.lineWidth = 1.2; g.strokeRect(22, 22, W - 44, H - 44);
  g.restore();
  for (const [x, y] of [[18, 18], [W - 18, 18], [18, H - 18], [W - 18, H - 18]]) destello(g, x, y, 15, '#F2C14E');
}

// Posiciones pensadas para cada plantilla (zonas libres entre el logo y la etiqueta "DESDE…").
const ESFERAS = [[468, 28, 19, 'oro'], [526, 56, 14, 'morado'], [584, 18, 21, 'morado'], [642, 44, 17, 'oro'], [698, 24, 13, 'morado']];
const DESTELLOS = [[92, 196, 10], [176, 244, 7], [252, 166, 8], [846, 182, 9], [930, 146, 12], [1012, 214, 8], [1048, 132, 6]];
const PLANTILLA = { esferas: ESFERAS, destellos: DESTELLOS, saludo: [592, 84, 34, '#531463'] };
const LAYOUT = {
  CL: PLANTILLA, EU: PLANTILLA, BRVE: PLANTILLA,
  CO: { esferas: ESFERAS, destellos: DESTELLOS, saludo: [574, 84, 29, '#531463'] },   // la etiqueta "DESDE COLOMBIA" es más ancha
  // Calculadora Colombia → Venezuela (1080 × 1920, fondo oscuro: esferas doradas para que se vean)
  TCOVE: { esferas: [[520, 30, 22, 'oro'], [586, 64, 15, 'oro'], [652, 16, 25, 'oro'], [718, 48, 17, 'oro'], [778, 26, 13, 'oro']],
    destellos: [[880, 110, 10], [972, 76, 13], [1030, 150, 7], [840, 160, 6], [1010, 1740, 9], [70, 1730, 8]], saludo: [640, 96, 38, '#F7DFA0'] },
};

export function decorarFlyer(g, W, H, clave, estilo) {
  const L = LAYOUT[clave];
  if (!estilo || !L) return;
  if (estilo === 'marco') {
    marco(g, W, H);
    const [x, y, size, color] = L.saludo;
    saludo(g, x, y, size, color);
    return;
  }
  for (const [x, len, r, tono] of L.esferas) esfera(g, x, len, r, tono);
  for (const [x, y, s] of L.destellos) destello(g, x, y, s);
}

// ------------------------------------------------------------------ página web (cotizador)

const svgEsfera = (id, tono, r) => {
  const [c, m, o] = tono === 'oro' ? ORO : MORADO;
  const franja = tono === 'oro' ? '' : `<path d="M${-r} 2 Q0 ${r * 0.62} ${r} 2" fill="none" stroke="#F2C14E" stroke-width="${Math.max(1.4, r * 0.11)}" opacity=".85" clip-path="url(#${id}c)"/>`;
  return `<defs><radialGradient id="${id}" cx="32%" cy="30%" r="75%"><stop offset="0" stop-color="${c}"/><stop offset=".5" stop-color="${m}"/><stop offset="1" stop-color="${o}"/></radialGradient>`
    + `<clipPath id="${id}c"><circle r="${r}"/></clipPath></defs><circle r="${r}" fill="url(#${id})"/>${franja}`
    + `<ellipse cx="${-r * 0.38}" cy="${-r * 0.4}" rx="${r * 0.2}" ry="${r * 0.12}" transform="rotate(-40 ${-r * 0.38} ${-r * 0.4})" fill="#fff" opacity=".75"/>`;
};

function htmlColgantes() {
  const items = [[0, 22, 11, 'oro'], [26, 40, 8, 'morado'], [52, 14, 12, 'morado'], [78, 32, 9, 'oro']];
  const svg = items.map(([x, len, r, tono], i) => {
    const capH = Math.max(5, r * 0.42), capW = r * 0.62, cy = len + capH + r - 1;
    return `<g transform="translate(${x + 14} 0)"><g class="nv-e" style="--d:${i * 0.35}s">`
      + `<line x1="0" y1="0" x2="0" y2="${len + 1}" stroke="#C9963A" stroke-width="1.3"/>`
      + `<rect x="${-capW / 2}" y="${len}" width="${capW}" height="${capH}" rx="1.5" fill="#D9AE52"/>`
      + `<g transform="translate(0 ${cy})">${svgEsfera(`nvg${i}`, tono, r)}</g></g></g>`;
  }).join('');
  return `<svg class="nv-colgantes" viewBox="0 0 120 84" width="120" height="84" aria-hidden="true">${svg}</svg>`;
}

const chispa = (s) => `<svg viewBox="-10 -10 20 20" width="${s}" height="${s}"><path d="M0-10Q1.2-1.2 10 0Q1.2 1.2 0 10Q-1.2 1.2-10 0Q-1.2-1.2 0-10Z" fill="#F2C14E"/></svg>`;

export function aplicarNavidadWeb(estilo = estiloNavidad()) {
  if (!estilo || typeof document === 'undefined') return;
  const root = document.documentElement;
  root.classList.add('navidad', `navidad-${estilo}`);
  const card = document.getElementById('cotizar');
  if (estilo === 'colgantes') {
    if (card) card.insertAdjacentHTML('afterbegin', htmlColgantes());
    const hero = document.querySelector('.hero-wrap');
    if (hero) hero.insertAdjacentHTML('afterbegin', `<div class="nv-chispas" aria-hidden="true">${[14, 9, 12, 7, 10].map((s, i) => `<i style="--i:${i}">${chispa(s)}</i>`).join('')}</div>`);
  } else {
    const bar = document.querySelector('.topbar');
    if (bar) bar.insertAdjacentHTML('afterend', `<div class="nv-cinta" role="note"><i aria-hidden="true">${chispa(10)}</i><span><em>Felices Fiestas</em> · Esta Navidad, envía cariño a tu familia, sin comisión</span><i aria-hidden="true">${chispa(10)}</i></div>`);
  }
}
