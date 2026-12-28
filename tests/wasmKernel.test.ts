import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  initFlowerWasm,
  KernelKind,
  runKernelToRawBuffers
} from "../src/engine/wasmBridge";

describe("hardened WebAssembly botanical geometry kernel", () => {
  it("loads compiled public/wasm/flower_kernel.wasm and generates valid finite meshes", async () => {
    const wasmPath = path.resolve(process.cwd(), "public/wasm/flower_kernel.wasm");
    const wasmBytes = fs.readFileSync(wasmPath);
    const kernel = await initFlowerWasm(wasmBytes);

    const cases: Array<{ kind: KernelKind; segU: number; segV: number; params: number[] }> = [
      { kind: KernelKind.RosePetal, segU: 36, segV: 32, params: [1.2, 1.4, 0.25, 0.18, -0.1, 0.12, 0.1, 0.02, 1.8, 0.015, 0.5, 0.6] },
      { kind: KernelKind.LotusPetal, segU: 24, segV: 26, params: [0.96, 1.9, 0.26, 0.2, 0.6] },
      { kind: KernelKind.SunflowerPetal, segU: 22, segV: 28, params: [0.4, 1.58, 0.22, 0.05, 1.2] },
      { kind: KernelKind.LilyPetal, segU: 22, segV: 26, params: [1.3, 2.6, 0.85, 0.085, 1.7] },
      { kind: KernelKind.SakuraPetal, segU: 24, segV: 22, params: [1.78, 2.04, 0.22, 1.4] },
      { kind: KernelKind.Sepal, segU: 12, segV: 18, params: [0.46, 1.12, 0.18, 0.52] },
      { kind: KernelKind.Leaf, segU: 14, segV: 18, params: [0.68, 1.38] },
      { kind: KernelKind.RoseLeaflet, segU: 12, segV: 16, params: [0.46, 0.78] },
      { kind: KernelKind.LotusPad, segU: 36, segV: 14, params: [0.92] },
      { kind: KernelKind.SunflowerLeaf, segU: 16, segV: 18, params: [1.32, 1.62] },
      { kind: KernelKind.LilyLeaf, segU: 10, segV: 18, params: [0.3, 1.72] },
      { kind: KernelKind.SakuraLeaf, segU: 12, segV: 16, params: [0.54, 1.24] },
      { kind: KernelKind.PaperSheet, segU: 14, segV: 16, params: [2.4, 0.54, 2.55, 1.42, 0.16, 1] },
      { kind: KernelKind.BouquetCone, segU: 72, segV: 24, params: [0.42, 1.9, 1.98, 1.05, 0.095, 9, 1] }
    ];

    for (const c of cases) {
      const out = runKernelToRawBuffers(c.kind, c.segU, c.segV, c.params, kernel);
      const expectedVerts = (c.segU + 1) * (c.segV + 1);
      assert.equal(out.positions.length, expectedVerts * 3);
      assert.equal(out.uvs.length, expectedVerts * 2);
      assert.equal(out.colors.length, expectedVerts * 3);
      assert.equal(out.indices.length, c.segU * c.segV * 6);

      for (let i = 0; i < out.positions.length; i++) {
        assert.ok(Number.isFinite(out.positions[i]), `Non-finite position in kernel ${c.kind}`);
      }
      for (let i = 0; i < out.colors.length; i++) {
        assert.ok(Number.isFinite(out.colors[i]), `Non-finite color in kernel ${c.kind}`);
      }
    }
  });
});
