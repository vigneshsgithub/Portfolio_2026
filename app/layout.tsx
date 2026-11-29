import type { Metadata, Viewport } from 'next';
import { Bricolage_Grotesque, Instrument_Serif, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import { profile } from '@/data/profile';

const display = Bricolage_Grotesque({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'], variable: '--font-display', display: 'swap' });
const serif = Instrument_Serif({ subsets: ['latin'], weight: '400', style: ['normal', 'italic'], variable: '--font-serif', display: 'swap' });
const mono = JetBrains_Mono({ subsets: ['latin'], weight: ['400', '500', '600'], variable: '--font-mono', display: 'swap' });

const description =
  'Vignesh S — Frontend Developer in Chennai. Core developer and delivery lead of BeeHub, an in-house HRMS at Remitbee built with React and Next.js. AI-native builder.';

export const metadata: Metadata = {
  metadataBase: new URL(profile.siteUrl),
  title: { default: `${profile.name} — ${profile.tagline}`, template: `%s · ${profile.name}` },
  description,
  applicationName: `${profile.name} Portfolio`,
  authors: [{ name: profile.name, url: profile.linkedin }],
  creator: profile.name,
  keywords: ['Vignesh S', 'Frontend Developer', 'React', 'Next.js', 'TypeScript', 'Chennai', 'Remitbee', 'BeeHub', 'AI-native'],
  alternates: { canonical: '/' },
  openGraph: {
    type: 'profile',
    url: '/',
    siteName: `${profile.name} Portfolio`,
    title: `${profile.name} — ${profile.tagline}`,
    description,
    locale: 'en_IN',
  },
  twitter: { card: 'summary_large_image', title: `${profile.name} — ${profile.title}`, description },
  robots: { index: true, follow: true },
  icons: { icon: '/icon.svg' },
};

export const viewport: Viewport = {
  themeColor: '#0A0807',
  colorScheme: 'dark',
  width: 'device-width',
  initialScale: 1,
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: profile.name,
  jobTitle: profile.title,
  email: `mailto:${profile.email}`,
  telephone: profile.phone.replace(/\s/g, ''),
  url: profile.siteUrl,
  image: `${profile.siteUrl}/vicky.png`,
  sameAs: [profile.linkedin],
  address: { '@type': 'PostalAddress', addressLocality: 'Chennai', addressCountry: 'IN' },
  worksFor: { '@type': 'Organization', name: 'Remitbee' },
  alumniOf: { '@type': 'CollegeOrUniversity', name: 'Vel Tech High Tech Dr. Rangarajan Dr. Sakunthala Engineering College' },
  knowsLanguage: ['English', 'Tamil'],
  knowsAbout: ['React', 'Next.js', 'TypeScript', 'Frontend architecture', 'Accessibility', 'Performance optimisation'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${serif.variable} ${mono.variable}`}>
      <head>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
