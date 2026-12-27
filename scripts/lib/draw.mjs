// Small SVG helpers: text as outlines (GitHub blocks web fonts in images), felt-style shapes and the duck.
import fs from "node:fs";

const FONT = JSON.parse(fs.readFileSync(new URL("../glyphs.json", import.meta.url), "utf8"));
export const C = { ink: "#131313", coal: "#1f1f1e", line: "#3a3936", grey: "#a3a097", bone: "#eeede9", duck: "#ffd23a" };
export const n = (v) => +v.toFixed(1);
export const rng = (seed) => () => {
  seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

export const width = (s, size, face = "text", track = 0) =>
  [...s].reduce((w, c) => w + ((FONT[face][c] ?? FONT[face]["-"])[0] / 1000) * size + track, 0);

export function letters(s, size, face, track = 0) {
  let x = 0;
  return [...s].map((c) => {
    const [adv, d] = FONT[face][c] ?? FONT[face]["-"];
    const at = x;
    x += (adv / 1000) * size + track;
    return { c, d, x: at, w: (adv / 1000) * size, k: size / 1000 };
  });
}

/** One line of text. anchor: start | middle | end. */
export function text(s, x, y, size, { face = "text", fill = C.bone, anchor = "start", track = 0, extra = "" } = {}) {
  const w = width(s, size, face, track);
  const x0 = anchor === "end" ? x - w : anchor === "middle" ? x - w / 2 : x;
  const body = letters(s, size, face, track)
    .filter((l) => l.d)
    .map((l) => `<path transform="translate(${n(l.x / l.k)})" d="${l.d}"/>`)
    .join("");
  return `<g ${extra} fill="${fill}" transform="translate(${n(x0)} ${n(y)}) scale(${size / 1000})">${body}</g>`;
}

export function wrap(s, max, size, face = "text") {
  const lines = [""];
  for (const word of s.split(" ")) {
    const next = lines.at(-1) ? `${lines.at(-1)} ${word}` : word;
    if (width(next, size, face) > max && lines.at(-1)) lines.push(word);
    else lines[lines.length - 1] = next;
  }
  return lines;
}
export const para = (s, x, y, max, size, lh, o = {}) =>
  wrap(s, max, size, o.face).map((l, i) => text(l, x, y + i * lh, size, o)).join("");

/** Page wrapper: title and description for screen readers, grain, and a reduced-motion switch. */
export function svg(w, h, { title, desc = "", css = "", defs = "", round = 18, bg = C.ink }, body) {
  const r = rng(7);
  let light = "", dark = "";
  for (let i = 0; i < 260; i++) {
    const dot = `M${n(r() * 180)} ${n(r() * 180)}h1.1`;
    if (i % 2) light += dot;
    else dark += dot;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d"><title id="t">${esc(title)}</title><desc id="d">${esc(desc)}</desc><style>${css}@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style><defs><clipPath id="page"><rect width="${w}" height="${h}" rx="${round}"/></clipPath><pattern id="grain" width="180" height="180" patternUnits="userSpaceOnUse"><path d="${light}" stroke="#fff" stroke-opacity=".13" stroke-width="1.1"/><path d="${dark}" stroke="#000" stroke-opacity=".3" stroke-width="1.1"/></pattern>${defs}</defs><g clip-path="url(#page)"><rect width="${w}" height="${h}" fill="${bg}"/>${body}<rect width="${w}" height="${h}" fill="url(#grain)"/></g></svg>\n`;
}

/* ---------- felt ---------- */
export const blob = (p) => {
  const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  const s = m(p.at(-1), p[0]);
  return `M${n(s[0])} ${n(s[1])}` + p.map((q, i) => { const e = m(q, p[(i + 1) % p.length]); return `Q${q[0]} ${q[1]} ${n(e[0])} ${n(e[1])}`; }).join("") + "Z";
};
export const oval = (x, y, rx, ry = rx) => `M${n(x - rx)} ${y}a${rx} ${ry} 0 1 0 ${n(rx * 2)} 0a${rx} ${ry} 0 1 0 ${n(-rx * 2)} 0Z`;
export const star = (x, y, r) => "M" + Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * Math.PI * 2 - Math.PI / 2, k = i % 2 ? r * 0.48 : r; return `${n(x + Math.cos(t) * k)} ${n(y + Math.sin(t) * k)}`; }).join("L") + "Z";
/** st: [centre x, centre y, scale] of the stitched line inside the shape. */
export function felt(d, fill, { sh = 4, st, sc = "#fff" } = {}) {
  let o = sh ? `<path d="${d}" fill="#000" fill-opacity=".28" transform="translate(${n(sh * 0.3)} ${n(sh * 0.7)})"/>` : "";
  o += `<path d="${d}" fill="${fill}" stroke="#000" stroke-opacity=".16" stroke-width="1.5"/>`;
  if (st) o += `<path d="${d}" fill="none" stroke="${sc}" stroke-opacity=".85" stroke-width="2.4" stroke-dasharray="7 5" stroke-linecap="round" transform="translate(${n(st[0] * (1 - st[2]))} ${n(st[1] * (1 - st[2]))}) scale(${st[2]})"/>`;
  return o;
}
const thread = (d, c, w, dash = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash && ` stroke-dasharray="${dash}"`}/>`;

const YL = "#ffcf2b", YD = "#e79a10", OR = "#ff8a1f", LE = "#7d4a2c", RE = "#ff3f57";
export const duckDefs = `<linearGradient id="lens" x1="0" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="#8ff4ff"/><stop offset=".45" stop-color="#22b5f0"/><stop offset="1" stop-color="#5a2be0"/></linearGradient>`;
export const duckCss = `.lid{animation:blink 5.2s infinite}@keyframes blink{0%,93%,100%{transform:scaleY(0)}96%{transform:scaleY(1)}}.prop{animation:prop .18s linear infinite}@keyframes prop{0%{transform:scaleY(1)}50%{transform:scaleY(.12)}100%{transform:scaleY(1)}}.tail{transform-origin:-30px 55px;animation:tail .5s ease-in-out infinite alternate}@keyframes tail{from{transform:rotate(-7deg)}to{transform:rotate(9deg)}}`;

export function duckHead() {
  let o = felt(blob([[-70, 4], [-66, -52], [0, -78], [66, -52], [70, 4], [52, 52], [0, 64], [-52, 52]]), YL, { sh: 7 });
  for (const f of [-1, 1]) o += `<path d="${oval(f * 46, 24, 11, 7.5)}" fill="#ff9a8a"/>`;
  for (const f of [-1, 1]) o += felt(blob([[f * 50, -30], [f * 74, -34], [f * 80, 10], [f * 72, 44], [f * 56, 40], [f * 54, 4]]), LE, { sh: 4, st: [f * 66, 6, 0.74], sc: "#ffd9a0" }) + `<path d="${oval(f * 67, 26, 6.5)}" fill="#ffd23f"/>`;
  o += felt(blob([[-74, -14], [-76, -62], [-40, -92], [0, -98], [40, -92], [76, -62], [74, -14], [44, -28], [0, -32], [-44, -28]]), LE, { sh: 5 });
  o += thread("M-68 -22Q0 -46 68 -22", "#ffd9a0", 2.4, "6 5") + thread("M0 -92V-40", "#ffd9a0", 2.4, "6 5");
  o += felt(blob([[-78, -52], [-40, -64], [40, -64], [78, -52], [78, -40], [40, -50], [-40, -50], [-78, -40]]), "#33204f", { sh: 2 });
  for (const f of [-1, 1]) o += `<g transform="translate(${f * 28} -60) rotate(${f * 6})">${felt(oval(0, 0, 29, 24), "#ffd23f", { sh: 5 })}<path d="${oval(0, 0, 21.5, 17)}" fill="url(#lens)"/><path d="M-12 13L-3 -16H4L-5 16Z" fill="#fff" fill-opacity=".75"/><path d="M4 16L12 -12L15 -10L8 15Z" fill="#fff" fill-opacity=".45"/></g>`;
  o += `<rect x="-6" y="-66" width="12" height="9" rx="4" fill="#ffd23f"/>`;
  for (const f of [-1, 1]) {
    const r = 23, b0 = Math.PI + (f < 0 ? 0.2 : 0.62), b1 = Math.PI * 2 - (f < 0 ? 0.12 : 0.42);
    const p = (a) => `${n(Math.cos(a) * (r + 1))} ${n(Math.sin(a) * (r + 1))}`;
    o += `<g transform="translate(${f * 25} -7)"><circle r="${r}" fill="#fff"/><circle cx="5" cy="2" r="14" fill="#24143a"/><circle cx=".5" cy="-.5" r="4.6" fill="#fff"/><circle cx="10" cy="7.5" r="2.3" fill="#fff"/><path d="M${p(b0)}A${r + 1} ${r + 1} 0 0 1 ${p(b1)}Z" fill="${YD}"/>${thread(`M${p(b0)}L${p(b1)}`, "#24143a", 3.2)}<g transform="translate(0 -24)"><circle class="lid" cy="24" r="24" fill="${YD}" transform="scale(1 0)"/></g></g>`;
  }
  o += felt(blob([[-26, 30], [26, 28], [24, 50], [0, 58], [-22, 50]]), "#e8641a", { sh: 3 });
  o += felt(blob([[-42, 24], [-24, 12], [0, 6], [24, 11], [46, 14], [50, 26], [28, 40], [0, 43], [-28, 42], [-44, 36]]), OR, { sh: 4 });
  o += thread("M-34 31Q4 46 44 21", "#7a2d1a", 3.2) + `<path d="${oval(-8, 17, 2.6, 3.6)}${oval(9, 16.5, 2.6, 3.6)}" fill="#a8430f"/>`;
  return o + thread("M34 30Q56 34 74 20", "#3fae4f", 3.6) + felt(blob([[70, 24], [74, 8], [92, 2], [90, 18]]), "#6fdc5a", { sh: 2 });
}
const scarf = () => `<g class="tail">${felt(blob([[-30, 46], [-74, 30], [-112, 44], [-146, 22], [-150, 46], [-116, 70], [-76, 58], [-34, 72]]), "#d92440", { st: [-90, 48, 0.86] })}${felt(blob([[-28, 50], [-70, 46], [-104, 66], [-134, 58], [-128, 84], [-100, 90], [-66, 70], [-30, 76]]), RE, { st: [-80, 68, 0.84] })}</g>`;
export const plane = () =>
  `<g transform="translate(-34 -62) scale(.8)">${scarf()}</g>` +
  felt(blob([[-176, -52], [-150, -74], [-122, -26], [-116, 14], [-166, 4]]), "#ffd23f", { st: [-146, -26, 0.74] }) +
  felt(blob([[-60, 26], [-58, -46], [0, -60], [54, -46], [58, 26]]), YL) +
  felt(blob([[-48, -34], [-20, -24], [20, -24], [48, -34], [50, -16], [24, -4], [-24, -4], [-50, -16]]), RE, { st: [0, -18, 0.86] }) +
  `<g transform="translate(2 -88) rotate(2)">${duckHead()}</g>` +
  felt(blob([[-172, 6], [-150, -14], [-60, -22], [60, -26], [124, -22], [140, 24], [116, 66], [0, 78], [-110, 46], [-168, 22]]), RE, { sh: 9, st: [-10, 24, 0.93] }) +
  felt(blob([[-172, 6], [-150, -14], [-128, -17], [-132, 36], [-168, 22]]), "#ffd23f", { sh: 2 }) +
  felt(blob([[104, -24], [132, -22], [146, 22], [126, 62], [100, 68], [114, 22]]), "#ffd23f", { sh: 3 }) +
  felt(blob([[52, -18], [58, -62], [76, -70], [100, -40], [112, -14]]), "#aeeaff", { sh: 3, st: [80, -38, 0.72] }) +
  felt(oval(-84, 14, 19), "#fff", { sh: 2 }) + `<path d="${star(-84, 14, 14)}" fill="#5b2fc9"/>` +
  felt(blob([[-40, 34], [50, 28], [62, 48], [14, 118], [-70, 140], [-92, 118]]), "#ff6b7e", { sh: 10, st: [-10, 78, 0.84] }) +
  felt(blob([[-182, -2], [-120, 2], [-128, 18], [-186, 18]]), "#ff6b7e", { st: [-154, 9, 0.76] }) +
  `<g transform="translate(156 22)"><ellipse rx="13" ry="74" fill="#fff" fill-opacity=".22"/><g class="prop">${felt(blob([[-4, 0], [-10, -34], [-2, -70], [10, -66], [8, -30]]), "#b98347", { sh: 0 })}${felt(blob([[-4, 0], [-10, 34], [-2, 70], [10, 66], [8, 30]]), "#b98347", { sh: 0 })}</g>${felt(oval(-2, 0, 15, 16), "#5b2fc9", { sh: 3 })}<ellipse cx="-6" cy="-5" rx="4" ry="5" fill="#fff" fill-opacity=".6"/></g>`;
export const RAINBOW = ["#ff4f6d", "#ff9a2e", "#ffe14a", "#4fd67a", "#38b6ff"];
export function ribbon(x0, x1, w = 15) {
  // Narrow and level at x1, where it meets the plane.
  const pt = Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t; return [x0 + (x1 - x0) * t, Math.sin(u * 9) * 26 * Math.min(1, u * 3), 0.42 + 0.58 * Math.min(1, u * 2.2)]; });
  const edge = (o) => pt.map(([x, y, z]) => `${n(x)} ${n(y + o * z)}`);
  return RAINBOW.map((c, j) => {
    const a = (j - 2.5) * w, b = a + w + 1;
    return `<path d="M${edge(a).join("L")}L${edge(b).reverse().join("L")}Z" fill="${c}"/><path class="stitch" d="M${edge((a + b) / 2).join("L")}" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-dasharray="9 7"/>`;
  }).join("");
}
export const stitchCss = `.stitch{animation:stitch .7s linear infinite}@keyframes stitch{to{stroke-dashoffset:-16}}`;
