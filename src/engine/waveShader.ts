import * as THREE from "three";

export interface BotanicalWaveUniforms {
  readonly uAscentY: THREE.IUniform<number>;
  readonly uWaveRevealMix: THREE.IUniform<number>;
  readonly uWavePulse: THREE.IUniform<number>;
  readonly uFlowTime: THREE.IUniform<number>;
  readonly uWaveGlowColor: THREE.IUniform<THREE.Color>;
  readonly uShowWords: THREE.IUniform<number>;
  readonly uHideColor: THREE.IUniform<number>;
}

export function createWaveUniforms(): BotanicalWaveUniforms {
  return {
    uAscentY: { value: -4.6 },
    uWaveRevealMix: { value: 1.0 },
    uWavePulse: { value: 1.0 },
    uFlowTime: { value: 0.0 },
    uWaveGlowColor: { value: new THREE.Color(0xf472b6) },
    uShowWords: { value: 1.0 },
    uHideColor: { value: 0.0 }
  };
}

/**
 * Attaches a GPU shader extension onto MeshStandardMaterial that starts the
 * entire flower as sleek obsidian black and sweeps color, bioluminescent glow,
 * and engraved 120-language phrases smoothly upward from stem -> leaves -> petals.
 */
export function attachBotanicalWaveShader(
  material: THREE.MeshStandardMaterial,
  uniforms: BotanicalWaveUniforms
): void {
  if (material.userData.botanicalWaveAttached) return;
  material.userData.botanicalWaveAttached = true;

  material.customProgramCacheKey = () => "botanical-word-ascent-v5";
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uAscentY = uniforms.uAscentY;
    shader.uniforms.uWaveRevealMix = uniforms.uWaveRevealMix;
    shader.uniforms.uWavePulse = uniforms.uWavePulse;
    shader.uniforms.uFlowTime = uniforms.uFlowTime;
    shader.uniforms.uWaveGlowColor = uniforms.uWaveGlowColor;
    shader.uniforms.uShowWords = uniforms.uShowWords;
    shader.uniforms.uHideColor = uniforms.uHideColor;

    shader.vertexShader = shader.vertexShader
      .replace(
        "#include <common>",
        `#include <common>
varying vec3 vBotanicalPos;`
      )
      .replace(
        "#include <project_vertex>",
        `#include <project_vertex>
vec4 botWorldPos = modelMatrix * vec4(transformed, 1.0);
vBotanicalPos = botWorldPos.xyz;`
      );

    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
uniform float uAscentY;
uniform float uWaveRevealMix;
uniform float uWavePulse;
uniform float uFlowTime;
uniform vec3 uWaveGlowColor;
uniform float uShowWords;
uniform float uHideColor;
varying vec3 vBotanicalPos;`
      )
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
float waveJitter = 0.16 * sin(vBotanicalPos.x * 3.4 + uFlowTime * 4.2) + 0.13 * cos(vBotanicalPos.z * 3.1 - uFlowTime * 3.6);
float yEdge = uAscentY + waveJitter;
float revealed = smoothstep(yEdge + 0.34, yEdge - 0.52, vBotanicalPos.y);
float awakeMix = mix(1.0, revealed, uWaveRevealMix);

float waveCorona = exp(-pow((vBotanicalPos.y - yEdge) * 1.18, 2.0)) * uWavePulse;
float waveCrest = exp(-pow((vBotanicalPos.y - yEdge) * 3.6, 2.0)) * uWavePulse;
float waveShimm = 0.78 + 0.22 * sin(vBotanicalPos.x * 5.2 + vBotanicalPos.z * 5.2 + vBotanicalPos.y * 8.0 - uFlowTime * 11.0);

vec3 blackBase = vec3(0.012, 0.010, 0.016);
vec3 fullAlbedo = diffuseColor.rgb;
vec3 monochromeBlack = vec3(0.016, 0.016, 0.022);
vec3 targetAlbedo = mix(fullAlbedo, monochromeBlack, uHideColor);
diffuseColor.rgb = mix(blackBase, targetAlbedo * (1.0 + 0.26 * waveCorona), awakeMix);

// Keep black silhouette and Hide Color mode free of static passive glow
totalEmissiveRadiance *= awakeMix * (1.0 - uHideColor);

vec3 colorBandTint = mix(uWaveGlowColor, max(fullAlbedo, vec3(0.16)) * 1.45 + uWaveGlowColor * 0.42, 0.48);
vec3 silverBandTint = vec3(0.78, 0.84, 0.96);
vec3 bandTint = mix(colorBandTint, silverBandTint, uHideColor);
#ifdef USE_BUMPMAP
  float wordInk = smoothstep(0.42, 0.72, texture2D(bumpMap, vBumpMapUv).r) * uShowWords;
  float glowEnergy = (waveCorona * 0.28 + waveCrest * 0.48) * waveShimm + (waveCorona * 1.85 + waveCrest * 2.85) * waveShimm * wordInk;
  totalEmissiveRadiance += bandTint * glowEnergy;
#else
  totalEmissiveRadiance += bandTint * ((waveCorona * 0.28 + waveCrest * 0.46) * waveShimm);
#endif`
      );
  };
  material.needsUpdate = true;
}
