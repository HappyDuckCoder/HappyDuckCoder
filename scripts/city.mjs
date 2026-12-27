// Draws the last year of GitHub contributions as a city. Run: GITHUB_TOKEN=... node scripts/city.mjs <login> <output file>
import fs from "node:fs";
import path from "node:path";
import { C, n, text, svg, duckDefs, duckCss, plane, ribbon, stitchCss } from "./lib/draw.mjs";

const [login, file] = process.argv.slice(2);
const res = await fetch("https://api.github.com/graphql", {
  method: "POST",
  headers: { authorization: `bearer ${process.env.GITHUB_TOKEN}`, "user-agent": "readme-city" },
  body: JSON.stringify({ query: "query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date weekday contributionCount contributionLevel}}}}}}", variables: { login } }),
});
const json = await res.json();
const cal = json.data?.user?.contributionsCollection.contributionCalendar;
if (!cal) throw new Error(`GitHub answered ${res.status}: ${JSON.stringify(json.errors ?? json.message)}`);

const days = cal.weeks.flatMap((w) => w.contributionDays);
const best = days.reduce((a, b) => (b.contributionCount > a.contributionCount ? b : a));
let streak = 0, run = 0;
for (const d of days) streak = Math.max(streak, (run = d.contributionCount ? run + 1 : 0));

const W = 1200, H = 560, A = 18.4, B = 5.6, X0 = 162, Y0 = 150, T = 12;
const LEVEL = { NONE: ["#33322f", "#262523", "#1d1c1b"], FIRST_QUARTILE: ["#8a6f22", "#6b551a", "#4f3f13"], SECOND_QUARTILE: ["#c79a25", "#9a771c", "#735814"], THIRD_QUARTILE: ["#ffd23a", "#d3a51f", "#a07c14"], FOURTH_QUARTILE: ["#fff0b0", "#ffb52e", "#d9860f"] };
const h = (c) => (c ? 8 + Math.sqrt(c / best.contributionCount) * 104 : 3);
let city = "";
cal.weeks.forEach((w, i) => {
  let g = "";
  for (const d of w.contributionDays) {
    const x = X0 + (i - d.weekday) * A, y = Y0 + (i + d.weekday) * B, z = h(d.contributionCount), [t, l, r] = LEVEL[d.contributionLevel];
    const a = A * 0.92, b = B * 0.92, p = (...v) => v.map(n).join(" ");
    g += `<path fill="${l}" d="M${p(x - a, y - z)}L${p(x, y + b - z)}V${n(y + b)}L${p(x - a, y)}Z"/><path fill="${r}" d="M${p(x + a, y - z)}L${p(x, y + b - z)}V${n(y + b)}L${p(x + a, y)}Z"/><path fill="${t}" d="M${p(x, y - b - z)}L${p(x + a, y - z)}L${p(x, y + b - z)}L${p(x - a, y - z)}Z"/>`;
  }
  city += `<g class="wk" style="animation-delay:${n(0.12 * T + (i / 53) * 0.55 * T)}s">${g}</g>`;
});
const num = (v) => v.toLocaleString("en-US");
const date = new Date(best.date + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
const css = duckCss + stitchCss +
  `.wk{animation:wk ${T}s ease-out infinite}@keyframes wk{0%{transform:none}3%{transform:translateY(-22px)}7%{transform:translateY(4px)}10%,100%{transform:none}}` +
  `.fly{animation:fly ${T}s linear infinite}@keyframes fly{0%{transform:translate(-150px,-40px) rotate(17deg)}100%{transform:translate(1900px,585px) rotate(17deg)}}`;
const stat = (v, label, x, y) => text(v, x, y, 44, { face: "black" }) + text(label, x, y + 30, 21, { fill: C.grey });
const out = svg(W, H, { title: `${num(cal.totalContributions)} contributions in the last year`, desc: `Each building is one day. Longest streak ${streak} days. Best day ${date} with ${best.contributionCount} contributions.`, css, defs: duckDefs },
  text(num(cal.totalContributions), W - 48, 104, 92, { face: "black", fill: C.duck, anchor: "end" }) + text("contributions in the last year", W - 48, 144, 24, { anchor: "end" }) +
  city + `<g class="fly" transform="translate(560 170) rotate(17)"><g transform="scale(.44)"><g transform="translate(0 8)">${ribbon(-620, -160)}</g>${plane()}</g></g>` +
  stat(`${streak} days`, "longest streak", 48, 486) + stat(num(best.contributionCount), `best day, ${date}`, 300, 486));
fs.mkdirSync(path.dirname(file), { recursive: true });
fs.writeFileSync(file, out);
console.log(`${cal.totalContributions} contributions, streak ${streak}, best ${best.contributionCount} on ${best.date}, ${Math.round(out.length / 1024)} KB`);
