// ─────────────────────────────────────────────────────────────────────────────
// ascii.frag — live ASCII-art portrait
//
// The screen is divided into a grid of cells (uCell device px). For each cell we
// sample the cut-out photo at the cell centre, convert its brightness into a
// glyph index on a density ramp (" .,:;~=+*!?xoO#%@") and draw that glyph from
// a texture atlas, tinted with the photo's own colour.
//
// On top of that:
//   • intro   — every cell starts as flickering random glyphs and "decodes"
//               into its real glyph at its own moment (uIntro 0 → 1)
//   • lens    — around the cursor the ASCII peels away to reveal the real photo,
//               bordered by a ring of hot, scrambling ember glyphs (uLens radius)
//   • click   — a shockwave ring travels out, scrambling and lighting glyphs
//   • aura    — sparse twinkling dots just outside the silhouette
//   • scroll  — columns melt downward at different speeds (uProgress), like rain
// All coordinates are device pixels with a TOP-LEFT origin.
// ─────────────────────────────────────────────────────────────────────────────
precision highp float;

uniform sampler2D uImage;   // cut-out portrait (straight alpha)
uniform sampler2D uGlyphs;  // 1-row glyph atlas, white on black
uniform float uGlyphCount;
uniform vec2  uRes;         // canvas size (device px)
uniform vec4  uRect;        // where the photo sits: x, y, w, h (device px)
uniform float uCell;        // cell size (device px)
uniform float uTime;
uniform float uIntro;       // 0 → 1 decode
uniform float uProgress;    // 0 → 1 scroll melt
uniform vec2  uMouse;       // pointer (device px)
uniform float uLens;        // lens radius (device px), 0 = closed
uniform vec3  uClick;       // x, y, age in seconds (age < 0 → inactive)
uniform vec3  uEmber;       // accent colour

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

// Sample the photo at a device-px position; transparent outside its rect.
vec4 photo(vec2 px) {
  vec2 uv = (px - uRect.xy) / uRect.zw;
  if (uv.x < 0.0 || uv.y < 0.0 || uv.x > 1.0 || uv.y > 1.0) return vec4(0.0);
  return texture2D(uImage, uv);
}

float glyph(float index, vec2 local) {
  vec2 uv = vec2((index + local.x) / uGlyphCount, local.y);
  return texture2D(uGlyphs, uv).r;
}

void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);

  // ── Scroll melt: each column slides down at its own speed ────────────────
  float col = floor(frag.x / uCell);
  float speed = 0.35 + hash(vec2(col, 3.7)) * 1.65;
  float melt = uProgress * uProgress * uRes.y * 0.85 * speed;
  vec2 p = frag - vec2(0.0, melt);

  // ── Click shockwave (computed early: it also bends the grid) ────────────
  float wave = 0.0;
  if (uClick.z >= 0.0) {
    float r = uClick.z * uRes.y * 0.75;
    vec2 dv = frag - uClick.xy;
    float dc = length(dv);
    wave = exp(-pow((dc - r) / (uCell * 7.0), 2.0)) * (1.0 - smoothstep(0.5, 1.5, uClick.z));
    p -= normalize(dv + 1e-4) * wave * uCell * 2.5;   // ripple displacement
  }

  vec2 cell = floor(p / uCell);
  vec2 centre = (cell + 0.5) * uCell;
  vec2 local = fract(p / uCell);
  float h = hash(cell);

  vec4 c = photo(centre);
  float lum = dot(c.rgb, vec3(0.299, 0.587, 0.114));
  // Stretch contrast so skin, hair and shirt map to clearly different glyphs.
  lum = smoothstep(0.1, 0.72, lum);

  // ── Intro decode: 0 hidden → scrambling → resolved ───────────────────────
  float s = clamp((uIntro * 1.6 - h * 0.6) / 0.35, 0.0, 1.0);
  float tick = floor(uTime * 18.0);
  float randomGlyph = 4.0 + floor(hash(cell + tick) * (uGlyphCount - 4.0));
  float realGlyph = floor(lum * (uGlyphCount - 1.0) + 0.5);
  bool scrambling = s > 0.0 && s < 1.0;

  // ── Cursor lens ──────────────────────────────────────────────────────────
  float dm = distance(frag, uMouse);
  float lensMask = 1.0 - smoothstep(uLens - 2.0 * uCell, uLens, dm);
  float ring = uLens > 1.0 ? exp(-pow((dm - uLens) / (uCell * 1.6), 2.0)) : 0.0;

  float hot = max(ring, wave);
  float gIndex = (scrambling || hot > 0.35) ? randomGlyph : realGlyph;
  float g = glyph(gIndex, local);

  // Colour: the photo's own warm tones, lifted; ember while scrambling / hot.
  // Brightness follows lum² so dark features (eyes, beard, hair) recede.
  vec3 base = c.rgb * (0.25 + lum * 1.35) + 0.02;
  vec3 colr = mix(base, uEmber * 1.3, scrambling ? 0.75 : hot * 0.85);
  float alpha = g * c.a * (scrambling ? 0.8 : 1.0) * step(0.001, s);
  alpha = max(alpha, g * hot * 0.95 * step(0.02, c.a)); // hot cells always visible on the figure
  // The shockwave is also visible over empty space as a sparse glyph ring.
  float waveBg = wave * step(0.55, hash(cell + tick)) * glyph(randomGlyph, local) * 0.6 * (1.0 - step(0.02, c.a));
  colr = mix(colr, uEmber * 1.4, step(0.001, waveBg));
  alpha = max(alpha, waveBg);

  // ── Aura: twinkling dots hugging the silhouette ──────────────────────────
  if (c.a < 0.05 && s > 0.0) {
    float o = uCell * 2.0;
    float n = photo(centre + vec2(o, 0.0)).a + photo(centre - vec2(o, 0.0)).a +
              photo(centre + vec2(0.0, o)).a + photo(centre - vec2(0.0, o)).a;
    float tw = step(0.82, hash(cell + floor(uTime * 1.5 + h * 10.0)));
    float a = step(0.4, n) * tw * glyph(1.0 + floor(h * 3.0), local) * 0.55;
    colr = mix(colr, uEmber, step(0.001, a));
    alpha = max(alpha, a);
  }

  // ── Lens: reveal the real photo with faint scanlines ─────────────────────
  vec4 ph = photo(p);
  float scan = 0.92 + 0.08 * sin(frag.y * 1.3);
  vec3 lensCol = ph.rgb * scan;
  colr = mix(colr, lensCol, lensMask * step(0.001, s));
  alpha = mix(alpha, ph.a, lensMask * step(0.001, s));
  // Ring glyphs on top of everything
  colr = mix(colr, uEmber * 1.4, ring * g);
  alpha = max(alpha, ring * g * 0.95 * step(0.02, ph.a + photo(centre).a));

  alpha *= 1.0 - uProgress * 0.55;
  gl_FragColor = vec4(colr * alpha, alpha); // premultiplied
}
