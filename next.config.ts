import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

function computeWasmVersion(): string {
  try {
    const wasmPath = path.join(process.cwd(), "public/wasm/flower_kernel.wasm");
    if (fs.existsSync(wasmPath)) {
      const bytes = fs.readFileSync(wasmPath);
      return crypto.createHash("sha256").update(bytes).digest("hex").slice(0, 12);
    }
  } catch {
    // Fallback below when checked before WASM compilation
  }
  return "1";
}

const nextConfig: NextConfig = {
  output: "standalone",
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  env: {
    NEXT_PUBLIC_WASM_HASH: computeWasmVersion()
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" }
        ]
      },
      {
        source: "/wasm/:path*",
        headers: [
          { key: "Content-Type", value: "application/wasm" },
          { key: "Cache-Control", value: "public, max-age=0, must-revalidate" }
        ]
      },
      {
        source: "/downloads/:path*.apk",
        headers: [
          { key: "Content-Type", value: "application/vnd.android.package-archive" },
          { key: "Content-Disposition", value: 'attachment; filename="amorelle.apk"' },
          { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }
        ]
      },
      {
        source: "/models/:path*.gltf",
        headers: [
          { key: "Content-Type", value: "model/gltf+json" },
          { key: "Cache-Control", value: "public, max-age=3600, must-revalidate" }
        ]
      },
      {
        source: "/models/:path*.bin",
        headers: [
          { key: "Content-Type", value: "application/octet-stream" },
          { key: "Cache-Control", value: "public, max-age=31536000, immutable" }
        ]
      }
    ];
  }
};

export default nextConfig;
