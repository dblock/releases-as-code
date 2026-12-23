// Original upbeat track, synthesized: 120 bpm, C G Am F, with a final hit at `end`.
import { writeFileSync } from "node:fs";
export function beat(path, seconds) {
  const R = 48000, n = Math.round(seconds * R), out = new Float32Array(n), beatLen = 0.5;
  let seed = 7;
  const noise = () => ((seed = (seed * 16807) % 2147483647) / 1073741823.5) - 1;
  const add = (at, len, fn) => { const a = Math.round(at * R); for (let i = 0; i < len * R && a + i < n; i++) out[a + i] += fn(i / R); };
  const hz = (m) => 440 * 2 ** ((m - 69) / 12);
  const chords = [[48, 60, 64, 67], [43, 59, 62, 67], [45, 60, 64, 69], [41, 57, 60, 65]];
  const end = seconds - 1.2;
  for (let b = 0; b * beatLen < end; b++) {
    const t = b * beatLen, [root, ...tones] = chords[Math.floor(b / 4) % 4];
    add(t, 0.25, (x) => 0.7 * Math.sin(2 * Math.PI * (50 * x + 4 * (1 - Math.exp(-x * 30)))) * Math.exp(-x * 14));
    if (b % 2) add(t, 0.18, (x) => 0.22 * noise() * Math.exp(-x * 28));
    add(t + 0.25, 0.06, (x) => 0.09 * noise() * Math.exp(-x * 90));
    for (const off of [0.25, 0.375]) add(t + off, 0.11, (x) => 0.22 * Math.tanh(3 * Math.sin(2 * Math.PI * hz(root - 12 + (off > 0.3 ? 12 : 0)) * x)) * Math.exp(-x * 16));
    for (let s = 0; s < 2; s++) add(t + s * 0.25, 0.3, (x) => { const f = hz(tones[(b * 2 + s) % 3] + 12); return 0.11 * (Math.sin(2 * Math.PI * f * x) + 0.35 * Math.sin(4 * Math.PI * f * x)) * Math.exp(-x * 11) * Math.min(1, x * 400); });
  }
  for (const m of [36, 48, 60, 64, 67, 72]) add(end, 1.2, (x) => 0.13 * Math.sin(2 * Math.PI * hz(m) * x) * Math.exp(-x * 3) * Math.min(1, x * 400));
  add(end, 0.5, (x) => 0.25 * noise() * Math.exp(-x * 9));
  const wav = Buffer.alloc(44 + n * 2);
  wav.write("RIFF"); wav.writeUInt32LE(36 + n * 2, 4); wav.write("WAVEfmt ", 8); wav.writeUInt32LE(16, 16); wav.writeUInt16LE(1, 20); wav.writeUInt16LE(1, 22);
  wav.writeUInt32LE(R, 24); wav.writeUInt32LE(R * 2, 28); wav.writeUInt16LE(2, 32); wav.writeUInt16LE(16, 34); wav.write("data", 36); wav.writeUInt32LE(n * 2, 40);
  for (let i = 0; i < n; i++) wav.writeInt16LE(Math.round(Math.tanh(out[i]) * 30000), 44 + i * 2);
  writeFileSync(path, wav);
}
