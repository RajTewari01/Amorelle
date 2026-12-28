<!--
┌──────────────────────────────────────────────────────────────┐
│  Amorelle — 22,000 Times "I Love You" 3D Flower Garden       │
│  Next.js Web Studio · Hardened WASM · Flutter Mobile App     │
│  Japanese Minimalist Specification (Washi Light)             │
└──────────────────────────────────────────────────────────────┘
-->

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  HERO MASTHEAD (WASHI LIGHT)  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <img src="./assets/garden-masthead.svg" alt="22,000 Times I Love You — Next.js, Three.js, and Hardened WebAssembly" width="100%"/>
</div>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  RESPONSIVE SINGLE-ROW LINK DOCK  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <a href="#controls-species"><img src="./assets/btn-features.svg" alt="Controls and Species" width="33.33%"/></a><a href="#reel-studio"><img src="./assets/btn-reel-studio.svg" alt="WASM Architecture" width="33.33%"/></a><a href="https://loveapp-weld.vercel.app"><img src="./assets/btn-deploy.svg" alt="Open Live Vercel Garden" width="33.33%"/></a>
  <br/><br/>
  <img src="./assets/spec-pills.svg" alt="Next.js 16 App Router, Hardened WebAssembly, Three.js r188 WebGL, Docker and CI/CD, 6 Sculpted 3D Species, 9 Botanical Color Themes, 120 Languages, Gift Links, and 1m Reel Studio" width="100%"/>
</div>

<br/>

> **Live App:** https://loveapp-weld.vercel.app · **Settings & Themes:** https://loveapp-weld.vercel.app/settings
>
> **Amorelle (`22,000 Times "I Love You"`)** combines a modular **Next.js + TypeScript + Three.js** 3D floral studio backed by a **hardened AssemblyScript WebAssembly geometry kernel** (`public/wasm/flower_kernel.wasm`) and **no-code gift links (`/?g=...`)** with a cross-platform **Flutter mobile wrapper (`apps/mobile/`)** featuring the `Amorelle` diagonal ink-wipe splash screen and custom crimson-rose launcher icon. The original standalone HTML archive remains intact in [`22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html`](./22,000%20Times%20_I%20Love%20You_%20%E2%80%94%20120%20Languages%203D%20Flower%20Garden%20%26%20Bouquet%20%284%29.html).

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  FEATURES, GIFT LINKS & MULTI-THEME STUDIO  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="controls-species"></a>

### `〇一 · Garden HUD, Gift Links & Multi-Theme Studio`

- **Minimalist HUD & Compact Box (`/`):** Top-left **Settings SVG** icon button ([`/settings`](./src/app/settings/page.tsx)) paired with a dynamic frosted top-right box showing the active language, phrase count, and `"I love you"` phrase.
- **6 Sculpted 3D Species:** `Rose` (`36×32` velvet hybrid-tea petals, non-intersecting `52`-petal spiral), `Lotus` (golden seed pod + stamens), `Sunflower` (`22×28` smooth ray florets + `140`-bud Vogel Fibonacci center), `Lily`, `Sakura`, and the multi-layered `Bouquet` wrap.
- **Send Personalized Gift (`src/components/GiftModal.tsx`):** Enter Lover's Name (`to`), Sender (`from`), and Love Note (`note`) to copy a clean `/?g=...` share link with tailored SSR metadata (`For <Name> — 22,000 Times "I Love You"`), a 3D Bouquet gold keepsake card, and zero visible code.
- **1-Minute Instagram Washi Reel (`src/engine/reelEngine.ts`):** Renders a native `9:16` (`720×1280`) video on matte Sumi-Black Washi paper (`#0B0B0D`, zero gradients) traversing all `6` blooms with Japanese typography (`薔薇`, `蓮`, `向日葵`, `百合`, `桜`, `花束`), spotlighting every single one of all `120` languages (`001/120 → 120/120`) alongside a continuous archive ribbon and synthesized Web Audio (`Fmaj7 → G6 → Em7 → Am9`).
- **Full Atelier Settings (`/settings`):** Persistent controls for **Auto-Spin**, **Close-Up Macro View**, **Bloom Openness** (`18%–100%`), **4 Backdrop Atmospheres**, searchable **120 Languages** explorer/pinner, and **9 Multi-Stop Botanical Color Themes**:

<div align="center">
  <img src="./assets/palettes-showcase.svg" alt="9 Multi-Stop Botanical Color Themes Showcase" width="100%"/>
</div>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ARCHITECTURE & HARDENED WASM  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="reel-studio"></a>

### `〇二 · Hardened WebAssembly & Architecture`

<div align="center">
  <img src="./assets/architecture-flow.svg" alt="Next.js, Hardened WebAssembly, Three.js, and CI/CD Pipeline" width="100%"/>
</div>

<br/>

- **Binary Geometry Engine (`wasm/petal-kernel.ts` -> `public/wasm/flower_kernel.wasm`):** Compiled with `--optimizeLevel 3 --shrinkLevel 2 --noAssert --runtime stub`; exposes `13` 3D surface kernels behind numeric dispatch `run(kind)` and is cache-busted automatically per build via SHA-256 (`NEXT_PUBLIC_WASM_HASH`).
- **Zero Browser Source Maps (`next.config.ts`):** Enforces `productionBrowserSourceMaps: false` and security headers across routes.
- **CI/CD & Multi-Stage Docker ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml), [`Dockerfile`](./Dockerfile)):** Verifies WASM compilation, `tsc --noEmit`, `eslint`, `9` unit/WASM tests, Next build, zero `.map` output, container HTTP healthchecks, and optional Vercel CD.

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  LOCAL RUN, DOCKER & DEPLOYMENT  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="deploy-preview"></a>

### `〇三 · Local Development, Docker & Deploy`

```bash
npm install
npm run dev          # compiles WASM + starts Next.js dev server
npm run typecheck    # TypeScript check
npm run lint         # ESLint check
npm test             # WASM kernel + Gift Codec + Reel timeline tests
npm run build        # compiles WASM + production Next build

# Multi-stage standalone Docker container
docker build -t love-app .
docker run -p 3000:3000 love-app

# Production Vercel deploy
npx vercel --prod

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

### `〇四 · Workspace Layout`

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
│       │   └── images/amorelle_splash.jpg # Pastel watercolor floral preloading splash
│       ├── lib/
│       │   ├── main.dart                # AmorelleApp entrypoint
│       │   ├── screens/
│       │   │   ├── launch_screen.dart   # Floral Pacifico "Amorelle" preloading splash overlay
│       │   │   └── amorelle_home_screen.dart # Preloaded 3D garden WebView & Apple retry UI
│       │   └── widgets/
│       │       ├── apple_floating_dock.dart # Morphing height Home / Back / Reload dock
│       │       └── garden_web_surface.dart  # Concurrent WebView preload abstraction
│       ├── test/widget_test.dart        # Preload splash, dock morph & nav tests
│       └── pubspec.yaml
├── wasm/
│   ├── tsconfig.json
│   └── petal-kernel.ts                  # Hardened AssemblyScript -> flower_kernel.wasm
├── src/
│   ├── app/                             # page.tsx (?g= metadata), settings/page.tsx, layout.tsx, globals.css
│   ├── components/                      # LoveGardenApp, SettingsView, GiftModal, LanguageDrawer, ReelStudioModal
│   ├── data/                            # 120 languages, 9 color palettes, 6 species metadata
│   ├── engine/                          # wasmBridge, textures, geometries, stems, viewport, reelEngine
│   ├── lib/                             # giftCodec, gardenSettings
│   ├── types/                           # TypeScript interfaces & unions
│   └── utils/                           # mulberry32 PRNG & easing
├── tests/                               # giftCodec, reelConfig & compiled WASM verification suites
├── assets/                              # Washi Light responsive SVG documentation graphics
├── README.md
└── 22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html
```

<br/>

<div align="center">
  <img src="./assets/divider-ma.svg" width="100%" alt=""/>
  <br/>
  <sub>Next.js · Three.js · Hardened AssemblyScript WebAssembly · Flutter · 120 Languages</sub>
</div>
