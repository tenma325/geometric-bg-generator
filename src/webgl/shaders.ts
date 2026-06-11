// GLSL sources for the flow-field shader engine.
// One fullscreen pass: domain-warped fbm field -> tone curve -> palette -> render style.

export const VERT_SRC = `#version 300 es
void main() {
  // Fullscreen triangle from gl_VertexID, no buffers needed
  vec2 pos = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  gl_Position = vec4(pos * 2.0 - 1.0, 0.0, 1.0);
}`;

export const FRAG_SRC = `#version 300 es
precision highp float;

out vec4 fragColor;

uniform vec2  uRes;        // canvas size in device px
uniform float uTime;       // accumulated phase (already speed-scaled)
uniform float uSeed;       // variation offset
uniform float uZoom;       // noise scale (complexity)
uniform float uWarp;       // domain warp strength
uniform float uContrast;   // tone curve strength (intensity)
uniform float uCell;       // cell size in device px (density)
uniform int   uStyle;      // 0 silk, 1 halftone, 2 pixel dither, 3 mosaic
uniform vec3  uColors[6];
uniform int   uColorCount;
uniform vec3  uBg;

// ── Simplex noise (Ashima / webgl-noise, MIT) ────────────────────────────────
vec3 permute(vec3 x) { return mod(((x * 34.0) + 1.0) * x, 289.0); }

float snoise(vec2 v) {
  const vec4 C = vec4(0.211324865405187, 0.366025403784439,
                     -0.577350269189626, 0.024390243902439);
  vec2 i = floor(v + dot(v, C.yy));
  vec2 x0 = v - i + dot(i, C.xx);
  vec2 i1 = (x0.x > x0.y) ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec4 x12 = x0.xyxy + C.xxzz;
  x12.xy -= i1;
  i = mod(i, 289.0);
  vec3 p = permute(permute(i.y + vec3(0.0, i1.y, 1.0)) + i.x + vec3(0.0, i1.x, 1.0));
  vec3 m = max(0.5 - vec3(dot(x0, x0), dot(x12.xy, x12.xy), dot(x12.zw, x12.zw)), 0.0);
  m = m * m;
  m = m * m;
  vec3 x = 2.0 * fract(p * C.www) - 1.0;
  vec3 h = abs(x) - 0.5;
  vec3 ox = floor(x + 0.5);
  vec3 a0 = x - ox;
  m *= 1.79284291400159 - 0.85373472095314 * (a0 * a0 + h * h);
  vec3 g;
  g.x = a0.x * x0.x + h.x * x0.y;
  g.yz = a0.yz * x12.xz + h.yz * x12.yw;
  return 130.0 * dot(m, g);
}

// ── fbm + domain warp (the fluid field) ──────────────────────────────────────
float fbm(vec2 p, int oct) {
  float v = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 5; i++) {
    if (i >= oct) break;
    v += a * snoise(p);
    p = rot * p * 2.02;
    a *= 0.5;
  }
  return v * 0.5 + 0.5;
}

// Returns (smooth value for color, sharpened value for shape/coverage)
vec2 field(vec2 p) {
  float t = uTime;
  p += uSeed;
  // Low-octave warp fields keep the marbling large and liquid
  vec2 q = vec2(
    fbm(p + vec2(0.0, 0.0) + 0.30 * t, 3),
    fbm(p + vec2(5.2, 1.3) - 0.22 * t, 3)
  );
  vec2 r = vec2(
    fbm(p + uWarp * q + vec2(1.7, 9.2) + 0.18 * t, 3),
    fbm(p + uWarp * q + vec2(8.3, 2.8) - 0.14 * t, 3)
  );
  float f = fbm(p + uWarp * r, 4);
  // Tone: contrast around midpoint
  float fc = 0.5 + (f - 0.5) * uContrast;
  // Smooth value keeps the full gradient for color; sharp value carves
  // flat dark gaps and bright cores for shape
  return vec2(clamp(fc, 0.0, 1.0), smoothstep(0.18, 0.85, fc));
}

// ── palette ──────────────────────────────────────────────────────────────────
vec3 palette(float t) {
  t = clamp(t, 0.0, 1.0);
  float f = t * float(uColorCount - 1);
  int i = min(int(f), uColorCount - 2);
  return mix(uColors[i], uColors[i + 1], f - float(i));
}

vec3 paletteQuant(float t) {
  int i = clamp(int(t * float(uColorCount)), 0, uColorCount - 1);
  return uColors[i];
}

// ── ordered dithering (procedural Bayer) ─────────────────────────────────────
float bayer2(vec2 a) {
  a = floor(a);
  return fract(a.x * 0.5 + a.y * a.y * 0.75);
}
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a); }

// px (device) -> field-space coords
vec2 toWorld(vec2 px) {
  return (px - 0.5 * uRes) / min(uRes.x, uRes.y) * uZoom;
}

void main() {
  vec2 px = gl_FragCoord.xy;
  vec3 col;

  if (uStyle == 0) {
    // ── Silk: smooth marble, no quantization ──
    vec2 f = field(toWorld(px));
    col = mix(uBg, palette(f.x), smoothstep(0.04, 0.45, f.y));
    // subtle grain so gradients don't band
    float g = fract(sin(dot(px, vec2(12.9898, 78.233))) * 43758.5453);
    col += (g - 0.5) * 0.012;

  } else if (uStyle == 1) {
    // ── Halftone: dot radius follows field value, color follows gradient ──
    vec2 cellC = (floor(px / uCell) + 0.5) * uCell;
    vec2 f = field(toWorld(cellC));
    float radius = 0.62 * uCell * f.y;
    float d = length(px - cellC);
    float m = 1.0 - smoothstep(radius - 0.75, radius + 0.75, d);
    col = mix(uBg, palette(f.x), m);

  } else if (uStyle == 2) {
    // ── Pixel dither: Bayer-thresholded palette quantization ──
    vec2 cell = floor(px / uCell);
    vec2 cellC = (cell + 0.5) * uCell;
    vec2 f = field(toWorld(cellC));
    // S-curve widens flat color bands so dither lives only at band edges
    float fq = smoothstep(0.22, 0.78, f.x);
    float dith = (bayer8(cell) - 0.5) * (0.8 / float(uColorCount));
    col = f.y < 0.12 ? uBg : paletteQuant(fq + dith);

  } else {
    // ── Mosaic: quantized tiles + grid lines + center pin ──
    vec2 cell = floor(px / uCell);
    vec2 cellC = (cell + 0.5) * uCell;
    vec2 local = px - cell * uCell;
    // Lower frequency: big tiles want broad coherent regions
    vec2 f = field(toWorld(cellC) * 0.6);
    float fq = smoothstep(0.2, 0.8, f.x);
    float dith = (bayer4(cell) - 0.5) * (0.3 / float(uColorCount));
    vec3 tile = paletteQuant(fq + dith);
    // thin grid line on two edges of each tile
    float line = step(local.x, 1.0) + step(local.y, 1.0);
    tile = mix(tile, uBg, clamp(line, 0.0, 1.0) * 0.6);
    // small dot in the tile center
    float pin = 1.0 - smoothstep(uCell * 0.045, uCell * 0.045 + 1.0, length(px - cellC));
    tile = mix(tile, tile * 0.55 + 0.08, pin);
    col = tile;
  }

  fragColor = vec4(col, 1.0);
}`;
