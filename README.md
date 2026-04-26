# SVS Radio

Generative ambient synthesizer built entirely with the **Web Audio API** — no audio files, no samples. Layered rain noise, minor drone pads, and an improvising pentatonic piano that runs forever.

## Stack

- Next.js 15 / TypeScript
- Framer Motion (waveform animation)
- Web Audio API (all synthesis)

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) and click the **SVS** button in the bottom-right corner to start the radio.

## Controls

| Knob | What it does |
|------|-------------|
| Rain | Volume of the filtered white-noise rain layer |
| Pad  | Volume of the four detuned sine drone oscillators |
| Keys | Volume of the generative pentatonic piano notes |
| BPM  | Average tempo of the piano note scheduler (40–120) |

## How the synthesis works

- **Rain** — a looping white-noise buffer routed through a 1200 Hz lowpass and a 400 Hz bandpass filter.
- **Pad** — four sine oscillators tuned to C3 / G3 / Eb3 / C4 (slightly detuned) fed into a procedural convolution reverb (random-noise impulse response with exponential decay).
- **Keys** — a `setInterval` scheduler picks random notes from a C pentatonic scale, creates a short-attack / 2.2-second-decay sine envelope, and schedules them ~150 ms ahead of `AudioContext.currentTime`.

## Add to SVS Headquarters

1. Copy `components/SVSRadio.tsx` into `SVS Headquarters/components/SVSRadio.tsx`.
2. In `SVS Headquarters/app/layout.tsx`, add:
   ```tsx
   import SVSRadio from '@/components/SVSRadio'
   // ...inside <body>:
   <SVSRadio />
   ```
3. `framer-motion` is already a dependency of SVS HQ — no extra packages needed.
