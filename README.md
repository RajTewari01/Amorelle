<!--
┌──────────────────────────────────────────────────────────────┐
│  22,000 Times "I Love You" — 3D Flower Garden & Bouquet      │
│  Japanese Minimalist Specification (Washi Light)             │
└──────────────────────────────────────────────────────────────┘
-->

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  HERO MASTHEAD (WASHI LIGHT)  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <img src="./assets/garden-masthead.svg" alt="22,000 Times I Love You — 120 Languages 3D Flower Garden and Bouquet" width="100%"/>
</div>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  LINK DOCK  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <a href="#controls-species"><img src="./assets/btn-features.svg" alt="Controls and Species" height="40"/></a>&nbsp;
  <a href="#reel-studio"><img src="./assets/btn-reel-studio.svg" alt="Reel Video Studio" height="40"/></a>&nbsp;
  <a href="#deploy-preview"><img src="./assets/btn-deploy.svg" alt="Deploy and GitHub Preview" height="40"/></a>
  <br/><br/>
  <img src="https://img.shields.io/badge/Three.js-r128-141413?style=flat&labelColor=f7f5f0" height="20"/>
  <img src="https://img.shields.io/badge/Languages-120_Phrases-c43225?style=flat&labelColor=f7f5f0" height="20"/>
  <img src="https://img.shields.io/badge/3D_Forms-6_Species-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/Palettes-5_Themes-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/Format-Single_File_HTML-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/Export-720x1280_WebM-ece8df?style=flat" height="20"/>
</div>

<br/>

> **22,000 Times "I Love You"** is a single-file, zero-build **Three.js (`r128`)** WebGL experience stored in [`22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html`](./22,000%20Times%20_I%20Love%20You_%20%E2%80%94%20120%20Languages%203D%20Flower%20Garden%20%26%20Bouquet%20%284%29.html). It procedurally paints **120 translations** of *"I love you"* onto `1024 × 1024` color and bump canvas textures (`21,709` rendered phrases on the default Rose), sculpts **6 interactive 3D floral forms**, and includes a built-in **9:16 Reel Video Studio** that captures synchronized WebGL visuals and Web Audio into `.webm`.

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  OVERVIEW & CONTROLS  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="controls-species"></a>

### `〇一 · Interactive Controls & Species`

<table>
<tr>
<td width="50%" valign="top">

<sub>`BOTANICAL FORMS (6 SPECIES)`</sub>

| Species Tab | `data-species` | Default Role in Scene |
|:---|:---|:---|
| **Rose** | `rose` | Default centerpiece (`21,709` phrases on `#hero-count`) |
| **Lotus** | `lotus` | Layered water-blossom geometry |
| **Sunflower** | `sunflower` | Dense radial floret & petal crown |
| **Lily** | `lily` | Sculpted trumpet-form petals |
| **Sakura** | `sakura` | Five-petal cherry blossom geometry |
| **Bouquet** | `bouquet` | Multi-flower arranged showcase |

</td>
<td width="50%" valign="top">

<sub>`COLOR PALETTES (5 THEMES) & VIEWPORT CONTROLS`</sub>

| Palette Swatch | Key | Display Title |
|:---|:---|:---|
| **Magenta** | `rose` | `Magenta Rose` |
| **Crimson** | `crimson` | `Velvet Crimson` |
| **Pearl** | `blush` | `Blush Pearl` |
| **Sun** | `gold` | `Golden Sun` |
| **Orchid** | `violet` | `Midnight Orchid` |

<br/>

- **`Auto-Spin`** (`#btn-rotate`) — Continuous camera/flower turntable rotation
- **`Close-Up`** (`#btn-zoom`) — Macro framing toggle on inner petals
- **`Bloom`** (`#bloom-slider`) — Continuous `0.18`–`1.00` (`18%`–`100%`) openness slider
- **`120 Languages`** (`#btn-langs`) — Searchable language drawer with `#phrase-toast` feedback
- **`Reel Video`** (`#btn-reel`) — Launches the 9:16 video choreography modal

</td>
</tr>
</table>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ARCHITECTURE & REEL STUDIO  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="reel-studio"></a>

### `〇二 · Procedural Rendering & Reel Studio`

<div align="center">
  <img src="./assets/architecture-flow.svg" alt="Procedural Three.js Texture Generation and Reel Studio Export Pipeline" width="100%"/>
</div>

<br/>

<table>
<tr>
<td width="50%" valign="top">

<sub>`PROCEDURAL TEXTURE & MESH ENGINE`</sub>

- **Deterministic Seeding:** Uses `mulberry32` PRNG alongside the `LANGUAGES` (`120` translations), `PALETTES`, and `SPECIES_META` registries inside the self-contained HTML script.
- **On-the-Fly Petal Typography (`createPetalTextureSet`):** Generates paired `1024 × 1024` `<canvas>` surfaces (`colorCanvas` and `bumpCanvas`) directly in browser memory—zero external image sprites or texture packs required.
- **Live HUD Counters:** Updates `#hero-count` and `#species-label` dynamically across floral arrangements and opens `#phrase-toast` when exploring individual languages.

</td>
<td width="50%" valign="top">

<sub>`INSTAGRAM REEL STUDIO (16s · 720 × 1280)`</sub>

- **7-Scene Choreography (`REEL_TIMELINE`):** Sequences `Rose` (`0.0s–3.8s`) → `Macro` (`3.8s–6.4s`) → `Lotus` (`6.4s–7.8s`) → `Sunflower` (`7.8s–9.2s`) → `Lily` (`9.2s–10.6s`) → `Sakura` (`10.6s–11.8s`) → `Bouquet` (`11.8s–16.0s`) with `easeOutCubic` camera and bloom transitions.
- **Canvas HUD Overlays (`renderReelOverlay`):** Draws `"i wrote “i love you” 22,000 times"`, `"in 120 languages · pure three.js"`, animated `CODE_SNIPPET_LINES`, and a progress indicator onto `#reel-canvas`.
- **Web Audio + MediaRecorder Export:** Synthesizes a 4-bar chord progression (`Fmaj7 → G6 → Em7 → Am9`) via `AudioContext` (`Music: On` toggle `#btn-reel-audio`), muxes it with `reelCanvas.captureStream`, and downloads `love-flower-reel.webm`.

</td>
</tr>
</table>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  LOCAL RUN, DEPLOYMENT & GITHUB PROFILE  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="deploy-preview"></a>

### `〇三 · Local Run, Static Deployment & GitHub Profile Preview`

<table>
<tr>
<td width="50%" valign="top">

<sub>`RUNNING & DEPLOYING AS A STATIC SITE`</sub>

1. **Open Locally:** Double-click [`22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html`](./22,000%20Times%20_I%20Love%20You_%20%E2%80%94%20120%20Languages%203D%20Flower%20Garden%20%26%20Bouquet%20%284%29.html) in Chrome, Edge, or Firefox (internet access needed once to fetch `three.min.js` `r128` from `cdnjs`).
2. **Serve via HTTP (Recommended for Reel Capture):**

```bash
python -m http.server 8080
```

3. **Deploy to Vercel or GitHub Pages:** Copy or rename the HTML file to `index.html` inside the project root so static hosts serve it at `/` without needing a trailing filename.

</td>
<td width="50%" valign="top">

<sub>`SHOWING THE FLOWER ON A GITHUB PROFILE README`</sub>

> GitHub's README sanitizer strips `<script>`, `<canvas>`, WebGL, and `<iframe>`, so a **live interactive Three.js canvas cannot execute inside a GitHub Profile `README.md`**.

**Best Working Alternatives for `RajTewari01/RajTewari01`:**

1. **Looping 3D Preview (Closest to Live):** Click **`Reel Video` → `Record & Export Video (16s)`** in the app (or capture a short `Auto-Spin` clip), convert `love-flower-reel.webm` to a lightweight looping `.webp` or `.gif` (or drag an `.mp4` into GitHub's markdown editor), and wrap it in `<a href="https://your-deployed-url">...</a>`.
2. **CSS / SMIL Animated Washi SVG:** Reference a zero-JavaScript animated `.svg` via `<img>` styled to match the Washi Light palette and link it to the live deployed app.

</td>
</tr>
</table>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  WORKSPACE LAYOUT  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

### `〇四 · Workspace Layout`

```text
D:\love_app\
├── 22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html
├── README.md
└── assets/
    ├── garden-masthead.svg
    ├── divider-ma.svg
    ├── btn-features.svg
    ├── btn-reel-studio.svg
    ├── btn-deploy.svg
    └── architecture-flow.svg
```

<br/>

<div align="center">
  <img src="./assets/divider-ma.svg" width="100%" alt=""/>
  <br/>
  <sub>Three.js r128 · 120 Languages · Procedural WebGL Garden &amp; 9:16 Reel Studio</sub>
</div>
