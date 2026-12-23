// Usage: node build.mjs [preview], after voice.mjs.
import { spawn, spawnSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { chromium } from "playwright";
import { beat } from "./beat.mjs";

const FPS = 30, TEMPO = 1.12;
const spoken = JSON.parse(readFileSync("out/audio/durations.json", "utf8"));
const minimum = { hook: 3.8, lever: 1.7, belt: 3.2, jam: 2.8, ship: 4.2, next: 3.8, outro: 5.5 };
const T = {};
let total = 0;
for (const id of Object.keys(minimum)) {
  const length = Math.max(minimum[id], spoken[id] / TEMPO + (id === "outro" ? 1.6 : 0.35));
  T[id] = [total, length];
  total += length;
}
writeFileSync("out/page.html", `<!doctype html><meta charset="utf-8"><body style="margin:0"><canvas width="1080" height="1080"></canvas><script src="${pathToFileURL(resolve("anim.js")).href}"></script>`);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1080, height: 1080 } });
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
await page.goto(pathToFileURL(resolve("out/page.html")).href);
const logos = ["npm-package", "ruby-gem", "rust-crate", "nuget-package", "swift-package"].map((n) => `data:image/png;base64,${readFileSync(`../assets/${n}-release.png`).toString("base64")}`);
await page.evaluate(([T, logos]) => window.setup(T, logos), [T, logos]);
const frame = async (t) => Buffer.from((await page.evaluate((t) => window.draw(t), t)).split(",")[1], "base64");

if (process.argv[2] === "preview") {
  let i = 0;
  for (const [, [s, len]] of Object.entries(T)) for (const p of [0.45, 0.92]) writeFileSync(`out/preview-${String(i++).padStart(2, "0")}.jpg`, await frame(s + len * p));
  spawnSync("ffmpeg", ["-y", "-v", "error", "-i", "out/preview-%02d.jpg", "-vf", "scale=360:360,tile=4x4:padding=6:color=white", "-frames:v", "1", "out/sheet.jpg"], { stdio: "inherit" });
} else {
  beat("out/beat.wav", total);
  const ids = Object.keys(T);
  const inputs = ids.flatMap((id) => ["-i", `out/audio/${id}.wav`]);
  const voices = ids.map((id, i) => `[${i + 2}:a]atempo=${TEMPO},adelay=${Math.round((T[id][0] + 0.12) * 1000)}:all=1[v${i}]`).join(";");
  const graph = `${voices};${ids.map((_, i) => `[v${i}]`).join("")}amix=inputs=${ids.length}:normalize=0,apad,atrim=duration=${total},asplit[voice][key];[1:a]volume=0.55[m];[m][key]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[duck];[duck][voice]amix=inputs=2:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]`;
  const ffmpeg = spawn("ffmpeg", ["-y", "-v", "error", "-f", "image2pipe", "-framerate", String(FPS), "-i", "-", "-i", "out/beat.wav", ...inputs,
    "-filter_complex", graph, "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-crf", "20", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-t", String(total), "-movflags", "+faststart", "out/releases-as-code.mp4"], { stdio: ["pipe", "inherit", "inherit"] });
  for (let f = 0; f < Math.round(total * FPS); f++) if (!ffmpeg.stdin.write(await frame(f / FPS))) await new Promise((r) => ffmpeg.stdin.once("drain", r));
  ffmpeg.stdin.end();
  await new Promise((r, j) => ffmpeg.on("close", (code) => (code ? j(new Error(`ffmpeg ${code}`)) : r())));
}
await browser.close();
console.log(`${total.toFixed(1)} s`, errors.length ? errors.slice(0, 3) : "no errors");
