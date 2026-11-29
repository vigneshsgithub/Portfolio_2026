import { profile } from '@/data/profile';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 py-10">
      <div className="container-x flex flex-col items-center justify-between gap-4 text-center font-mono text-xs text-ink-muted md:flex-row md:text-left">
        <p>
          Designed &amp; built by <span className="text-ink">{profile.name}</span> with AI agents
        </p>
        <p className="flex flex-wrap justify-center gap-x-4 gap-y-1">
          <a href={`mailto:${profile.email}`} className="hover:text-ember">
            {profile.email}
          </a>
          <a href={profile.phoneHref} className="hover:text-ember">
            {profile.phone}
          </a>
        </p>
        <p className="text-ink-dim">© {new Date().getFullYear()} · {profile.location}</p>
      </div>
    </footer>
  );
}
