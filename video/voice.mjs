// Narration from ElevenLabs: one WAV per scene in out/audio, and their lengths in durations.json.
// Needs ELEVENLABS_API_KEY, and ffmpeg and ffprobe on the PATH.
import { execFileSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";

const lines = {
  hook: "Your brittle release scripts are the only code you test in production.",
  lever: "Start with a dry run.",
  belt: "Test. Changelog. Build once. Tag.",
  jam: "Jammed? Just rerun it.",
  ship: "Ship packages, GitHub releases, and container images.",
  next: "Attested, verified, and on to the next version, automatically.",
  outro: "Replace your scripts with Releases as Code, for JavaScript, Ruby, Rust, dot net, and Swift.",
};

const key = process.env.ELEVENLABS_API_KEY;
if (!key) throw new Error("Set ELEVENLABS_API_KEY.");
const voice = "XrExE9yKIg1WjnnlVkGX"; // Matilda, a stock ElevenLabs voice.
mkdirSync("out/audio", { recursive: true });
const durations = {};
for (const [id, text] of Object.entries(lines)) {
  const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({ text, model_id: "eleven_multilingual_v2" }),
  });
  if (!response.ok) throw new Error(`ElevenLabs failed: ${response.status} ${await response.text()}`);
  const raw = `out/audio/${id}.mp3`, wav = `out/audio/${id}.wav`;
  writeFileSync(raw, Buffer.from(await response.arrayBuffer()));
  execFileSync("ffmpeg", ["-y", "-v", "error", "-i", raw, "-af", "silenceremove=start_periods=1:start_threshold=-50dB,loudnorm=I=-18:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "1", wav]);
  rmSync(raw);
  durations[id] = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "default=nw=1:nk=1", wav], { encoding: "utf8" }));
}
writeFileSync("out/audio/durations.json", JSON.stringify(durations, null, 2));
console.log(`Narration: ${Object.values(durations).reduce((a, b) => a + b, 0).toFixed(1)} s`);
