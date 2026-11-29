import SmoothScroll from '@/lib/animations/smoothScroll';
import Preloader from '@/components/ui/Preloader';
import Cursor from '@/components/ui/Cursor';
import Navbar from '@/components/layout/Navbar';
import ScrollProgress from '@/components/layout/ScrollProgress';
import AmbientBackground from '@/components/layout/AmbientBackground';
import Footer from '@/components/layout/Footer';
import Hero from '@/components/sections/Hero';
import About from '@/components/sections/About';
import Experience from '@/components/sections/Experience';
import BeeHub from '@/components/sections/BeeHub';
import TechStack from '@/components/sections/TechStack';
import AiToolkit from '@/components/sections/AiToolkit';
import Projects from '@/components/sections/Projects';
import Education from '@/components/sections/Education';
import BeyondCode from '@/components/sections/BeyondCode';
import Contact from '@/components/sections/Contact';
import Marquee from '@/components/ui/Marquee';

export default function Home() {
  return (
    <>
      <SmoothScroll />
      <Preloader />
      <a href="#main" className="sr-only-focusable fixed left-4 top-4 z-[95] rounded-md bg-ember px-4 py-2 font-mono text-sm text-void">
        Skip to content
      </a>
      <AmbientBackground />
      <ScrollProgress />
      <Navbar />
      <Cursor />
      <main id="main">
        <Hero />
        <Marquee items={['Frontend', 'React', 'Next.js', 'TypeScript', 'AI-native', 'BeeHub']} />
        <About />
        <Experience />
        <BeeHub />
        <TechStack />
        <AiToolkit />
        <Projects />
        <Education />
        <BeyondCode />
        <Marquee items={['Still loading', 'Same boy', 'Bigger story']} outline reverse />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
