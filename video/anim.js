// draw(t) paints the whole frame for time t. T = { id: [start, length] }.
const c = document.querySelector("canvas").getContext("2d");
let T, logos = [];
window.setup = async (timeline, urls) => {
  T = timeline;
  logos = await Promise.all(urls.map((u) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = u; })));
  await document.fonts.ready;
};
const W = 1080, PI = Math.PI;
const clamp = (x) => Math.max(0, Math.min(1, x));
const ease = (x) => 1 - (1 - clamp(x)) ** 3;
const pop = (x) => { x = clamp(x); return 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2; };
const lerp = (a, b, x) => a + (b - a) * x;
const INK = "#f4f7ff", DIM = "#8fa3c8", GOLD = "#ffc43d", GREEN = "#3ddc84", RED = "#ff5468", BLUE = "#4cc3ff", PURPLE = "#a78bfa", STEEL = "#2a3a5f", PANEL = "#16223f";
function box(x, y, w, h, fill, r = 18, stroke) { c.beginPath(); c.roundRect(x, y, w, h, r); c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 4; c.stroke(); } }
function text(s, x, y, size, color = INK, weight = 800, align = "center", mono) {
  c.font = `${weight} ${size}px ${mono ? "Menlo, monospace" : "'Avenir Next', Helvetica, sans-serif"}`;
  c.fillStyle = color; c.textAlign = align; c.textBaseline = "middle"; c.fillText(s, x, y);
}
function at(x, y, s, fn, rot = 0) { c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore(); }
function gear(x, y, r, a, color) {
  at(x, y, 1, () => {
    c.fillStyle = color;
    for (let i = 0; i < 10; i++) { c.rotate(PI / 5); c.fillRect(-r * 0.16, -r * 1.22, r * 0.32, r * 0.4); }
    c.beginPath(); c.arc(0, 0, r, 0, 2 * PI); c.fill();
    c.fillStyle = "#0b1226"; c.beginPath(); c.arc(0, 0, r * 0.35, 0, 2 * PI); c.fill();
  }, a);
}
function check(x, y, s, color = GREEN) { at(x, y, s, () => { c.beginPath(); c.arc(0, 0, 30, 0, 2 * PI); c.fillStyle = color; c.fill(); c.beginPath(); c.moveTo(-14, 1); c.lineTo(-4, 12); c.lineTo(15, -11); c.strokeStyle = "#0b1226"; c.lineWidth = 8; c.lineCap = "round"; c.stroke(); }); }
function crate(x, y, s = 1, rot = 0) { at(x, y, s, () => { box(-55, -55, 110, 110, "#c8893f", 10, "#8a5a22"); c.strokeStyle = "#8a5a22"; c.lineWidth = 8; c.beginPath(); c.moveTo(-50, -50); c.lineTo(50, 50); c.moveTo(50, -50); c.lineTo(-50, 50); c.stroke(); box(-30, -18, 60, 36, INK, 6); text("v1.4.0", 0, 1, 18, "#0b1226"); }, rot); }
function background(t, tint) {
  c.fillStyle = "#0b1226"; c.fillRect(0, 0, W, W);
  c.strokeStyle = "rgba(120,160,255,.08)"; c.lineWidth = 2;
  for (let i = -1; i < 19; i++) { const p = i * 60 + (t * 12) % 60; c.beginPath(); c.moveTo(p, 0); c.lineTo(p, W); c.moveTo(0, p); c.lineTo(W, p); c.stroke(); }
  if (tint) { c.fillStyle = tint; c.fillRect(0, 0, W, W); }
}
function belt(t, y, speed) {
  box(-40, y, 1160, 56, STEEL, 28);
  for (let i = 0; i < 17; i++) { const x = i * 70 - 20 + ((t * speed) % 70); gear(x, y + 28, 16, t * speed / 18, "#51689c"); }
}
function caption(lines, l, y = 120, size = 60, color = INK) { lines.forEach((s, i) => at(W / 2, y + i * size * 1.2, pop(l * 3 - i * 0.4), () => text(s, 0, 0, size, color))); }

const scenes = {
  hook(t, l, d) {
    background(t);
    const fail = d * 0.56, shred = d * 0.74;
    const lines = ["#!/bin/bash", "# TODO: check this still works", "bump_version", "sleep 30   # npm is slow??", "git tag v$VERSION", "git push --tags", "# don't run this twice!!", "publish || true", "rm -rf build $TMP"];
    const drop = ease((l - shred) / (d - shred)), shake = l > fail && l < shred ? Math.sin(l * 70) * 10 : 0;
    at(W / 2 + shake, lerp(640, 1150, drop), lerp(1, 0.35, drop), () => {
      box(-400, -310, 800, 620, "#05080f", 22, l > fail ? RED : STEEL);
      [RED, GOLD, GREEN].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(-362 + i * 36, -272, 12, 0, 2 * PI); c.fill(); });
      text("release.sh", 0, -272, 26, DIM, 600, "center", true);
      const shown = Math.ceil(clamp(l / fail) * lines.length);
      lines.slice(0, shown).forEach((s, i) => text(s, -360, -205 + i * 50, 28, s.startsWith("#") ? DIM : INK, 500, "left", true));
      if (l > fail) { box(-360, 240, 720, 56, RED, 10); text("✗ exit 1  (halfway published)", 0, 269, 28, "#fff", 700, "center", true); }
    });
    if (l > shred) for (let i = 0; i < 24; i++) { const p = clamp((l - shred - i * 0.012) * 2.2); c.fillStyle = i % 3 ? INK : RED; c.fillRect(200 + i * 29, 760 + p * 320 + (i % 4) * 20, 10, 60 * (1 - p)); }
    c.fillStyle = STEEL; c.beginPath(); c.moveTo(150, 990); c.lineTo(930, 990); c.lineTo(800, 1080); c.lineTo(280, 1080); c.fill();
    caption(["Your brittle release scripts", "are the only code", "you test in production."], l, 80, 58);
  },
  lever(t, l, d) {
    background(t);
    const p = pop(l / (d * 0.45));
    box(150, 380, 780, 500, PANEL, 36, BLUE);
    text("THE RELEASE MACHINE", 540, 440, 40, BLUE);
    gear(300, 650, 95, t * 3 * p, GOLD); gear(455, 735, 60, -t * 4.7 * p, BLUE); gear(330, 815, 40, t * 7 * p, PURPLE);
    box(720, 560, 60, 260, STEEL, 30);
    at(750, 780, 1, () => { box(-10, -230, 20, 230, INK, 10); c.fillStyle = RED; c.beginPath(); c.arc(0, -235, 40, 0, 2 * PI); c.fill(); }, lerp(-0.8, 0.8, p));
    ["Dry run", "Preflight"].forEach((s, i) => { const on = l > d * (0.35 + i * 0.22); box(470, 500 + i * 80, 220, 58, on ? "#123d2b" : STEEL, 29); c.fillStyle = on ? GREEN : DIM; c.beginPath(); c.arc(500, 529 + i * 80, 14, 0, 2 * PI); c.fill(); text(s, 600, 530 + i * 80, 30); });
    caption(["Start with a dry run."], l, 180);
  },
  belt(t, l, d) {
    background(t);
    const names = ["Test", "Changelog", "Build once", "Tag"], xs = [160, 413, 667, 920];
    const x = lerp(-60, 1010, clamp(l / d));
    names.forEach((s, i) => {
      const on = x > xs[i] - 30, press = Math.max(0, 1 - Math.abs(x - xs[i]) / 90);
      box(xs[i] - 100, 370, 200, 190, PANEL, 24, on ? GREEN : STEEL);
      box(xs[i] - 14, 560, 28, 20 + press * 70, DIM, 4); box(xs[i] - 50, 575 + press * 70, 100, 30, on ? GREEN : DIM, 8);
      gear(xs[i], 445, 34, t * (on ? 4 : 0.6), on ? GOLD : STEEL);
      text(s, xs[i], 525, 30);
      if (on) check(xs[i], 330, pop((x - xs[i] + 30) / 90));
    });
    crate(x, 700);
    belt(t, 758, 260);
    caption(["Test → Changelog", "→ Build once → Tag"], l, 140);
  },
  jam(t, l, d) {
    const press = d * 0.5, jammed = l < press;
    background(t, jammed ? `rgba(255,50,80,${0.14 + 0.1 * Math.sin(l * 22)})` : null);
    const x = jammed ? 540 + Math.sin(l * 60) * 7 : lerp(540, 1160, ((l - press) / (d - press)) ** 1.6);
    box(430, 370, 220, 190, PANEL, 24, jammed ? RED : GREEN); gear(540, 450, 40, jammed ? Math.sin(l * 40) * 0.15 : t * 6, jammed ? RED : GOLD); text("Publish", 540, 525, 30);
    crate(x, 700, 1, jammed ? 0.2 : 0); belt(jammed ? 0 : t, 758, 420);
    if (jammed) for (let i = 0; i < 14; i++) { const p = (l * 1.3 + i / 14) % 1; c.fillStyle = `rgba(190,200,220,${0.45 * (1 - p)})`; c.beginPath(); c.arc(540 + Math.sin(i * 7) * 110 * p, 640 - p * 300, 18 + p * 40, 0, 2 * PI); c.fill(); }
    at(540, 930, jammed ? 1 + 0.04 * Math.sin(l * 12) : 1 - 0.14 * Math.max(0, 1 - (l - press) * 5), () => { box(-170, -55, 340, 110, jammed ? GOLD : GREEN, 55); text("↻  RERUN", 0, 2, 52, "#0b1226"); });
    if (jammed) caption(["Jammed?"], l, 180, 110, RED); else caption(["Just rerun it.", "Never published twice."], l - press, 150, 64);
  },
  ship(t, l, d) {
    background(t);
    const rows = [
      { y: 330, color: GOLD, title: "Package registries", sub: "npm · RubyGems · crates.io · NuGet · Swift tags", tag: "no API keys" },
      { y: 600, color: PURPLE, title: "GitHub Releases", sub: "release notes + asset files" },
      { y: 870, color: BLUE, title: "Container images", sub: "ghcr.io and other registries" },
    ];
    caption(["One build. Every destination."], l, 120, 56);
    rows.forEach((r, i) => {
      const start = d * (0.05 + i * 0.27), p = ease((l - start) / 0.55);
      c.strokeStyle = l > start ? r.color : STEEL; c.lineWidth = 26; c.lineCap = "round";
      c.beginPath(); c.moveTo(90, 600); c.bezierCurveTo(170, 600, 150, r.y, 240, r.y); c.stroke();
      at(lerp(W + 400, 250, p), r.y, 1, () => {
        box(0, -100, 790, 200, PANEL, 28, r.color);
        if (i === 0) for (let k = 0; k < 3; k++) box(30 + (k % 2) * 58, 2 - Math.floor(k / 2) * 58 - (k === 2 ? 0 : 0), 52, 52, r.color, 8);
        if (i === 1) { c.fillStyle = r.color; c.beginPath(); c.moveTo(35, -40); c.lineTo(95, -40); c.lineTo(135, 2); c.lineTo(85, 52); c.lineTo(35, 2); c.fill(); c.fillStyle = PANEL; c.beginPath(); c.arc(60, -16, 10, 0, 2 * PI); c.fill(); }
        if (i === 2) { for (let k = 0; k < 6; k++) box(36 + (k % 3) * 34, -38 + Math.floor(k / 3) * 30, 30, 26, r.color, 4); c.fillStyle = INK; c.beginPath(); c.moveTo(22, 26); c.lineTo(152, 26); c.lineTo(132, 56); c.lineTo(42, 56); c.fill(); }
        text(r.title, 180, -30, 46, INK, 800, "left"); text(r.sub, 180, 35, 23, DIM, 600, "left");
        if (r.tag) { box(590, -124, 180, 46, GREEN, 23); text(r.tag, 680, -100, 24, "#0b1226"); }
      });
      if (l > start && l < start + 0.6) crate(lerp(90, 240, (l - start) / 0.6), lerp(600, r.y, ease((l - start) / 0.6)), 0.6, l * 8);
    });
    crate(75, 600, 0.9);
  },
  next(t, l, d) {
    background(t);
    ["Packages", "Release", "Images"].forEach((s, i) => {
      const x = 200 + i * 340;
      box(x - 140, 250, 280, 210, PANEL, 24, STEEL); crate(x, 335, 0.8); text(s, x, 425, 30, DIM);
      const stamp = (l - 0.15 - i * 0.18) / 0.3;
      if (stamp > 0) at(x + 85, 285, lerp(2.4, 1, ease(stamp)), () => { gear(0, 0, 42, 0.3, RED); text("✓", 0, 2, 40, "#fff"); });
      if (l > d * 0.3) check(x - 100, 285, pop((l - d * 0.3 - i * 0.12) * 4));
    });
    text("build provenance · verified", 540, 510, 36, GREEN);
    const flip = ease((l - d * 0.55) / 0.5);
    box(230, 590, 620, 200, "#05080f", 24, GOLD);
    text("1.4.", 575, 692, 120, INK, 800, "right", true);
    c.save(); c.beginPath(); c.rect(575, 600, 90, 180); c.clip(); text("0", 612, 692 - flip * 170, 120, INK, 800, "center", true); text("1", 612, 862 - flip * 170, 120, GOLD, 800, "center", true); c.restore();
    const flag = ease((l - d * 0.68) / 0.6), fx = lerp(330, 750, flag);
    box(250, 940, 580, 8, STEEL, 4); box(fx - 4, 860, 8, 88, INK, 4); box(fx, 860, 86, 50, GOLD, 8); text("v1", fx + 43, 887, 30, "#0b1226");
    caption(["Attested. Verified.", "Next version, automatically."], l, 100, 54);
  },
  outro(t, l, d) {
    background(t);
    const libs = [["JavaScript", "#f7b52c", 2], ["Ruby", RED, 3], ["Rust", "#f08a4b", 4], [".NET", PURPLE, 1], ["Swift", BLUE, 5]];
    caption(["Replace your scripts", "with Releases as Code."], l, 130, 74);
    caption(["Reliable, native release machines"], l - 0.5, 330, 40, DIM);
    libs.forEach(([name, color], i) => {
      const x = 150 + i * 195, y = i % 2 ? 700 : 560;
      at(x, y, pop((l - 0.4 - i * 0.18) * 2.2), () => {
        box(-85, -110, 170, 220, PANEL, 24, color);
        gear(-52, -112, 24, t * 3, color); gear(52, -112, 18, -t * 4, color);
        c.drawImage(logos[i], -55, -85, 110, 110);
        text(name, 0, 70, 28);
      });
    });
    belt(t, 850, 140);
    for (let i = 0; i < 6; i++) crate(((t * 140 + i * 210) % 1260) - 90, 815, 0.55);
    at(540, 990, pop((l - 1.4) * 2), () => text("github.com/dblock/releases-as-code", 0, 0, 38, GOLD, 700, "center", true));
  },
};
window.draw = (t) => {
  const [id, [start, len]] = Object.entries(T).findLast(([, [s]]) => t >= s) ?? Object.entries(T)[0];
  c.globalAlpha = 1; scenes[id](t, t - start, len);
  const flash = 1 - (t - start) / 0.15;
  if (start > 0 && flash > 0) { c.fillStyle = `rgba(244,247,255,${flash * 0.5})`; c.fillRect(0, 0, W, W); }
  return document.querySelector("canvas").toDataURL("image/jpeg", 0.95);
};
