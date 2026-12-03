// Builds the public site into _site/.
// Only doors whose date has arrived (in config.json's timezone) are included,
// so anything you add early stays out of the published site until its day.
// Run `node build.mjs --all` to preview every door locally.
import fs from "node:fs";
import path from "node:path";

const YEAR = 2026, FIRST = 4, LAST = 11;
const cfg = JSON.parse(fs.readFileSync("config.json", "utf8"));
const tz = cfg.timezone || "UTC";
const all = process.argv.includes("--all");

function tzOffset(ms, tz) {
  const p = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })
    .formatToParts(new Date(ms))
    .reduce((o, x) => ((o[x.type] = x.value), o), {});
  return Date.UTC(+p.year, p.month - 1, +p.day, +p.hour, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000;
}
function zonedToUtc(y, mo, d, h, mi, tz) {
  const g = Date.UTC(y, mo, d, h, mi);
  let t = g - tzOffset(g, tz);
  t = g - tzOffset(t, tz);
  return t;
}
const [oh, om] = String(cfg.opensAt || "00:00").split(":").map(Number);
const gate = cfg.hideUntilOpen === true; // off by default: the page itself opens each door at the exact time
const released = (d) => all || !gate || Date.now() >= zonedToUtc(YEAR, 11, d, oh || 0, om || 0, tz);

// Drive folder link per day lives in links.json. A link is only written into the
// published site once that door's time has arrived.
let links = {};
try { links = JSON.parse(fs.readFileSync("links.json", "utf8")); } catch { console.warn("No valid links.json found"); }
const okLink = (u) => typeof u === "string" && u.startsWith("https://drive.google.com/");

const IMG = /\.(jpe?g|png|gif|webp|avif)$/i;
const VID = /\.(mp4|m4v|mov|webm)$/i;
const AUD = /\.(m4a|mp3|wav|aac|ogg|opus)$/i;
const collator = new Intl.Collator("en", { numeric: true });

fs.rmSync("_site", { recursive: true, force: true });
fs.mkdirSync("_site/days", { recursive: true });
fs.copyFileSync("index.html", "_site/index.html");
fs.writeFileSync("_site/.nojekyll", "");

const days = {};
for (let d = FIRST; d <= LAST; d++) {
  const dir = path.join("days", String(d));
  if (!released(d)) continue;
  const files = !fs.existsSync(dir) ? [] : fs.readdirSync(dir).filter((f) => !f.startsWith(".")).sort(collator.compare);
  const set = new Set(files);
  let title = "";
  const blocks = [];
  for (const f of files) {
    const full = path.join(dir, f);
    if (f.toLowerCase() === "title.txt") {
      title = fs.readFileSync(full, "utf8").trim().split("\n")[0];
      continue;
    }
    if (/\.txt$/i.test(f)) {
      const base = f.slice(0, -4);
      if (set.has(base)) continue; // caption for another file
      const text = fs.readFileSync(full, "utf8").trim();
      if (text) blocks.push({ type: "text", text });
      continue;
    }
    const capFile = f + ".txt";
    const caption = set.has(capFile) ? fs.readFileSync(path.join(dir, capFile), "utf8").trim() : "";
    const type = IMG.test(f) ? "photo" : VID.test(f) ? "video" : AUD.test(f) ? "voice" : null;
    if (!type) {
      console.warn(`Skipped days/${d}/${f}: unsupported file type`);
      continue;
    }
    fs.mkdirSync(path.join("_site", dir), { recursive: true });
    fs.copyFileSync(full, path.join("_site", dir, f));
    blocks.push({ type, src: `days/${d}/${f}`, caption });
  }
  if (okLink(links[d])) blocks.unshift({ type: "link", url: links[d] });
  if (title || blocks.length) days[d] = { title, blocks };
}

fs.writeFileSync(
  "_site/days.json",
  JSON.stringify({ config: { to: cfg.to || "", title: cfg.title || "", intro: cfg.intro || "", timezone: tz, opensAt: cfg.opensAt || "00:00" }, days })
);
console.log(`Built ${Object.keys(days).length} door(s) at ${new Date().toISOString()} (doors open ${cfg.opensAt || "00:00"} ${tz}).`);
