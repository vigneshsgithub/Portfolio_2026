/**
 * Open Graph image (1200×630), generated at build time from vicky.png.
 */
import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { profile } from '@/data/profile';

export const runtime = 'nodejs';
export const alt = `${profile.name} — ${profile.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default async function OG() {
  const portrait = await readFile(join(process.cwd(), 'public', 'vicky.png'));
  const src = `data:image/png;base64,${portrait.toString('base64')}`;
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          backgroundColor: '#0A0807',
          backgroundImage: 'radial-gradient(circle at 75% 40%, rgba(255,176,0,.45), transparent 55%)',
          color: '#F3EBDD',
          fontFamily: 'sans-serif',
          position: 'relative',
        }}
      >
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 0 0 80px', width: 640 }}>
          <div style={{ color: '#FF5A1F', fontSize: 22, letterSpacing: 6, textTransform: 'uppercase' }}>{profile.location}</div>
          <div style={{ fontSize: 92, fontWeight: 800, marginTop: 18, lineHeight: 1 }}>{profile.name}</div>
          <div style={{ fontSize: 30, marginTop: 24, color: '#A89F92', lineHeight: 1.35 }}>{profile.tagline}</div>
          <div style={{ display: 'flex', marginTop: 40, height: 4, width: 220, backgroundImage: 'linear-gradient(90deg,#FF5A1F,#FFB000,#3DF5C8)' }} />
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt="" width={464} height={630} style={{ position: 'absolute', right: 40, bottom: 0 }} />
      </div>
    ),
    size,
  );
}
