# Spatial Sound OS

**Browser-based spatial sound environment OS. No installation required.**

Open the browser. The OS is running.

---

## What is this?

Spatial Sound OS is a web-first environment generation system. It is not a music player. It creates entire sound environments that adapt to your behavior, time of day, and focus state — all from the browser, with zero installation.

### Core Capabilities

- **80 procedural sounds** generated in real-time via Web Audio API (no audio files needed)
- **Spatial audio positioning** — place sounds in 3D space with drag-and-drop
- **Mode system** — create, save, and instantly switch between sound environments
- **Automation engine** — time-based, idle detection, and tab visibility triggers
- **Productivity dashboard** — track focus time, streaks, peak hours, and top modes
- **Environment marketplace** — install community-shared sound environments
- **Keyboard shortcuts** — Space to play/pause, 1-9 to switch modes, arrows for volume

---

## Quick Start

```bash
npx serve .
```

Then open [http://localhost:3000](http://localhost:3000).

No dependencies. No build step. No framework. Just open and go.

---

## Sound Library

| Category | Count | Sounds |
|----------|-------|--------|
| **Noise** | 7 | White, Pink, Brown, Blue, Violet, Gray, Velvet |
| **Nature** | 18 | Rain (5 variants), Thunderstorm, Ocean Waves, Beach, Wind (3 variants), Forest (3 variants), Stream, River, Waterfall, Swamp |
| **Wildlife** | 8 | Birds (3 variants), Owls, Crickets, Frogs, Cicadas, Whale Song |
| **Fire & Warmth** | 4 | Fireplace, Campfire, Candle Flicker, Furnace |
| **Urban** | 12 | Cafe (3 variants), City (3 variants), Typing, Office, Library, Train, Airplane Cabin, Subway |
| **Focus** | 8 | Alpha/Beta/Theta/Delta/Gamma Waves, Isochronic Alpha/Theta, 528 Hz |
| **Ambient** | 9 | Lo-fi, Drone (3 variants), Synth Pad, Warm Pad, Choir Pad, Organ Drone, Vinyl Crackle |
| **Meditation** | 6 | Singing Bowl, Tibetan Bowl, Crystal Bowl, Temple Bell, Wind Chimes, Om Chant |
| **ASMR** | 8 | Water Drops, Clock Ticking, Pencil Writing, Page Turning, Heartbeat, Breathing, Cat Purring, Fan |

All 80 sounds are procedurally generated using Web Audio API — no external audio files required.

---

## Architecture

```
index.html              Main entry point
css/styles.css          Complete styling (dark theme, glassmorphism)
js/
  app.js                Application bootstrapper
  audio-engine.js       Web Audio API core engine
  sounds.js             Procedural sound generators
  modes.js              Mode system with persistence
  auto-switch.js        Automation engine
  dashboard.js          Analytics and statistics
  ui.js                 UI controller and rendering
  icons.js              SVG icon library (60+ icons)
  storage.js            LocalStorage wrapper
```

### Key Technologies

- **Web Audio API** — Real-time audio synthesis, filtering, spatial panning, frequency analysis
- **AudioContext** — Low-latency audio processing pipeline
- **StereoPannerNode** — Left/right spatial positioning
- **AnalyserNode** — Real-time frequency visualization
- **DynamicsCompressorNode** — Prevents clipping when layering multiple sounds
- **LocalStorage** — Persistent settings, modes, and analytics

---

## Default Modes

| Mode | Sounds | Use Case |
|------|--------|----------|
| **Focus** | Brown Noise + Rain + Lo-fi | Deep work and coding |
| **Chill** | Ocean + Birds + Wind | Relaxation and breaks |
| **Deep Work** | Alpha Waves + Brown Noise | Maximum concentration |
| **Rest** | Ocean + Stream + Wind | Wind down and sleep |
| **Creative** | Cafe + Rain + Lo-fi | Writing and brainstorming |
| **Storm** | Thunder + Heavy Rain + Wind | Immersive atmosphere |

---

## Automation Rules

- **Time-based** — Switch modes at specific times (morning focus, evening chill, night rest)
- **Idle detection** — Auto-switch to rest mode after inactivity
- **Tab visibility** — Pause/switch when tab is hidden

---

## Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `Space` | Play / Pause |
| `1` - `9` | Activate mode by number |
| `Arrow Up` | Volume up |
| `Arrow Down` | Volume down |

---

## Browser Support

Works in all modern browsers with Web Audio API support:
- Chrome 66+
- Firefox 76+
- Safari 14.1+
- Edge 79+

---

## Pricing Model

| Tier | Price | Features |
|------|-------|----------|
| **Free** | $0 forever | All 80 sounds unlimited, unlimited modes, spatial panning, brainwave generators, automation, dashboard, marketplace, import/export, sleep timer |
| **Pro** | $4.99/mo | Everything in Free + AI Environment Generator, AI Sound Recommendations, AI Mode Auto-create, priority support |
| **Premium** | $9.99/mo | Everything in Pro + AI Adaptive Soundscapes, AI Mood Detection, AI Biometric Integration, team environments, API access |

---

## License

MIT
