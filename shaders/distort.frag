// ─────────────────────────────────────────────────────────────────────────────
// distort.frag — project-card image hover distortion (raw WebGL, no three.js)
//   • a liquid ripple centred on the pointer, strength = uHover
//   • RGB split along the ripple direction (chromatic "glitch")
//   • subtle scan bands so it ties into the site's hologram language
// ─────────────────────────────────────────────────────────────────────────────
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uMouse;     // 0…1 in card space
uniform float uHover;    // 0…1 animated in JS
uniform float uTime;
uniform vec2 uRes;       // canvas size in px (for aspect-correct distance)
uniform vec2 uImgScale;  // "object-fit: cover" scale for the texture
varying vec2 vUv;

void main() {
  vec2 uv = vUv;
  vec2 aspect = vec2(uRes.x / uRes.y, 1.0);
  vec2 d = (uv - uMouse) * aspect;
  float dist = length(d);

  // Ripple: sine wave travelling outward, damped by distance and hover.
  float ripple = sin(dist * 28.0 - uTime * 5.0) * exp(-dist * 4.5) * uHover;
  vec2 dir = normalize(d + 1e-4) / aspect;
  vec2 offs = dir * ripple * 0.025;

  // Cover-fit UVs
  vec2 cuv = (uv + offs - 0.5) / uImgScale + 0.5;

  float split = 0.006 * uHover * (0.4 + exp(-dist * 3.0));
  vec3 col;
  col.r = texture2D(uTex, cuv + dir * split).r;
  col.g = texture2D(uTex, cuv).g;
  col.b = texture2D(uTex, cuv - dir * split).b;

  float bands = 0.04 * uHover * step(0.5, fract(uv.y * 90.0 + uTime * 2.0));
  col += vec3(0.0, 0.9, 1.0) * (bands + exp(-dist * 10.0) * 0.12 * uHover);
  gl_FragColor = vec4(col, 1.0);
}
