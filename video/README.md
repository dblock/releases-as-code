# Video

The [video](releases-as-code.mp4) in the [README](../README.md) and its source: a canvas animation, an ElevenLabs voiceover and a synthesized music track.

## Build

Install [Node.js](https://nodejs.org) and [ffmpeg](https://ffmpeg.org), then run these in this folder.

```sh
npm install
npx playwright install chromium
ELEVENLABS_API_KEY=... npm run voice
npm run build
```

The video is written to `out/releases-as-code.mp4`. `npm run preview` writes a sheet of still frames to `out/sheet.jpg` instead.

Scenes are in `anim.js`, narration in `voice.mjs`, music in `beat.mjs` and timing in `build.mjs`.

After a rebuild, copy the new video over `releases-as-code.mp4` and update `poster.jpg`.
