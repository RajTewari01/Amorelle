/**
 * Structured creator portfolio and verified outbound links for /settings/owner-description.
 * Zero external network queries — everything is statically typed and O(1) indexed.
 */

export interface OwnerLinkItem {
  readonly id: string;
  readonly jpTag: string;
  readonly label: string;
  readonly sublabel: string;
  readonly href: string;
  readonly kind: "portfolio" | "github" | "linkedin" | "linktree" | "email" | "apk" | "research" | "social";
  readonly download?: string;
}

export interface PortfolioProjectLink {
  readonly label: string;
  readonly href: string;
  readonly download?: string;
}

export interface PortfolioProjectItem {
  readonly id: string;
  readonly kanjiNumeral: string;
  readonly indexLabel: string;
  readonly title: string;
  readonly role: string;
  readonly period: string;
  readonly summary: string;
  readonly highlightMetric: string;
  readonly stack: readonly string[];
  readonly links: readonly PortfolioProjectLink[];
}

export interface SkillGroup {
  readonly category: string;
  readonly items: readonly string[];
}

export interface CredentialItem {
  readonly title: string;
  readonly detail: string;
  readonly period: string;
  readonly href?: string;
}

export const AMORELLE_APK_DOWNLOAD_PATH = "/downloads/amorelle.apk" as const;
export const AMORELLE_APK_FILENAME = "amorelle.apk" as const;
export const AMORELLE_APK_GITHUB_RAW_URL =
  "https://github.com/RajTewari01/Amorelle/raw/main/public/downloads/amorelle.apk" as const;

export const OWNER_PROFILE = {
  name: "Biswadeep Tewari",
  alias: "Alypion",
  handle: "@RajTewari01",
  tagline: "Systems Engineer · AI/ML Architect · 3D Web & Mobile Builder",
  location: "Durgapur, West Bengal, India · Open to Relocation",
  education: "NSHM Knowledge Campus, Durgapur — B.Tech in Computer Science & Engineering (MAKAUT)",
  graduation: "Expected July 2027",
  coursework: "Data Structures & Algorithms, Machine Learning, Distributed Systems, Computer Vision",
  email: "biswadeeptewari.23@nshm.edu.in"
} as const;

export const OWNER_PRIMARY_LINKS: readonly OwnerLinkItem[] = [
  {
    id: "portfolio",
    jpTag: "作品集",
    label: "Personal Portfolio",
    sublabel: "biswadeep.vercel.app",
    href: "https://biswadeep.vercel.app",
    kind: "portfolio"
  },
  {
    id: "linktree",
    jpTag: "導線",
    label: "All Links Directory",
    sublabel: "link-tree-by-raj.vercel.app",
    href: "https://link-tree-by-raj.vercel.app",
    kind: "linktree"
  },
  {
    id: "github",
    jpTag: "設計",
    label: "GitHub",
    sublabel: "github.com/RajTewari01",
    href: "https://github.com/RajTewari01",
    kind: "github"
  },
  {
    id: "linkedin",
    jpTag: "職歴",
    label: "LinkedIn",
    sublabel: "in/biswadeep-tewari-9a93212a3",
    href: "https://www.linkedin.com/in/biswadeep-tewari-9a93212a3",
    kind: "linkedin"
  },
  {
    id: "email",
    jpTag: "連絡",
    label: "Direct Email",
    sublabel: "biswadeeptewari.23@nshm.edu.in",
    href: "mailto:biswadeeptewari.23@nshm.edu.in",
    kind: "email"
  },
  {
    id: "zenodo",
    jpTag: "論文",
    label: "Research Preprint",
    sublabel: "DOI 10.5281/zenodo.19187986",
    href: "https://doi.org/10.5281/zenodo.19187986",
    kind: "research"
  },
  {
    id: "instagram",
    jpTag: "写真",
    label: "Instagram",
    sublabel: "@biswadeep._dieu",
    href: "https://www.instagram.com/biswadeep._dieu?dmpr=cnNyMW9lajY4NHF4",
    kind: "social"
  }
];

export const OWNER_PROJECTS: readonly PortfolioProjectItem[] = [
  {
    id: "amorelle",
    kanjiNumeral: "一",
    indexLabel: "01 · FLAGSHIP",
    title: "Amorelle",
    role: "3D WebGL Studio & Cross-Platform Companion App",
    period: "2025 – Present",
    highlightMetric: "13 WASM kernels · O(n log n) indexed · 120 langs",
    summary:
      "Procedural 3D WebGL flower atelier backed by a stripped AssemblyScript WebAssembly geometry kernel, O(log n) search & Liquid Glass pill tracking, /?g= encrypted gift links, a 9:16 audio reel exporter, and a companion Flutter Android app.",
    stack: ["Next.js 16", "TypeScript", "Three.js", "WASM", "Flutter", "Docker"],
    links: [
      { label: "Live Studio", href: "https://amorelle-app.vercel.app" },
      { label: "GitHub", href: "https://github.com/RajTewari01/Amorelle" }
    ]
  },
  {
    id: "neural-citadel",
    kanjiNumeral: "二",
    indexLabel: "02 · AI SYSTEMS",
    title: "Neural Citadel",
    role: "Multi-Model AI Serving Platform",
    period: "2025 – Present",
    highlightMetric: "40+ models on 4 GB VRAM · 341 Zenodo views / 306 downloads",
    summary:
      "Orchestrated 12 isolated inference engines (diffusion, LLMs, segmentation, speech) on a single GTX 1650 GPU via a centralized ResourceManager mutex, dual IPC workers, 13-router FastAPI gateway, and a 6-stage OpenAIRE-indexed vision pipeline.",
    stack: ["Python", "FastAPI", "PyQt6", "Flutter", "llama.cpp", "SAM2", "GroundingDINO"],
    links: [
      { label: "GitHub", href: "https://github.com/RajTewari01/neural_citadel" },
      { label: "Zenodo DOI", href: "https://doi.org/10.5281/zenodo.19187986" }
    ]
  },
  {
    id: "spatial-tracer",
    kanjiNumeral: "三",
    indexLabel: "03 · SPATIAL CV",
    title: "Spatial Tracer",
    role: "Touchless Gesture Control Engine",
    period: "2025 – Present",
    highlightMetric: "21 3D hand joints · 478 facial landmarks · 3 platforms",
    summary:
      "Enabled zero-training touchless OS control at native camera frame rate using deterministic kinematics across a Python/PyQt5 desktop app, Android AccessibilityService input injection, and a 4,000-particle Three.js/WASM web engine.",
    stack: ["Python", "MediaPipe", "Kotlin", "Flutter", "Three.js", "WebAssembly"],
    links: [
      { label: "GitHub", href: "https://github.com/RajTewari01/Spatial_tracer" },
      { label: "Live Demo", href: "https://spatial-tracer-mgxz.vercel.app" }
    ]
  },
  {
    id: "social-management-agent",
    kanjiNumeral: "四",
    indexLabel: "04 · AGENTS & QUEUES",
    title: "Social Management Agent",
    role: "Multi-Agent Automation Platform",
    period: "2025 – Present",
    highlightMetric: "300k-row VotingClassifier · OpenTelemetry + Grafana",
    summary:
      "Removed recurring SaaS fees across Instagram, X, LinkedIn, and Facebook with a bring-your-own-key multi-agent scheduler backed by Celery, Redis, OpenTelemetry tracing, live Grafana GPU/latency panels, and an ensemble spam classifier.",
    stack: ["LangChain", "FastAPI", "Celery", "Redis", "OpenTelemetry", "Grafana", "Kotlin"],
    links: [
      { label: "GitHub", href: "https://github.com/RajTewari01/SMA-Agent" },
      { label: "All Repos", href: "https://github.com/RajTewari01?tab=repositories" }
    ]
  }
];

export const OWNER_MORE_REPOS: readonly PortfolioProjectLink[] = [
  { label: "Image Gen Lite", href: "https://github.com/RajTewari01/image-generation" },
  { label: "Galaxy QR Generator", href: "https://github.com/RajTewari01/galaxy-qr-generator" },
  { label: "Portfolio Repo", href: "https://github.com/RajTewari01/portfolio" },
  { label: "Linktree Repo", href: "https://github.com/RajTewari01/link_tree" }
];

export const OWNER_SKILL_GROUPS: readonly SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "TypeScript", "JavaScript", "Dart", "Kotlin", "SQL", "C++", "AssemblyScript"]
  },
  {
    category: "Web, 3D & Mobile",
    items: ["Next.js 16", "React", "Three.js", "WebAssembly", "Flutter", "PyQt6", "AccessibilityService"]
  },
  {
    category: "ML / AI & Vision",
    items: ["PyTorch", "TensorFlow", "llama.cpp", "Stable Diffusion", "LangChain", "MediaPipe", "SAM2", "GroundingDINO", "SegFormer", "Whisper"]
  },
  {
    category: "Systems & Cloud",
    items: ["FastAPI", "CUDA / VRAM Scheduling", "Redis & Celery", "Docker", "Kubernetes", "GitHub Actions", "OpenTelemetry", "Grafana", "GCP · Azure · AWS"]
  }
];

export const OWNER_CREDENTIALS: readonly CredentialItem[] = [
  {
    title: "AICTE | AI Data Science & Predictive Analytics Internship",
    detail: "IBM SkillsBuild & BharatCares (Virtual) — end-to-end predictive modeling workflows",
    period: "Dec 2026"
  },
  {
    title: "Data Analytics Job Simulation",
    detail: "Deloitte Australia via Forage — forensic technology & business data analysis",
    period: "Jun 2026"
  },
  {
    title: "Google Student Ambassador (Team Gemini)",
    detail: "NSHM Knowledge Campus, Durgapur · alongside GSSoC Ambassador, Contributor & Chapter Lead",
    period: "2026"
  },
  {
    title: "Competitions & OpenAI / Anthropic / GCP Certifications",
    detail:
      "IMLC Pre-Final Round Qualifier · Microsoft Agents League · PromptWars · CampusCrew Top Performer · OpenAI & Claude API / MCP · 30+ GCP Badges · IBM Gen AI Credly · KNIME · Kaggle · NVIDIA",
    period: "2025 – 2026",
    href: "https://www.credly.com/badges/7d6403f4-515c-431c-a270-5c8ae8b256dd"
  }
];

export const MCLAREN_MODEL_ATTRIBUTION = {
  modelTitle: "McLaren P1 GTR 2015",
  authorName: "LC Design",
  authorUrl: "https://sketchfab.com/h.e.l.l.o_",
  modelUrl: "https://sketchfab.com/3d-models/mclaren-p1-gtr-2015-187bdc110d16417e8a02e71af4ebd8d8",
  licenseLabel: "CC-BY-4.0",
  licenseUrl: "http://creativecommons.org/licenses/by/4.0/",
  gltfPath: "/models/mclaren-p1-gtr/scene.gltf?v=red-2"
} as const;
