<!--
┌──────────────────────────────────────────────────────────────┐
│  22,000 Times "I Love You" — 3D Flower Garden & Bouquet      │
│  Japanese Minimalist Specification (Washi Light)             │
└──────────────────────────────────────────────────────────────┘
-->

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  HERO MASTHEAD (WASHI LIGHT)  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <img src="./assets/garden-masthead.svg" alt="22,000 Times I Love You — Next.js, Three.js, and Hardened WebAssembly" width="100%"/>
</div>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  LINK DOCK  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<div align="center">
  <a href="#controls-species"><img src="./assets/btn-features.svg" alt="Controls and Species" height="40"/></a>&nbsp;
  <a href="#reel-studio"><img src="./assets/btn-reel-studio.svg" alt="Architecture and WASM" height="40"/></a>&nbsp;
  <a href="#deploy-preview"><img src="./assets/btn-deploy.svg" alt="Docker, CI/CD, and Deploy" height="40"/></a>
  <br/><br/>
  <img src="https://img.shields.io/badge/Next.js-16_App_Router-141413?style=flat&labelColor=f7f5f0" height="20"/>
  <img src="https://img.shields.io/badge/WebAssembly-Hardened_AS-c43225?style=flat&labelColor=f7f5f0" height="20"/>
  <img src="https://img.shields.io/badge/3D_Forms-6_Species-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/Palettes-9_Themes-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/Languages-120_Phrases-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/Docker-Multi_Stage-ece8df?style=flat" height="20"/>
  <img src="https://img.shields.io/badge/CI%2FCD-GitHub_Actions-ece8df?style=flat" height="20"/>
</div>

<br/>

> **22,000 Times "I Love You"** is a modular **Next.js + TypeScript + Three.js** 3D floral experience backed by a **hardened AssemblyScript WebAssembly geometry kernel** (`public/wasm/flower_kernel.wasm`) and **personalized no-code gift links (`/?g=...`)**. The original single-file HTML prototype remains preserved in [`22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html`](./22,000%20Times%20_I%20Love%20You_%20%E2%80%94%20120%20Languages%203D%20Flower%20Garden%20%26%20Bouquet%20%284%29.html) for reference and standalone remixing.

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  CONTROLS & PERSONALIZED GIFTS  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="controls-species"></a>

### `〇一 · Personalized Gift Links & 3D Controls`

<table>
<tr>
<td width="50%" valign="top">

<sub>`SEND A NAMED BLOOM (ZERO CODE)`</sub>

- **`Send Gift` Modal (`src/components/GiftModal.tsx`):** Enter recipient name (`to`), sender (`from`), personal note (`note`), opening species, and color palette, then copy a Base64URL gift link (`/?g=...`).
- **Dynamic Server Metadata (`src/app/page.tsx`):** Generates tailored `<title>` & description tags (`For <Name> — 22,000 Times "I Love You"`) when shared in chat apps.
- **3D Bouquet Keepsake Card & Dedication HUD:** Displays a custom Dedication Badge, optional cream/gold florist gift tag beside the Bouquet satin bow, and a **code-free Reel Dedication Card**.

</td>
<td width="50%" valign="top">

<sub>`6 3D SPECIES · 9 PALETTES · DEDICATED /settings`</sub>

- **Minimalist HUD & `/settings` Route ([`src/app/settings/page.tsx`](./src/app/settings/page.tsx)):** Top-left **Settings SVG** icon button redirecting to `/settings` (featuring **Auto-Spin**, **Close-Up Macro View**, **Backdrop Atmosphere**, all **9 Botanical Color Themes**, and the searchable **120 Languages** explorer/pinner) paired with a compact top-right transparent card displaying the active language, phrase count, and `"I love you"` phrase.
- **Species Dock:** `Rose` (silky `36×32` hybrid-tea petals), `Lotus`, `Sunflower` (`22×28` smooth ray florets + 140-bud Fibonacci center), `Lily`, `Sakura`, `Bouquet`.
- **Toggles & Scrubbers:** `Bloom` (`18%–100%`), searchable `120 Languages` drawer, `Send Gift` link builder, and cinema-framed `9:16` `Reel Video` studio (`60s` / `1m` `.webm` with bokeh motes, 7-chapter progress bar, two-column dedication card, and synthesized `Fmaj7 → G6 → Em7 → Am9` soundtrack).

</td>
</tr>
</table>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  ARCHITECTURE & HARDENED WASM  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="reel-studio"></a>

### `〇二 · Hardened WebAssembly & Modular Architecture`

<div align="center">
  <img src="./assets/architecture-flow.svg" alt="Next.js, Hardened WebAssembly, Three.js, and CI/CD Pipeline" width="100%"/>
</div>

<br/>

<table>
<tr>
<td width="50%" valign="top">

<sub>`BINARY GEOMETRY KERNEL (wasm/petal-kernel.ts)`</sub>

- **Compiled Binary Output:** `npm run build:wasm` compiles AssemblyScript to `public/wasm/flower_kernel.wasm` (`--optimizeLevel 3 --shrinkLevel 2 --noAssert --runtime stub`).
- **13 Encapsulated Surface Kernels:** `Rose`, `Lotus`, `Sunflower`, `Lily`, `Sakura`, sepals, `6` species-specific leaves/lotus pads, and folded bouquet paper sheets execute behind an opaque numeric dispatcher (`run(kind)`).
- **No Browser Source Maps:** `next.config.ts` sets `productionBrowserSourceMaps: false`, verified automatically in CI.

</td>
<td width="50%" valign="top">

<sub>`GITHUB ACTIONS CI/CD & DOCKER (.github/workflows/ci.yml)`</sub>

- **Balanced Quality Gates:** Compiles WASM, runs `tsc --noEmit`, runs `eslint`, executes real `.wasm` + `giftCodec` tests (`npm test`), builds `next build`, and asserts zero `.map` files in `.next/static`.
- **Multi-Stage Docker Image (`Dockerfile`):** Node `22-alpine` builder compiles WASM + Next.js standalone output into a hardened non-root `nextjs` runtime image with healthcheck.
- **Optional Vercel CD:** Deploys automatically from `main` when `VERCEL_TOKEN`, `VERCEL_ORG_ID`, and `VERCEL_PROJECT_ID` secrets are configured.

</td>
</tr>
</table>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  LOCAL RUN, DOCKER & DEPLOYMENT  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

<a id="deploy-preview"></a>

### `〇三 · Local Run, Docker & Vercel Deployment`

<table>
<tr>
<td width="50%" valign="top">

<sub>`LOCAL DEVELOPMENT & VERIFICATION`</sub>

```bash
npm install
npm run dev          # compiles WASM + starts Next.js
npm run typecheck    # TypeScript strict check
npm run lint         # ESLint check
npm test             # WASM kernel + Gift Codec tests
npm run build        # compiles WASM + production Next build
```

</td>
<td width="50%" valign="top">

<sub>`DOCKER & TERMINAL VERCEL DEPLOY`</sub>

```bash
# Container build & run
docker build -t love-app .
docker run -p 3000:3000 love-app

# Terminal Vercel deploy (once logged in)
npx vercel --prod
```

- Preserved standalone HTML reference: [`22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html`](./22,000%20Times%20_I%20Love%20You_%20%E2%80%94%20120%20Languages%203D%20Flower%20Garden%20%26%20Bouquet%20%284%29.html)

</td>
</tr>
</table>

<br/>

<!-- ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀  PROJECT STRUCTURE  ▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀▀ -->

<img src="./assets/divider-ma.svg" width="100%" alt=""/>

### `〇四 · Workspace Layout`

```text
D:\love_app\
├── .github/workflows/ci.yml
├── Dockerfile
├── next.config.ts
├── package.json
├── wasm/
│   ├── tsconfig.json
│   └── petal-kernel.ts                  # Hardened AssemblyScript -> flower_kernel.wasm
├── src/
│   ├── app/                             # page.tsx (?g= metadata), layout.tsx, globals.css
│   ├── components/                      # LoveGardenApp, GiftModal, LanguageDrawer, ReelStudioModal
│   ├── data/                            # 120 languages, 5 palettes, 6 species metadata
│   ├── engine/                          # wasmBridge, textures, geometries, stems, viewport, reelEngine
│   ├── lib/                             # giftCodec (Base64URL & sanitization)
│   ├── types/                           # TypeScript interfaces & unions
│   └── utils/                           # mulberry32 PRNG & easing
├── tests/                               # giftCodec & compiled WASM verification suites
├── assets/                              # Washi Light SVG documentation graphics
├── README.md
└── 22,000 Times _I Love You_ — 120 Languages 3D Flower Garden & Bouquet (4).html
```

<br/>

<div align="center">
  <img src="./assets/divider-ma.svg" width="100%" alt=""/>
  <br/>
  <sub>Next.js · Three.js · Hardened AssemblyScript WebAssembly · 120 Languages</sub>
</div>
