import { useState } from 'react';
import { Menu, Radio, X } from 'lucide-react';
import { PROFILE } from '../data/profile';

const NAV_ITEMS = [
  { id: 'intro', code: '01', label: 'DRIVER CARD' },
  { id: 'grid', code: '02', label: 'MY GRID' },
  { id: 'takes', code: '03', label: 'HOT TAKES' },
  { id: 'circuits', code: '04', label: 'CIRCUITS' },
  { id: 'pulse', code: '05', label: 'RACE PULSE' },
];

export function PitWallNav() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#0A0B0E]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <a href="#intro" className="group flex items-center gap-3">
          <div className="flex h-9 w-11 items-center justify-center rounded border border-[#E10600]/60 bg-[#E10600]/15 font-display text-lg font-black italic tracking-tight text-white transition group-hover:bg-[#E10600] group-hover:text-white">
            #{PROFILE.identity.number}
          </div>
          <div className="leading-tight">
            <div className="flex items-center gap-2">
              <span className="font-display text-base font-bold uppercase tracking-wider text-white">
                {PROFILE.identity.name}
              </span>
              <span className="hidden rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#00F0FF] sm:inline-block">
                {PROFILE.identity.driverCode}
              </span>
            </div>
            <p className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
              PIT WALL // PERSONAL F1 HUB
            </p>
          </div>
        </a>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Primary sections">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className="group flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs tracking-wider text-zinc-300 transition hover:bg-white/5 hover:text-white"
            >
              <span className="text-[10px] text-[#E10600] group-hover:text-[#00F0FF]">
                {item.code}
              </span>
              <span>{item.label}</span>
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href="#pulse"
            className="hidden items-center gap-2 rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1 font-mono text-[11px] font-medium text-[#00F0FF] transition hover:border-[#00F0FF]/60 sm:inline-flex"
          >
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>PIT LANE OPEN</span>
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-white/5 text-zinc-200 md:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0D0F14] px-4 py-3 md:hidden">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={() => setMobileOpen(false)}
                className="flex items-center gap-2 rounded border border-white/10 bg-white/[0.03] px-3 py-2 font-mono text-xs text-zinc-200"
              >
                <span className="text-[#E10600]">{item.code}</span>
                <span>{item.label}</span>
              </a>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
