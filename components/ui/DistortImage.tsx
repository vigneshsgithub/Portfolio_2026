'use client';
/**
 * DistortImage — <img> for first paint + a tiny raw-WebGL canvas that takes
 * over on hover with a ripple / RGB-split distortion (shaders/distort.frag).
 * WebGL is only initialised on the first hover, and never on touch devices
 * or for reduced motion, so it costs nothing until used.
 */
import { useEffect, useRef } from 'react';
import fragSrc from '@/shaders/distort.frag';

const vertSrc = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; vUv.y = 1. - vUv.y; gl_Position = vec4(p, 0., 1.); }`;

export default function DistortImage({ src, alt, hoverRef }: { src: string; alt: string; hoverRef: React.RefObject<HTMLElement> }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const img = useRef<HTMLImageElement>(null);

  useEffect(() => {
    const host = hoverRef.current;
    const cv = canvas.current!;
    if (!host || !window.matchMedia('(pointer: fine)').matches || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let gl: WebGLRenderingContext | null = null;
    let u: Record<string, WebGLUniformLocation | null> = {};
    let raf = 0;
    let hover = 0;
    let target = 0;
    const mouse = { x: 0.5, y: 0.5 };
    let imgW = 1,
      imgH = 1;

    const init = () => {
      gl = cv.getContext('webgl', { premultipliedAlpha: false, antialias: false });
      if (!gl) return;
      const sh = (type: number, s: string) => {
        const o = gl!.createShader(type)!;
        gl!.shaderSource(o, s);
        gl!.compileShader(o);
        return o;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, vertSrc));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fragSrc));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(prog, 'p');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      ['uTex', 'uMouse', 'uHover', 'uTime', 'uRes', 'uImgScale'].forEach((n) => (u[n] = gl!.getUniformLocation(prog, n)));
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      // Rasterise the (SVG) image at the card's pixel size so it stays crisp.
      const off = document.createElement('canvas');
      const r = host.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      imgW = img.current!.naturalWidth || 1600;
      imgH = img.current!.naturalHeight || 1000;
      off.width = Math.min(2048, Math.round(r.width * dpr));
      off.height = Math.round((off.width * imgH) / imgW);
      off.getContext('2d')!.drawImage(img.current!, 0, 0, off.width, off.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, off);
    };

    const resize = () => {
      const r = cv.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cv.width = Math.round(r.width * dpr);
      cv.height = Math.round(r.height * dpr);
      gl?.viewport(0, 0, cv.width, cv.height);
    };

    const frame = (t: number) => {
      hover += (target - hover) * 0.08;
      if (gl) {
        const cw = cv.width,
          ch = cv.height;
        // object-fit: cover
        const s = Math.max(cw / imgW, ch / imgH);
        gl.uniform2f(u.uImgScale, (imgW * s) / cw, (imgH * s) / ch);
        gl.uniform2f(u.uMouse, mouse.x, mouse.y);
        gl.uniform1f(u.uHover, hover);
        gl.uniform1f(u.uTime, t / 1000);
        gl.uniform2f(u.uRes, cw, ch);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      }
      cv.style.opacity = String(Math.min(1, hover * 4));
      if (target === 0 && hover < 0.005) {
        cv.style.opacity = '0';
        raf = 0;
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const enter = () => {
      if (!gl) {
        resize();
        init();
      }
      target = 1;
      if (!raf) raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      mouse.x = (e.clientX - r.left) / r.width;
      mouse.y = (e.clientY - r.top) / r.height;
    };
    const leave = () => (target = 0);
    host.addEventListener('pointerenter', enter);
    host.addEventListener('pointermove', move);
    host.addEventListener('pointerleave', leave);
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(raf);
      host.removeEventListener('pointerenter', enter);
      host.removeEventListener('pointermove', move);
      host.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', resize);
      gl?.getExtension('WEBGL_lose_context')?.loseContext();
    };
  }, [hoverRef]);

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img ref={img} src={src} alt={alt} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover" />
      <canvas ref={canvas} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full opacity-0" />
    </>
  );
}
