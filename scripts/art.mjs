// Draws the artwork that does not change daily. Run: node scripts/art.mjs
import fs from "node:fs";
import { C, n, rng, letters, width, text, para, svg, blob, oval, star, felt, duckDefs, duckCss, duckHead, plane, ribbon, stitchCss } from "./lib/draw.mjs";

const out = (name, s) => { fs.mkdirSync("assets", { recursive: true }); fs.writeFileSync(`assets/${name}.svg`, s); console.log(name, Math.round(s.length / 1024) + " KB"); };
const cloud = (x, y, s, fill) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${fill}"><path d="M-90 30a34 34 0 0 1 14-64a46 46 0 0 1 84-18a38 38 0 0 1 62 20a32 32 0 0 1 12 62Z"/><path d="M-74 16a22 22 0 0 1 10-38a34 34 0 0 1 62-12a28 28 0 0 1 46 14a22 22 0 0 1 10 36Z" fill="none" stroke="#fff" stroke-opacity=".35" stroke-width="2.4" stroke-dasharray="8 6"/></g>`;

/* ---------- hero ---------- */
{
  const W = 1200, H = 500, T = 14, r = rng(4);
  const size1 = 158, a = "HI THERE -", b = "I'M DUCKILOT";
  const size2 = (1080 / width(b, 100, "black", 0)) * 100 * 0.94;
  // Each letter hops as the plane goes over it.
  const line = (s, x, y, size) => letters(s, size, "black").filter((l) => l.d).map((l) => {
    const mid = x + l.x + l.w / 2, delay = ((mid + 420) / 2500) * T * 0.62;
    return `<g transform="translate(${n(x + l.x)} ${y})"><g class="hop" style="animation-delay:${n(delay * 10) / 10}s"><path transform="scale(${l.k.toFixed(4)})" d="${l.d}"/></g></g>`;
  }).join("");
  let stars = "";
  for (let i = 0; i < 46; i++) { const x = n(r() * W), y = n(r() * 330), s = 1 + r() * 1.8; stars += `<circle class="tw" style="animation-delay:-${n(r() * 4)}s" cx="${x}" cy="${y}" r="${n(s)}"/>`; }
  const con = [[[70, 58], [150, 34], [214, 74], [290, 44]], [[930, 60], [1000, 96], [1072, 58], [1140, 104]]].map((p) => `<path d="M${p.map((q) => q.join(" ")).join("L")}" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="2" stroke-dasharray="8 7"/>` + p.map((q, i) => `<path class="tw" style="animation-delay:-${i}s" d="${star(q[0], q[1], i % 2 ? 8 : 12)}" fill="${i % 2 ? "#fff" : C.duck}"/>`).join("")).join("");
  const strip = (y, s, fill, step) => { let g = ""; for (let x = 0; x < W * 2; x += step) g += cloud(x + step / 2, y + ((x / step) % 2 ? 10 : 0), s, fill); return g; };
  const css = duckCss + stitchCss +
    `.fly{animation:fly ${T}s linear infinite}@keyframes fly{0%{transform:translate(-420px,300px) rotate(-7deg)}16%{transform:translate(200px,222px) rotate(-9deg)}31%{transform:translate(800px,192px) rotate(1deg)}46%{transform:translate(1400px,205px) rotate(4deg)}62%,100%{transform:translate(2080px,150px) rotate(-4deg)}}` +
    `.far{animation:far ${T}s linear infinite}@keyframes far{0%,56%{transform:translate(1330px,92px) scale(-.24,.24)}100%{transform:translate(-430px,60px) scale(-.24,.24)}}` +
    `.hop{animation:hop ${T}s infinite}@keyframes hop{0%{transform:none}2.2%{transform:translateY(-26px) rotate(-3deg)}4.4%{transform:translateY(7px)}6%,100%{transform:none}}` +
    `.tw{animation:tw 4s ease-in-out infinite}@keyframes tw{50%{opacity:.25}}` +
    `.c1{animation:c 46s linear infinite}.c2{animation:c 26s linear infinite}@keyframes c{to{transform:translateX(-${W}px)}}` +
    `.sun{transform-origin:1010px 250px;animation:spin 60s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}`;
  let rays = ""; for (let i = 0; i < 18; i++) { const t = (i / 18) * Math.PI * 2, u = t + Math.PI / 18; rays += `M1010 250L${n(1010 + Math.cos(t) * 1500)} ${n(250 + Math.sin(t) * 1500)}L${n(1010 + Math.cos(u) * 1500)} ${n(250 + Math.sin(u) * 1500)}Z`; }
  out("hero", svg(W, H, { title: "Hi there, I'm Duckilot", desc: "A felt duck in a pilot's cap flies a red plane with a rainbow trail across the words Hi there, I'm Duckilot.", css, defs: duckDefs },
    `<path class="sun" d="${rays}" fill="#fff" fill-opacity=".035"/><g fill="#fff">${stars}</g>${con}` +
    `<g class="far" transform="translate(-900 0)">${plane()}</g>` +
    `<g fill="${C.bone}">${line(a, 56, 226, size1)}</g>` +
    `<g class="fly" transform="translate(800 192) rotate(1)"><g transform="scale(.92)"><g transform="translate(0 8)">${ribbon(-760, -160)}</g>${plane()}</g></g>` +
    `<g fill="${C.duck}">${line(b, 1144 - width(b, size2, "black"), 372, size2)}</g>` +
    `<g class="c1">${strip(478, 1.05, "#2b2a28", 200)}</g>` +
    `<g class="c2">${strip(508, 1, C.bone, 240)}</g>`));
}

/* ---------- project cards ---------- */
const card = (name, title, metric, line, art, css = "", defs = "") =>
  out(name, svg(600, 400, { title, desc: `${metric}. ${line}`, css, defs, bg: C.coal },
    `<rect width="600" height="216" fill="${C.ink}"/>${art}<path d="M0 216H600" stroke="${C.line}" stroke-width="2"/>` +
    text(title, 30, 266, 31, { face: "black" }) + text(metric, 30, 304, 24, { face: "bold", fill: C.duck }) +
    para(line, 30, 340, 540, 21, 28, { fill: C.grey })));

{ // OptimAI Island: a floating low-poly island and the duck on its pond
  const tree = (x, y, s, d) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="animation-delay:-${d}s"><path d="M-4 0h8v-22h-8z" fill="#7d4a2c"/><path d="M0-78L26-18H-26Z" fill="#2f8f57"/><path d="M0-78L26-18H0Z" fill="#23704a"/></g></g>`;
  card("island", "OptimAI Island", "35 to 60 fps at 1080p", "3D browser game in Three.js. A Go backend replays each run to check that a win is real.",
    `<g fill="#fff">${Array.from({ length: 24 }, (_, i) => `<circle cx="${(i * 173) % 600}" cy="${(i * 67) % 150}" r="${1 + (i % 3) * 0.5}" opacity=".6"/>`).join("")}</g>` +
    `<g class="bob"><path d="M130 118L300 72L470 118L300 166Z" fill="#6fcf6a"/><path d="M130 118L300 166V206L232 192L176 152Z" fill="#8a5a3a"/><path d="M470 118L300 166V206L372 190L426 150Z" fill="#6b4229"/><path d="M256 122L322 104L388 124L322 144Z" fill="#38b6ff"/><path class="wave" d="M290 124L322 115L354 124L322 134Z" fill="none" stroke="#fff" stroke-width="2.5"/>` +
    tree(196, 122, 0.9, 0) + tree(246, 100, 0.66, 1) + tree(424, 122, 0.8, 2) +
    `<g transform="translate(322 98) scale(.36)"><g class="nod">${duckHead()}</g></g></g>`,
    duckCss + `.bob{animation:bob 4s ease-in-out infinite alternate}@keyframes bob{to{transform:translateY(-10px)}}.sway{animation:sway 2.4s ease-in-out infinite alternate}@keyframes sway{from{transform:rotate(-3deg)}to{transform:rotate(4deg)}}.nod{animation:nod 1.4s ease-in-out infinite alternate}@keyframes nod{to{transform:translateY(8px) rotate(5deg)}}.wave{transform-origin:322px 124px;animation:wave 2.2s ease-out infinite}@keyframes wave{from{transform:scale(.7);opacity:1}to{transform:scale(1.8);opacity:0}}`, duckDefs);
}
{ // Retrieval: candidates light up, then the right one moves to the front
  const col = ["#ff6b7e", "#ff9a2e", "#6fdc5a", "#38b6ff", "#a873ff", "#8ff4ff"];
  const shape = (i) => [oval(0, 0, 13), "M-13 11L0-13L13 11Z", "M-12-12h24v24h-24z", star(0, 0, 16)][i % 4];
  let g = "";
  for (let i = 0; i < 24; i++) { const x = 218 + (i % 8) * 46, y = 40 + ((i / 8) | 0) * 46; g += `<g class="cell" style="animation-delay:${n((i % 8) * 0.12)}s" transform="translate(${x} ${y})"><rect x="-20" y="-20" width="40" height="40" rx="8" fill="#2b2a28"/><path d="${shape(i * 7)}" fill="${col[(i * 5) % 6]}" transform="scale(.8)"/></g>`; }
  const row = [0, 1, 2, 3, 4].map((i) => `<g transform="translate(${218 + i * 60} 186)">${i === 3 ? "" : `<g class="${i < 3 ? "shift" : ""}"><rect x="-22" y="-18" width="44" height="36" rx="8" fill="#3a3936"/><path d="${shape(i)}" fill="${C.grey}" transform="scale(.7)"/></g>`}</g>`).join("");
  card("retrieval", "Product retrieval", "2.1% to 12.5% mAP@10", "Search 10,000 products by photo, text, attributes, video or audio, then rerank the matches.",
    `<g transform="translate(92 86)"><rect x="-54" y="-54" width="108" height="108" rx="16" fill="${C.bone}"/><path d="${star(0, 2, 38)}" fill="${C.duck}" stroke="${C.ink}" stroke-width="3"/></g><path class="dash" d="M150 86H190" stroke="${C.duck}" stroke-width="4" stroke-dasharray="8 7"/>${g}<rect class="scan" x="196" y="14" width="5" height="144" rx="2.5" fill="${C.duck}"/>` + row +
    `<g class="win" transform="translate(218 186)"><rect x="-22" y="-18" width="44" height="36" rx="8" fill="${C.duck}"/><path d="${star(0, 1, 13)}" fill="${C.ink}"/></g>`,
    `.dash{animation:dash .6s linear infinite}@keyframes dash{to{stroke-dashoffset:-15}}.cell{animation:cell 5s infinite}@keyframes cell{0%,2%,14%,100%{opacity:.45}6%{opacity:1}}.scan{animation:scan 5s infinite}@keyframes scan{0%{transform:none;opacity:1}22%{transform:translateX(368px);opacity:1}26%,100%{transform:translateX(368px);opacity:0}}.win{animation:win 5s cubic-bezier(.6,0,.2,1) infinite}@keyframes win{0%,36%{transform:translate(398px,186px)}46%{transform:translate(308px,164px)}56%,96%{transform:translate(218px,186px)}100%{transform:translate(398px,186px)}}.shift{animation:shift 5s cubic-bezier(.6,0,.2,1) infinite}@keyframes shift{0%,36%{transform:none}56%,96%{transform:translateX(60px)}100%{transform:none}}`);
}
{ // HolyAnn: the rubric fills first, then the feedback gets written
  const bars = [0.86, 0.64, 0.93, 0.74].map((v, i) => `<rect x="46" y="${36 + i * 38}" width="220" height="20" rx="10" fill="#2b2a28"/><rect class="fill" style="animation-delay:${i * 0.18}s;transform-origin:46px 0" x="46" y="${36 + i * 38}" width="${n(220 * v)}" height="20" rx="10" fill="${[C.duck, "#ff6b7e", "#6fdc5a", "#38b6ff"][i]}"/>`).join("");
  const lines = [190, 214, 170, 206, 120].map((w, i) => `<path class="write" pathLength="1" style="animation-delay:${n(0.9 + i * 0.35)}s" d="M336 ${54 + i * 26}h${w}" stroke="#8d8a81" stroke-width="7" stroke-linecap="round" fill="none"/>`).join("");
  card("holyann", "HolyAnn Explore", "6 AI features, in production", "University admission platform. Fixed rubrics set the score, and an LLM writes the feedback.",
    `${bars}<rect x="308" y="24" width="262" height="160" rx="14" fill="${C.bone}"/>${lines}<g class="stamp" transform="translate(540 164)"><path d="${star(0, 0, 32)}" fill="${C.duck}" stroke="${C.ink}" stroke-width="3" stroke-linejoin="round"/></g>`,
    `.fill{animation:fill 7s cubic-bezier(.2,.8,.2,1) infinite}@keyframes fill{0%{transform:scaleX(0)}14%,94%{transform:scaleX(1)}100%{transform:scaleX(0)}}.write{stroke-dasharray:1 2;animation:write 7s infinite}@keyframes write{0%{stroke-dashoffset:1.1;opacity:0}1%{opacity:1}10%,84%{stroke-dashoffset:0;opacity:1}88%,100%{stroke-dashoffset:0;opacity:0}}.stamp{animation:stamp 7s infinite}@keyframes stamp{0%,42%{transform:translate(540px,164px) scale(0) rotate(-90deg)}47%{transform:translate(540px,164px) scale(1.3)}50%,94%{transform:translate(540px,164px)}100%{transform:translate(540px,164px) scale(0)}}`);
}
{ // Router: requests travel to home computers, coins come back
  const pcs = [[470, 44], [500, 108], [470, 172]];
  const path = ([x, y]) => `M116 108H250C340 108 340 ${y} ${x - 40} ${y}`;
  const pc = ([x, y], i) => `<g transform="translate(${x} ${y})"><rect x="-34" y="-24" width="68" height="42" rx="6" fill="${C.bone}"/><rect class="screen" style="animation-delay:${i * 1.2}s" x="-28" y="-18" width="56" height="30" rx="3" fill="#2b2a28"/><path d="M-12 18h24l4 8h-32z" fill="${C.grey}"/></g>`;
  const dots = pcs.map((p, i) => `<circle r="8" fill="${C.duck}"><animateMotion dur="3.6s" begin="${i * 1.2}s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.5;1" keyPoints="0;1;0" keySplines=".5 0 .3 1;.5 0 .3 1" path="${path(p)}"/></circle>`).join("");
  card("router", "OptimAI Router", "Builds: 4.6 min to under 1 min", "Run image models on your own computer and earn from requests. Backend, billing and desktop app.",
    pcs.map((p) => `<path class="dash" d="${path(p)}" fill="none" stroke="#55534d" stroke-width="3" stroke-dasharray="8 7"/>`).join("") + dots +
    `<g transform="translate(82 108)"><circle r="40" fill="${C.duck}"/><path d="M-16-4L0-20L16-4M0-20V18" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="rotate(90)"/></g><g transform="translate(250 108)"><rect x="-26" y="-26" width="52" height="52" rx="12" fill="#5b2fc9" stroke="${C.ink}" stroke-width="5" transform="rotate(45)"/></g>` + pcs.map(pc).join(""),
    `.dash{animation:dash .7s linear infinite}@keyframes dash{to{stroke-dashoffset:-15}}.screen{animation:screen 3.6s infinite}@keyframes screen{0%,44%{fill:#2b2a28}50%{fill:#ff6b7e}62%{fill:#38b6ff}74%{fill:#6fdc5a}90%,100%{fill:#2b2a28}}`);
}

/* ---------- moving list of tools ---------- */
{
  const rows = [["PyTorch", "CLIP", "Whisper", "Faiss", "RAG", "OCR", "Gemini", "Ollama", "FastAPI"], ["TypeScript", "Python", "Go", "Next.js", "Three.js", "Electron", "PostgreSQL", "TimescaleDB", "Redis", "Docker"]];
  let css = "", body = "";
  rows.forEach((items, i) => {
    const one = (x0) => { let x = x0, g = ""; for (const t of items) { const w = width(t, 44, "black"); g += text(t, x, 72 + i * 84, 44, { face: "black", fill: i ? C.ink : C.bone }) + `<path d="${star(x + w + 34, 56 + i * 84, 13)}" fill="${i ? C.ink : C.duck}"/>`; x += w + 68; } return [g, x - x0]; };
    const [g, w] = one(20), copies = Math.ceil(1200 / w) + 1;
    let all = g; for (let k = 1; k < copies; k++) all += one(20 + k * w)[0];
    css += `.r${i}{animation:r${i} ${n(w / 55)}s linear infinite}@keyframes r${i}{${i ? "from" : "to"}{transform:translateX(${n(-w)}px)}}`;
    body += `${i ? `<rect y="100" width="1200" height="84" fill="${C.duck}"/>` : ""}<g class="r${i}">${all}</g>`;
  });
  out("tools", svg(1200, 184, { title: "Tools I use", desc: rows.flat().join(", "), css }, body));
}

/* ---------- boarding pass ---------- */
{
  const f = (label, value, x, y, size = 34) => text(label, x, y, 19, { fill: "#6d6a62" }) + text(value, x, y + size + 6, size, { face: "black", fill: C.ink });
  let bars = "", x = 0; const r = rng(21); while (x < 200) { const w = 2 + ((r() * 4) | 0) * 2; bars += `<rect x="${x}" width="${w}" height="74"/>`; x += w + 3 + ((r() * 3) | 0) * 2; }
  const stubX = 872;
  out("boarding-pass", svg(1200, 400, { title: "Boarding pass to your team", desc: "Passenger Tran Hai Duc, from HCMUS to your team, class AI engineer. Opens the portfolio.", bg: C.duck,
    css: duckCss + `.route{animation:route 1s linear infinite}@keyframes route{to{stroke-dashoffset:-26}}.hopper{animation:hopper 6s ease-in-out infinite}@keyframes hopper{0%{transform:translate(362px,176px) rotate(-14deg)}50%{transform:translate(462px,132px)}100%{transform:translate(562px,170px) rotate(12deg)}}`, defs: duckDefs },
    `<rect width="1200" height="66" fill="${C.ink}"/>` + text("BOARDING PASS", 48, 46, 32, { face: "black", fill: C.duck }) + text("DUCK AIR", 1152, 46, 32, { face: "black", anchor: "end" }) +
    f("From", "HCMUS", 48, 118, 60) + text("Ho Chi Minh City", 48, 216, 21, { fill: C.ink }) +
    text("To", 640, 118, 19, { fill: "#6d6a62" }) + text("Your", 640, 176, 48, { face: "black", fill: C.ink }) + text("team", 640, 222, 48, { face: "black", fill: C.ink }) +
    `<path class="route" d="M344 190Q462 112 606 190" fill="none" stroke="${C.ink}" stroke-width="4" stroke-dasharray="14 12"/><g class="hopper" transform="translate(474 132)"><g transform="scale(.34)">${plane()}</g></g>` +
    `<path d="M48 256H820" stroke="${C.ink}" stroke-width="2"/>` +
    f("Passenger", "Tran Hai Duc", 48, 292, 29) + f("Class", "AI engineer", 326, 292, 29) + f("Status", "Open to work", 580, 292, 29) +
    `<path d="M${stubX} 84V384" stroke="${C.ink}" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/><circle cx="${stubX}" cy="66" r="18" fill="${C.ink}"/><circle cx="${stubX}" cy="400" r="22" fill="${C.ink}"/>` +
    f("Gate", "Portfolio", 920, 118, 44) + text("duckilot-is-me.vercel.app", 920, 204, 18, { face: "bold", fill: C.ink }) + `<g transform="translate(920 262) scale(1.14 1.2)" fill="${C.ink}">${bars}</g>`));
}

/* ---------- buttons ---------- */
for (const [name, label, main] of [["portfolio", "Portfolio", 1], ["cv", "Download CV"], ["linkedin", "LinkedIn"], ["email", "Email me"]]) {
  const w = Math.round(width(label, 24, "bold")) + 56;
  out(`btn-${name}`, svg(w, 56, { title: label, round: 14, bg: main ? C.duck : "#33322f" }, text(label, w / 2, 36, 24, { face: "bold", anchor: "middle", fill: main ? C.ink : C.bone })));
}
