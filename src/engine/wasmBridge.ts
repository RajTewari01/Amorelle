export const enum KernelKind {
  RosePetal = 0,
  LotusPetal = 1,
  SunflowerPetal = 2,
  LilyPetal = 3,
  SakuraPetal = 4,
  Sepal = 5,
  Leaf = 6,
  RoseLeaflet = 7,
  LotusPad = 8,
  SunflowerLeaf = 9,
  LilyLeaf = 10,
  SakuraLeaf = 11,
  PaperSheet = 12,
  BouquetCone = 13
}

export interface FlowerWasmExports {
  readonly memory: WebAssembly.Memory;
  readonly kp: () => number;
  readonly vp: () => number;
  readonly run: (kind: number) => number;
}

const VERTEX_STRIDE = 8;

const WASM_IMPORTS: WebAssembly.Imports = {
  env: {
    abort: () => {
      throw new Error("Flower WebAssembly kernel aborted.");
    }
  }
};

let activeKernel: FlowerWasmExports | null = null;
let initPromise: Promise<FlowerWasmExports> | null = null;

function isValidExports(
  raw: WebAssembly.Exports
): raw is WebAssembly.Exports & FlowerWasmExports {
  return (
    raw.memory instanceof WebAssembly.Memory &&
    typeof raw.kp === "function" &&
    typeof raw.vp === "function" &&
    typeof raw.run === "function"
  );
}

export async function initFlowerWasm(wasmBinary?: BufferSource): Promise<FlowerWasmExports> {
  if (activeKernel) return activeKernel;
  if (wasmBinary) {
    const result = await WebAssembly.instantiate(wasmBinary, WASM_IMPORTS);
    if (!isValidExports(result.instance.exports)) {
      throw new Error("Invalid WebAssembly flower kernel exports.");
    }
    activeKernel = result.instance.exports;
    return activeKernel;
  }

  if (initPromise) return initPromise;

  initPromise = (async () => {
    const wasmVer = process.env.NEXT_PUBLIC_WASM_HASH || "1";
    const url = `/wasm/flower_kernel.wasm?v=${encodeURIComponent(wasmVer)}`;
    const response = await fetch(url, { cache: "no-cache" });
    if (!response.ok) {
      throw new Error(`Failed to fetch WebAssembly kernel (${response.status}).`);
    }

    let instance: WebAssembly.Instance;
    if (typeof WebAssembly.instantiateStreaming === "function") {
      try {
        const streamed = await WebAssembly.instantiateStreaming(response.clone(), WASM_IMPORTS);
        instance = streamed.instance;
      } catch {
        const buffer = await response.arrayBuffer();
        const instantiated = await WebAssembly.instantiate(buffer, WASM_IMPORTS);
        instance = instantiated.instance;
      }
    } else {
      const buffer = await response.arrayBuffer();
      const instantiated = await WebAssembly.instantiate(buffer, WASM_IMPORTS);
      instance = instantiated.instance;
    }

    if (!isValidExports(instance.exports)) {
      throw new Error("Invalid WebAssembly flower kernel exports.");
    }
    activeKernel = instance.exports;
    return activeKernel;
  })();

  return initPromise;
}

export function getWasmKernel(): FlowerWasmExports {
  if (!activeKernel) {
    throw new Error("Flower WebAssembly kernel is not initialized yet.");
  }
  return activeKernel;
}

export function runKernelToRawBuffers(
  kind: KernelKind,
  segU: number,
  segV: number,
  params: readonly number[],
  kernel: FlowerWasmExports = getWasmKernel()
): {
  positions: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  indices: number[];
} {
  const paramView = new Float64Array(kernel.memory.buffer, kernel.kp(), 16);
  paramView.fill(0);
  for (let i = 0; i < Math.min(16, params.length); i++) {
    paramView[i] = params[i];
  }

  const vertexCount = kernel.run(kind);
  const expected = (segU + 1) * (segV + 1);
  if (vertexCount !== expected || vertexCount <= 0) {
    throw new Error(
      `Unexpected WASM vertex count ${vertexCount} for kernel ${kind} (expected ${expected}).`
    );
  }

  const packed = new Float32Array(kernel.memory.buffer, kernel.vp(), vertexCount * VERTEX_STRIDE);
  const positions = new Float32Array(vertexCount * 3);
  const uvs = new Float32Array(vertexCount * 2);
  const colors = new Float32Array(vertexCount * 3);

  for (let i = 0; i < vertexCount; i++) {
    const src = i * VERTEX_STRIDE;
    const pIdx = i * 3;
    const uvIdx = i * 2;
    positions[pIdx] = packed[src];
    positions[pIdx + 1] = packed[src + 1];
    positions[pIdx + 2] = packed[src + 2];
    uvs[uvIdx] = packed[src + 3];
    uvs[uvIdx + 1] = packed[src + 4];
    colors[pIdx] = packed[src + 5];
    colors[pIdx + 1] = packed[src + 6];
    colors[pIdx + 2] = packed[src + 7];
  }

  const indices: number[] = [];
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * (segU + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (segU + 1) + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  return { positions, uvs, colors, indices };
}
