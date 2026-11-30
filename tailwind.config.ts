import type { Config } from 'tailwindcss';

/**
 * "Still Loading" theme — warm cinematic editorial.
 * void/abyss: warm blacks · ink: cream text · ember: primary accent · amber: secondary · mint: rare highlight
 */
const config: Config = {
  content: ['./app/**/*.{ts,tsx}', './components/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: '#0A0807',
        abyss: '#13100D',
        paper: '#F3EBDD',
        ember: { DEFAULT: '#FF5A1F', soft: '#FF8A5C', deep: '#C2380B' },
        amber: { DEFAULT: '#FFB000', soft: '#FFD27A' },
        mint: { DEFAULT: '#3DF5C8' },
        ink: { DEFAULT: '#F3EBDD', muted: '#B3A999', dim: '#7A7166' },
      },
      fontFamily: {
        display: ['var(--font-display)', 'system-ui', 'sans-serif'],
        serif: ['var(--font-serif)', 'Georgia', 'serif'],
        mono: ['var(--font-mono)', 'ui-monospace', 'monospace'],
      },
      screens: {
        xs: '400px',
        '3xl': '1920px',
        // Layout by screen *shape*: side-by-side hero only on landscape screens ≥ 768px.
        wide: { raw: '(min-width: 768px) and (min-aspect-ratio: 21/20)' },
        tall: { raw: '(max-width: 767px), (max-aspect-ratio: 21/20)' },
      },
      boxShadow: {
        neon: '0 0 0 1px rgba(255,90,31,.35), 0 0 24px -4px rgba(255,90,31,.45)',
        amber: '0 0 0 1px rgba(255,176,0,.4), 0 0 28px -6px rgba(255,176,0,.6)',
      },
    },
  },
  plugins: [],
};
export default config;
