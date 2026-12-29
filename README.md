<!--
┌──────────────────────────────────────────────────────────────┐
│  Amorelle — 22,000 Times "I Love You" 3D Flower Garden       │
│  Next.js 16 · Hardened WASM · O(n log n) · Flutter Mobile    │
│  Japanese Minimalist Specification (Washi Light)             │
└──────────────────────────────────────────────────────────────┘
-->

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  HERO MASTHEAD (WASHI LIGHT)  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <img src="./assets/garden-masthead.svg" alt="Amorelle — 22,000 Times I Love You, Next.js 16, Flutter, Three.js, Hardened WebAssembly, and O(n log n) Index" width="100%"/>
</div>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  RESPONSIVE SINGLE-ROW LINK DOCK  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <a href="#controls-species"><img src="./assets/btn-features.svg" alt="Demo and Controls" width="33.33%"/></a><a href="#architecture"><img src="./assets/btn-reel-studio.svg" alt="Architecture SVG" width="33.33%"/></a><a href="https://amorelle-app.vercel.app"><img src="./assets/btn-deploy.svg" alt="Open Amorelle on Vercel" width="33.33%"/></a>
  <br/><br/>
  <img src="./assets/spec-pills.svg" alt="Next.js 16 + Flutter App, Hardened WebAssembly, O(n log n) Zero N+1, Three.js + Docker + CI, 6 Sculpted Species, Hold-to-Slide Liquid Glass, 9 Themes, 120 Languages, Gift Links, and 50x Portal Splash" width="100%"/>
</div>

<br/>

> **Primary Amorelle Domain:** https://amorelle-app.vercel.app · **Mirror Alias:** https://loveapp-weld.vercel.app · **Atelier Settings:** https://amorelle-app.vercel.app/settings
>
> **Amorelle (`22,000 Times "I Love You"`)** pairs a modular **Next.js 16 + TypeScript + Three.js** 3D floral atelier backed by a **hardened AssemblyScript WebAssembly geometry kernel** (`public/wasm/flower_kernel.wasm`), **`O(n log n)` indexed lookups**, and **private gift links (`/?g=...`)** with a cross-platform **Flutter mobile wrapper (`apps/mobile/`)** featuring the `50×` calligraphic `Pacifico` ink-wipe portal splash, concurrent `t = 0` WebView preloading, and a smoked-black translucent morphing dock. The original single-file HTML archive stays preserved in [`22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html`](./22,000%20Times%20_I%20Love%20You_%20%E2%80%94%20120%20Languages%203D%20Flower%20Garden%20%26%20Bouquet%20%284%29.html).

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  DEMO VIDEO & GARDEN HUD  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="controls-species"></a>

### `〇一 · Live Demo Showcase, Live App Preview & Hold-to-Slide Studio`

<table>
  <tr>
    <td width="25%" align="center" valign="top">
      <a href="./assets/amorelle-demo.mp4" title="Watch full 1080p Amorelle promo reel (36s with audio)">
        <img src="./assets/amorelle-demo.gif" alt="Amorelle 3D Flower Garden Walkthrough Reel" width="100%"/>
      </a>
      <br/>
      <sub><a href="./assets/amorelle-demo.mp4">▶ Promo Reel (MP4)</a></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <a href="https://amorelle-app.vercel.app/" title="Launch Live 3D Rose on amorelle-app.vercel.app">
        <img src="./assets/live-preview-rose.png" alt="Amorelle Live 3D Rose Preview" width="100%"/>
      </a>
      <br/>
      <sub><a href="https://amorelle-app.vercel.app/">🌹 Live Solo Rose (/)</a></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <a href="https://amorelle-app.vercel.app/?sp=bouquet" title="Launch Live 7-Species 3D Bouquet on amorelle-app.vercel.app">
        <img src="./assets/live-preview-bouquet.png" alt="Amorelle Live 3D Bouquet Preview" width="100%"/>
      </a>
      <br/>
      <sub><a href="https://amorelle-app.vercel.app/?sp=bouquet">💐 Live Bouquet (?sp=bouquet)</a></sub>
    </td>
    <td width="25%" align="center" valign="top">
      <a href="https://amorelle-app.vercel.app/settings" title="Open Live Cupertino Atelier Settings">
        <img src="./assets/live-preview-settings.png" alt="Amorelle Cupertino Settings Screen" width="100%"/>
      </a>
      <br/>
      <sub><a href="https://amorelle-app.vercel.app/settings">⚙️ Cupertino /settings</a></sub>
    </td>
  </tr>
</table>

- **Edge-to-Edge Fullscreen HUD ([`LoveGardenApp.tsx`](./src/components/LoveGardenApp.tsx)):** Bare enlarged top-left **Settings SVG** icon (no background disc) linking to [`/settings`](./src/app/settings/page.tsx) and a translucent smoked-glass top-right counter card, positioned cleanly below notches/status bars via live safe insets (`--app-safe-top` / `--app-safe-bottom`).
- **Hold-to-Slide Apple Liquid Glass Dock ([`globals.css`](./src/app/globals.css)):** Press, hold, and glide horizontally across all `6` sculpted species (`Rose`, `Lotus`, `Sunflower`, `Lily`, `Sakura`, `Bouquet`) as an elevated translucent Liquid Glass lens interpolates at `120Hz` via `O(log n)` binary search and swaps 3D blooms live.
- **Send Personalized Gift ([`GiftModal.tsx`](./src/components/GiftModal.tsx)):** Enter Lover’s Name, Sender, Note, and one of `5` illustrated/Washi message bubbles to generate a no-code `/?g=...` link with tailored SSR OpenGraph metadata, floating balloon hearts, and a 3D gold keepsake card.
- **1-Minute Sumi-Black Washi Reel Studio ([`reelEngine.ts`](./src/engine/reelEngine.ts)):** Exports a `9:16` (`720×1280`) video over flat Sumi-Black kozo paper (`#0B0B0D`) traversing every flower and spotlighting all `120` languages alongside synthesized Web Audio (`Fmaj7 → G6 → Em7 → Am9`).
- **Cupertino `/settings` Atelier:** Persistent toggles for **Hide Color**, **Hide Languages**, **Auto-Spin**, **Close-Up**, **120-Language Explorer**, custom CSS gradient builder, and **9 Multi-Stop Palettes**.

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ARCHITECTURE & O(N LOG N) ENGINE  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="architecture"></a>

### `〇二 · End-to-End Washi Architecture & O(n log n) Optimizations`

<div align="center">
  <img src="./assets/architecture-flow.svg" alt="Amorelle Flutter, Next.js 16, O(n log n) Indexing, Hardened WebAssembly, and CI/CD Architecture" width="100%"/>
</div>

<br/>

- **Hardened Binary Geometry Kernel ([`wasm/petal-kernel.ts`](./wasm/petal-kernel.ts) → `public/wasm/flower_kernel.wasm`):** Compiled with `--optimizeLevel 3 --shrinkLevel 2 --noAssert --runtime stub`; executes `13` 3D surface kernels behind numeric dispatch `run(kind)` and invalidates cache via build-time SHA-256 (`NEXT_PUBLIC_WASM_HASH`). Zero `.map` files ship in production (`productionBrowserSourceMaps: false`).
- **Eliminated `N+1` Queries & `O(n²)` Paths via `O(n log n)` / `O(log n)` Indexing ([`src/lib/searchIndex.ts`](./src/lib/searchIndex.ts)):**
  - **`SortedSearchIndex` (`O(n log n)` build → `O(log n)` queries):** Sorts all `120` languages once and runs binary-search `lowerBoundByKey` prefix range lookups with pre-lowercased haystacks across [`LanguageDrawer.tsx`](./src/components/LanguageDrawer.tsx) and [`LanguagesSettingsView.tsx`](./src/components/settings/LanguagesSettingsView.tsx), paired with `O(1)` `Map` lookups (`LANGUAGE_BY_NAME`, `PALETTE_SWATCH_BY_KEY`, `BUBBLE_THEME_BY_KEY`) replacing per-render `.find()` scans.
  - **`O(log n)` Hold-Slide & Reel Binary Search:** Replaces `120Hz` pointermove layout thrashing and linear timeline scans with pre-captured tab geometry + `findNearestCenterSegment` (`O(log n)`) and `findIntervalIndex` (`O(log n)`).
  - **`O(n)` Timeline Progress Layout:** Replaces the nested `O(n²)` chapter offset loop inside [`reelEngine.ts`](./src/engine/reelEngine.ts) `compositeFrame` with cached `O(n)` prefix-sum segments (`computeTimelineBarLayout`).
  - **Zero `N+1` Canvas Text Measuring ([`textures.ts`](./src/engine/textures.ts)):** Caches phrase widths per `(fontStr, suffix)` inside `PHRASE_WIDTH_CACHE` (`Float64Array`, `O(N)` once per font vs. `~5,000+` redundant `measureText` calls across bouquet petals).
  - **`O(n)` Three.js Scene Cleanup ([`gardenViewport.ts`](./src/engine/gardenViewport.ts)):** Switched from repeated `children[0]` front-splice `remove()` loops (`O(n²)`) to native `bloomHead.clear()` / `soloStemGroup.clear()`.

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  PALETTES & FLUTTER MOBILE APP  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="palettes-mobile"></a>

### `〇三 · Botanical Palettes & Flutter Mobile App`

<div align="center">
  <img src="./assets/palettes-showcase.svg" alt="9 Multi-Stop Botanical Color Themes Showcase" width="100%"/>
</div>

<br/>

- **Preloaded Floral Splash & Calligraphy Transition ([`launch_screen.dart`](./apps/mobile/lib/screens/launch_screen.dart)):** Pre-fetches `GoogleFonts.pacifico()` and executes an isolated `60fps` `AnimationController` (`2500ms` horizontal razor-edge `ShaderMask` nib-wipe `-1.5 → -1.4`, velvet burgundy `#781939` scrim over [`amorelle_splash.jpg`](./apps/mobile/assets/images/amorelle_splash.jpg), `500ms` hold, and `50×` `easeInExpo` portal zoom) while [`amorelle_home_screen.dart`](./apps/mobile/lib/screens/amorelle_home_screen.dart) preloads `https://amorelle-app.vercel.app` underneath from `t = 0ms`.
- **Smoked-Black Translucent Morphing Dock ([`apple_floating_dock.dart`](./apps/mobile/lib/widgets/apple_floating_dock.dart)):** Positioned cleanly above `.bottom-stack` on the lower right as a pure smoked translucent black glass rounded square that morphs upwards in height (`52px → 182px`) into **Reload**, **Back** (supporting Next.js SPA routes via `onUrlChange` + `window.history.back()`), and **Home** (anchored at the bottom).

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  LOCAL RUN, DOCKER & DEPLOYMENT  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="deploy-preview"></a>

### `〇四 · Local Development, Docker & Deploy`

```bash
npm install
npm run dev          # compiles WASM + starts Next.js dev server
npm run typecheck    # TypeScript check
npm run lint         # ESLint check
npm test             # giftCodec, WASM kernel, Reel & O(n log n) searchIndex suites
npm run build        # compiles WASM + production Next build

# Multi-stage standalone Docker container
docker build -t amorelle .
docker run -p 3000:3000 amorelle

# Production Vercel deploy (https://amorelle-app.vercel.app)
npx vercel --prod --yes

# Flutter Mobile App (apps/mobile — Android, iOS, Web)
cd apps/mobile
flutter pub get
dart run flutter_launcher_icons
flutter analyze && flutter test
flutter run
```

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  PROJECT STRUCTURE  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

### `〇五 · Workspace Layout`

```text
Amorelle/
├── .github/workflows/ci.yml
├── Dockerfile
├── next.config.ts
├── package.json
├── apps/
│   └── mobile/                          # Flutter Amorelle mobile app (Android, iOS, Web)
│       ├── assets/
│       │   ├── app_icon.png             # Custom white-on-crimson rose launcher icon
│       │   └── images/amorelle_splash.jpg # Pastel watercolor floral preloading backdrop
│       ├── lib/
│       │   ├── main.dart                # AmorelleApp edge-to-edge entrypoint
│       │   ├── screens/
│       │   │   ├── launch_screen.dart   # 50x portal Pacifico nib-wipe splash overlay
│       │   │   └── amorelle_home_screen.dart # Preloaded garden WebView & safe insets
│       │   └── widgets/
│       │       ├── apple_floating_dock.dart # Smoked-black upward morphing Reload/Back/Home dock
│       │       └── garden_web_surface.dart  # Concurrent WebView + SPA Back abstraction
│       ├── test/widget_test.dart        # Preload splash, dock morph & SPA nav widget tests
│       └── pubspec.yaml
├── wasm/
│   ├── tsconfig.json
│   └── petal-kernel.ts                  # Hardened AssemblyScript -> flower_kernel.wasm
├── src/
│   ├── app/                             # page.tsx (?g= SSR), layout.tsx, icon.png, settings/*
│   ├── components/                      # LoveGardenApp (hold-slide), SettingsView, GiftModal, Drawer
│   ├── data/                            # O(n log n) language index, 9 palettes, 5 bubble themes
│   ├── engine/                          # wasmBridge, memoized textures, geometries, reelEngine
│   ├── lib/                             # searchIndex (binary search + O(n log n)), giftCodec, settings
│   ├── types/                           # TypeScript interfaces & unions
│   └── utils/                           # mulberry32 PRNG & easing
├── tests/                               # giftCodec, wasmKernel, reelConfig & searchIndex suites
├── assets/                              # Washi Light SVGs, demo reel & live app screenshots
├── README.md
└── 22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html
```

<br/>

<div align="center">
  <img src="./assets/divider-ma.svg" width="100%" alt=""/>
  <br/>
  <sub>Amorelle · Next.js · Three.js · Hardened AssemblyScript WebAssembly · O(n log n) Engine · Flutter · 120 Languages</sub>
</div>
