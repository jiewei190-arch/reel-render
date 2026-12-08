// riso.js: the "Riso Field Print" post stack as one full-screen pass. It runs after tone mapping and OutputPass, in sRGB.
// Steps:
// 1. Tilt-shift: a variable disc blur that grows away from a horizontal focus band (it sells "tiny").
// 2. Ink separation: each pixel's colour is split into 4 spot-ink densities over paper, in absorbance space:
//    - navy carries the grey/dark component;
//    - pink, teal and yellow solve the rest, acting like a CMY basis.
// 3. Each ink is posterized to a few tone steps, then screened with its own rotated halftone dot.
//    Each ink layer is sampled with its own small misregistration offset, which jitters a little per frame.
// 4. Navy ink lines come from a Sobel edge detect on the tilt-shifted image.
// 5. The inks are multiplied onto paper (#F3EEE3), with paper grain and fibre noise.
export const INKS = { paper: '#F3EEE3', pink: '#FF48B0', teal: '#00A3B4', yellow: '#FFD23F', navy: '#1F2A44' };
export const TiltShader = {
  uniforms: { tDiffuse: { value: null }, res: { value: [1080, 1920] }, focusY: { value: 0.5 }, focusW: { value: 0.16 }, tilt: { value: 1.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform vec2 res; uniform float focusY, focusW, tilt; varying vec2 vUv;
void main(){ float d = max(0.0, abs(vUv.y - focusY) - focusW); float r = tilt * smoothstep(0.0, 0.35, d) * 10.0 * res.x / 1080.0; vec3 acc = texture2D(tDiffuse, vUv).rgb; float w = 1.0;
  if (r > 0.3) { for (int i = 1; i < 20; i++) { float fi = float(i); float a = fi * 2.39996; float rr = r * sqrt(fi / 20.0); acc += texture2D(tDiffuse, vUv + vec2(cos(a), sin(a)) * rr / res).rgb; w += 1.0; } }
  gl_FragColor = vec4(acc / w, 1.0); }`,
};
export const RisoShader = {
  uniforms: { tDiffuse: { value: null }, res: { value: [1080, 1920] }, frame: { value: 0 }, focusY: { value: 0.5 }, focusW: { value: 0.16 }, tilt: { value: 1.0 }, dotSize: { value: 7.0 }, lines: { value: 1.0 }, mis: { value: 1.0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
  fragmentShader: `
precision highp float;
uniform sampler2D tDiffuse; uniform vec2 res; uniform float frame, focusY, focusW, tilt, dotSize, lines, mis; varying vec2 vUv;
const vec3 PAPER = vec3(0.953, 0.933, 0.890);
const vec3 PINK = vec3(1.0, 0.282, 0.690), TEAL = vec3(0.0, 0.639, 0.706), YEL = vec3(1.0, 0.824, 0.247), NAVY = vec3(0.122, 0.165, 0.267);
float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h21(i), h21(i+vec2(1,0)), f.x), mix(h21(i+vec2(0,1)), h21(i+vec2(1,1)), f.x), f.y); }
// tilt-shift: 16-tap golden-angle disc, radius grows outside the focus band
vec3 tiltSample(vec2 uv){ return texture2D(tDiffuse, uv).rgb; }
vec3 absorb(vec3 c){ return -log(clamp(c / PAPER, 0.02, 1.0)); }
// ink densities: x pink, y teal, z yellow, w navy
vec4 separate(vec3 c){ vec3 A = absorb(c); vec3 aN = absorb(NAVY), aP = absorb(PINK), aT = absorb(TEAL), aY = absorb(YEL);
  float dn = clamp(min(min(A.r / aN.r, A.g / aN.g), A.b / aN.b) * 1.05 - 0.08, 0.0, 1.0); vec3 R = max(A - dn * aN, 0.0);
  mat3 M = mat3(aP, aT, aY); vec3 d = clamp(inverse(M) * R, 0.0, 1.0); return vec4(d, dn); }
float poster(float d, float steps){ return floor(d * steps + 0.45) / steps; }
float screen(vec2 px, float ang, float cov, float cell){ if (cov <= 0.02) return 0.0; if (cov >= 0.97) return 1.0; float s = sin(ang), co = cos(ang); vec2 q = mat2(co, -s, s, co) * px / cell; vec2 f = fract(q) - 0.5;
  float r = sqrt(cov / 3.14159) * 1.08; float dd = length(f); return 1.0 - smoothstep(r - 0.06, r + 0.06, dd); }
vec4 inkAt(vec2 uv){ return separate(tiltSample(uv)); }
float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
void main(){
  vec2 px = vUv * res; float fr = floor(frame);
  // per-ink misregistration (px), jittering every 2 frames
  float j = floor(fr / 2.0); vec2 oP = (vec2(h21(vec2(j, 1.0)), h21(vec2(j, 2.0))) - 0.5) * 2.2 * mis + vec2(1.4, -0.8) * mis, oT = (vec2(h21(vec2(j, 3.0)), h21(vec2(j, 4.0))) - 0.5) * 2.2 * mis + vec2(-1.2, 0.9) * mis;
  vec2 oY = (vec2(h21(vec2(j, 5.0)), h21(vec2(j, 6.0))) - 0.5) * 1.6 * mis, oN = vec2(0.0);
  vec4 dP = inkAt(vUv + oP / res), dT = inkAt(vUv + oT / res), dY = inkAt(vUv + oY / res), dN = inkAt(vUv);
  float cell = dotSize * res.x / 1080.0;
  float cP = screen(px, 0.2618, poster(dP.x, 4.0), cell), cT = screen(px, 1.309, poster(dT.y, 4.0), cell), cY = screen(px, 0.0, poster(dY.z, 3.0), cell * 1.1), cN = screen(px, 0.7854, poster(dN.w, 3.0), cell * 0.9);
  // edge lines (Sobel on the tilt-shifted luminance), printed in navy
  vec2 e = 1.2 / res; float tl = lum(tiltSample(vUv + vec2(-e.x, e.y))), tc = lum(tiltSample(vUv + vec2(0.0, e.y))), tr = lum(tiltSample(vUv + vec2(e.x, e.y)));
  float ml = lum(tiltSample(vUv + vec2(-e.x, 0.0))), mr = lum(tiltSample(vUv + vec2(e.x, 0.0))), bl = lum(tiltSample(vUv + vec2(-e.x, -e.y))), bc = lum(tiltSample(vUv + vec2(0.0, -e.y))), br = lum(tiltSample(vUv + vec2(e.x, -e.y)));
  float gx = -tl - 2.0*ml - bl + tr + 2.0*mr + br, gy = -tl - 2.0*tc - tr + bl + 2.0*bc + br; float edge = smoothstep(0.16, 0.34, length(vec2(gx, gy))) * lines;
  float blurAmt = smoothstep(0.0, 0.25, max(0.0, abs(vUv.y - focusY) - focusW)); edge *= 1.0 - 0.85 * blurAmt;
  // print: multiply inks onto paper (slightly translucent inks overlap like riso)
  vec3 col = PAPER; col *= mix(vec3(1.0), YEL / PAPER, cY * 0.95); col *= mix(vec3(1.0), PINK / PAPER, cP * 0.92); col *= mix(vec3(1.0), TEAL / PAPER, cT * 0.92); col *= mix(vec3(1.0), NAVY / PAPER, max(cN * 0.9, edge * 0.95));
  // ink texture: slight density variation + paper grain + fibres
  float g = vnoise(px * 0.9) * 0.5 + vnoise(px * 0.23 + 7.0) * 0.5; col *= 0.95 + 0.07 * g; float fib = smoothstep(0.93, 1.0, vnoise(vec2(px.x * 0.02, px.y * 0.6) + 3.0)); col *= 1.0 - 0.05 * fib;
  col += (h21(px + fr) - 0.5) * 0.025;
  gl_FragColor = vec4(col, 1.0); }`,
};
