'use client';
/**
 * AsciiPortrait — renders /vicky.png as live ASCII art with a single WebGL
 * fragment shader (shaders/ascii.frag). No three.js: one quad, two textures.
 *
 *  intro   : glyphs decode from noise when the preloader finishes
 *  hover   : a lens follows the cursor and reveals the real photo
 *  click   : shockwave of scrambled ember glyphs (heroState.explodeId)
 *  reveal  : "Reveal" button opens the lens over the whole figure
 *  scroll  : columns melt downward (heroState.progress)
 *
 * Rendering pauses when off-screen / tab hidden; with reduced motion the
 * portrait is drawn resolved and only redrawn on resize.
 */
import { useEffect, useRef } from 'react';
import vert from '@/shaders/ascii.vert';
import frag from '@/shaders/ascii.frag';
import { heroState } from '@/lib/heroState';
import { store } from '@/lib/store';
import { gsap } from '@/lib/animations/gsap';

export const PORTRAIT_SRC = '/vicky.png';
const RAMP = ' .,:;~=+*!?xoO#%@';

export type Layout = (w: number, h: number, imgAspect: number) => { x: number; y: number; w: number; h: number };

function makeAtlas(fontFamily: string) {
  const size = 48;
  const c = document.createElement('canvas');
  c.width = size * RAMP.length;
  c.height = size;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#fff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `700 ${size * 0.82}px ${fontFamily}, ui-monospace, Menlo, monospace`;
  [...RAMP].forEach((ch, i) => ctx.fillText(ch, i * size + size / 2, size / 2 + 2));
  return c;
}

export default function AsciiPortrait({ layout, active, reveal }: { layout: Layout; active: boolean; reveal: boolean }) {
  const host = useRef<HTMLDivElement>(null);
  const activeRef = useRef(active);
  const revealRef = useRef(reveal);
  const layoutRef = useRef(layout);
  const kick = useRef<() => void>(() => {});
  activeRef.current = active;
  revealRef.current = reveal;
  layoutRef.current = layout;

  useEffect(() => kick.current(), [active, reveal]);

  useEffect(() => {
    // A fresh canvas per mount: StrictMode remounts would otherwise reuse a context we just lost.
    const cv = document.createElement('canvas');
    cv.setAttribute('aria-hidden', 'true');
    cv.className = 'absolute inset-0 h-full w-full';
    host.current!.appendChild(cv);
    const gl = cv.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false });
    if (!gl) {
      cv.remove();
      store.set({ webgl: 'no' });
      return;
    }
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let disposed = false;

    /* ── Program ── */
    const compile = (type: number, src: string) => {
      const s = gl.createShader(type)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error('[ascii] shader:', gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram()!;
    gl.attachShader(prog, compile(gl.VERTEX_SHADER, vert));
    gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, frag));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const aPos = gl.getAttribLocation(prog, 'aPos');
    gl.enableVertexAttribArray(aPos);
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);
    const U = (n: string) => gl.getUniformLocation(prog, n);
    const u = {
      image: U('uImage'), glyphs: U('uGlyphs'), count: U('uGlyphCount'), res: U('uRes'), rect: U('uRect'), cell: U('uCell'),
      time: U('uTime'), intro: U('uIntro'), progress: U('uProgress'), mouse: U('uMouse'), lens: U('uLens'), click: U('uClick'), ember: U('uEmber'),
    };
    gl.uniform3f(u.ember, 1.0, 0.353, 0.122);
    gl.uniform1f(u.count, RAMP.length);

    const texture = (unit: number, source: TexImageSource, linear: boolean) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, linear ? gl.LINEAR : gl.NEAREST);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      return t;
    };

    /* ── State ── */
    const st = {
      intro: reduced ? 1 : 0,
      lens: 0,
      lensV: 0,
      mouse: { x: -9999, y: -9999 },
      click: { x: 0, y: 0, t0: -1 },
      lastExplode: heroState.explodeId,
      imgAspect: 1,
      dpr: 1,
      ready: false,
    };
    let raf = 0;
    const t0 = performance.now();

    const resize = () => {
      st.dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = cv.getBoundingClientRect();
      cv.width = Math.max(1, Math.round(r.width * st.dpr));
      cv.height = Math.max(1, Math.round(r.height * st.dpr));
      gl.viewport(0, 0, cv.width, cv.height);
      gl.uniform2f(u.res, cv.width, cv.height);
      const L = layoutRef.current(r.width, r.height, st.imgAspect);
      gl.uniform4f(u.rect, L.x * st.dpr, L.y * st.dpr, L.w * st.dpr, L.h * st.dpr);
      // ~150 rows over the figure on desktop, never smaller than 5 CSS px
      const cellCss = Math.max(4.5, Math.min(7, L.h / 150));
      gl.uniform1f(u.cell, Math.round(cellCss * st.dpr));
      return L;
    };

    const draw = () => {
      const now = (performance.now() - t0) / 1000;
      gl.uniform1f(u.time, now);
      gl.uniform1f(u.intro, st.intro);
      gl.uniform1f(u.progress, heroState.progress);
      gl.uniform2f(u.mouse, st.mouse.x * st.dpr, st.mouse.y * st.dpr);
      gl.uniform1f(u.lens, st.lens * st.dpr);
      const age = st.click.t0 < 0 ? -1 : now - st.click.t0;
      gl.uniform3f(u.click, st.click.x * st.dpr, st.click.y * st.dpr, age > 1.6 ? -1 : age);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return now;
    };

    let rect = { x: 0, y: 0, w: 0, h: 0 };
    let last = performance.now();
    const loop = () => {
      raf = 0;
      if (!st.ready || disposed) return;
      const tNow = performance.now();
      const dt = Math.min(0.05, (tNow - last) / 1000);
      last = tNow;

      // Lens target: open over the figure while hovering, or fully when "Reveal" is on.
      const p = heroState.pointer;
      const r = cv.getBoundingClientRect();
      if (p.inside) {
        st.mouse.x = ((p.x + 1) / 2) * r.width;
        st.mouse.y = ((1 - p.y) / 2) * r.height;
      }
      const overFigure =
        p.inside && st.mouse.x > rect.x && st.mouse.x < rect.x + rect.w && st.mouse.y > rect.y && st.mouse.y < rect.y + rect.h * 0.9;
      let target = overFigure && st.intro > 0.95 ? Math.min(150, rect.w * 0.26) : 0;
      if (revealRef.current) {
        target = Math.hypot(rect.w, rect.h) * 1.2;
        if (!p.inside) {
          st.mouse.x = rect.x + rect.w * 0.55;
          st.mouse.y = rect.y + rect.h * 0.3;
        }
      }
      // Damped spring → the lens "pops" open with a little overshoot.
      st.lensV += (target - st.lens) * 120 * dt;
      st.lensV *= Math.exp(-14 * dt);
      st.lens = Math.max(0, st.lens + st.lensV * dt);

      // Click shockwave request from the Hero (pointer / button)
      if (heroState.explodeId !== st.lastExplode) {
        st.lastExplode = heroState.explodeId;
        st.click.x = ((heroState.explodeAt.x + 1) / 2) * r.width;
        st.click.y = ((1 - heroState.explodeAt.y) / 2) * r.height;
        st.click.t0 = (performance.now() - t0) / 1000;
      }

      draw();
      if (activeRef.current && !reduced) raf = requestAnimationFrame(loop);
    };
    kick.current = () => {
      if (!raf && st.ready) {
        last = performance.now();
        raf = requestAnimationFrame(loop);
      }
    };

    /* ── Load assets ── */
    const img = new Image();
    img.decoding = 'async';
    img.src = PORTRAIT_SRC;
    const mono = getComputedStyle(document.documentElement).getPropertyValue('--font-mono').trim() || 'monospace';
    Promise.all([img.decode(), document.fonts?.ready]).then(() => {
      if (disposed) return;
      st.imgAspect = img.naturalWidth / img.naturalHeight;
      texture(0, img, true);
      texture(1, makeAtlas(mono), true);
      gl.uniform1i(u.image, 0);
      gl.uniform1i(u.glyphs, 1);
      rect = resize();
      st.ready = true;
      store.set({ portraitReady: true, loadProgress: 1 });
      draw();
      kick.current();
    });

    /* ── Intro decode once the preloader is done ── */
    let introTween: gsap.core.Tween | null = null;
    const startIntro = () => {
      if (introTween || reduced) return;
      introTween = gsap.to(st, {
        intro: 1,
        duration: 2.4,
        ease: 'power2.inOut',
        onStart: kick.current,
        onComplete: () => store.set({ heroTextReady: true }),
      });
      // Name/title start decoding a little before the figure finishes.
      gsap.delayedCall(1.1, () => store.set({ heroTextReady: true }));
    };
    if (store.get().introStarted) startIntro();
    const unsub = store.subscribe(() => store.get().introStarted && startIntro());

    const onResize = () => {
      if (!st.ready) return;
      rect = resize();
      draw();
    };
    window.addEventListener('resize', onResize);
    const ro = new ResizeObserver(onResize);
    ro.observe(cv);

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      unsub();
      introTween?.kill();
      window.removeEventListener('resize', onResize);
      ro.disconnect();
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      cv.remove();
    };
  }, []);

  return <div ref={host} className="absolute inset-0" />;
}
