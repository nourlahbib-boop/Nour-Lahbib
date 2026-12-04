import { useState } from 'react';
import { Layers, Menu, Radio, ScrollText, Volume2, VolumeX, X } from 'lucide-react';
import { PROFILE } from '../data/profile';
import type { SlideDefinition } from './SlideControls';

export type ViewMode = 'slides' | 'scroll';

interface PitWallNavProps {
  slides: readonly SlideDefinition[];
  activeSlideIndex: number;
  viewMode: ViewMode;
  isMuted: boolean;
  onSelectSlide: (index: number) => void;
  onChangeViewMode: (mode: ViewMode) => void;
  onToggleMute: () => void;
}

export function PitWallNav({
  slides,
  activeSlideIndex,
  viewMode,
  isMuted,
  onSelectSlide,
  onChangeViewMode,
  onToggleMute,
}: PitWallNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleNavClick = (index: number, id: string) => {
    setMobileOpen(false);
    if (viewMode === 'slides') {
      onSelectSlide(index);
      return;
    }
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <header className="sticky top-0 z-50 border-b border-pink-400/20 bg-[#0E1020]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={() => handleNavClick(0, slides[0].id)}
          className="group flex items-center gap-3 text-left"
        >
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
              PIT WALL // {viewMode === 'slides' ? 'SLIDE DECK MODE' : 'SCROLL MODE'}
            </p>
          </div>
        </button>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Primary sections">
          {slides.map((item, index) => {
            const isActive = viewMode === 'slides' && index === activeSlideIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(index, item.id)}
                className={`group flex items-center gap-1.5 rounded px-3 py-1.5 font-mono text-xs tracking-wider transition ${
                  isActive
                    ? 'border border-[#E10600]/50 bg-[#E10600]/15 text-white'
                    : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`text-[10px] ${
                    isActive
                      ? 'text-[#00F0FF]'
                      : 'text-[#E10600] group-hover:text-[#00F0FF]'
                  }`}
                >
                  {item.code}
                </span>
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {/* Slides / Scroll toggle */}
          <div
            className="inline-flex rounded border border-white/15 bg-[#111318] p-0.5 font-mono text-[11px]"
            role="group"
            aria-label="Layout view mode"
          >
            <button
              type="button"
              onClick={() => onChangeViewMode('slides')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 transition ${
                viewMode === 'slides'
                  ? 'bg-[#E10600] font-bold text-white'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Layers className="h-3 w-3" />
              <span>SLIDES</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeViewMode('scroll')}
              className={`inline-flex items-center gap-1 rounded px-2.5 py-1 transition ${
                viewMode === 'scroll'
                  ? 'bg-[#00F0FF]/20 font-bold text-[#00F0FF]'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ScrollText className="h-3 w-3" />
              <span>SCROLL</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onToggleMute}
            title={isMuted ? 'Enable pit-wall sound' : 'Mute pit-wall sound'}
            aria-label={isMuted ? 'Enable sound' : 'Mute sound'}
            className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] transition ${
              isMuted
                ? 'border-white/15 bg-white/[0.04] text-zinc-400 hover:text-white'
                : 'border-[#00F0FF]/40 bg-[#00F0FF]/12 text-[#00F0FF] hover:border-[#00F0FF]/70'
            }`}
          >
            {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline">{isMuted ? 'MUTED' : 'SOUND'}</span>
          </button>

          <button
            type="button"
            onClick={() => handleNavClick(slides.length - 1, 'game')}
            className="hidden items-center gap-1.5 rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-2.5 py-1 font-mono text-[11px] font-medium text-[#00F0FF] transition hover:border-[#00F0FF]/60 md:inline-flex"
          >
            <Radio className="h-3.5 w-3.5 animate-pulse" />
            <span>PLAY GP</span>
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-9 w-9 items-center justify-center rounded border border-white/15 bg-white/5 text-zinc-200 lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-white/10 bg-[#0D0F14] px-4 py-3 lg:hidden">
          <div className="grid grid-cols-2 gap-2">
            {slides.map((item, index) => {
              const isActive = viewMode === 'slides' && index === activeSlideIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(index, item.id)}
                  className={`flex items-center gap-2 rounded border px-3 py-2 text-left font-mono text-xs ${
                    isActive
                      ? 'border-[#E10600]/60 bg-[#E10600]/15 text-white'
                      : 'border-white/10 bg-white/[0.03] text-zinc-200'
                  }`}
                >
                  <span className="text-[#E10600]">{item.code}</span>
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
