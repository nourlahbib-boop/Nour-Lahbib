import { ChevronLeft, ChevronRight, Maximize2, Minimize2 } from 'lucide-react';

export interface SlideDefinition {
  id: 'intro' | 'grid' | 'takes' | 'circuits' | 'pulse' | 'game';
  code: string;
  label: string;
  title: string;
}

interface SlideControlsProps {
  slides: readonly SlideDefinition[];
  activeIndex: number;
  isFullscreen: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelect: (index: number) => void;
  onToggleFullscreen: () => void;
}

export function SlideControls({
  slides,
  activeIndex,
  isFullscreen,
  onPrev,
  onNext,
  onSelect,
  onToggleFullscreen,
}: SlideControlsProps) {
  const current = slides[activeIndex];
  const progressPct = ((activeIndex + 1) / slides.length) * 100;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-pink-400/25 bg-[#0E1020]/95 backdrop-blur-md">
      {/* Telemetry progress bar */}
      <div className="h-0.5 w-full bg-white/10">
        <div
          className="h-full bg-gradient-to-r from-[#FF1E42] via-[#FF3E9D] to-[#00F0FF] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Previous button */}
        <button
          type="button"
          onClick={onPrev}
          disabled={activeIndex === 0}
          className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/[0.04] px-3 py-1.5 font-mono text-xs font-semibold text-zinc-200 transition hover:border-[#00F0FF]/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="hidden sm:inline">PREV</span>
        </button>

        {/* Center slide indicator & dots */}
        <div className="flex flex-col items-center gap-1.5">
          <div className="flex items-center gap-2 font-mono text-[11px] tracking-wider">
            <span className="font-bold text-[#E10600]">
              SLIDE {current.code} / 0{slides.length}
            </span>
            <span className="hidden text-zinc-500 sm:inline">//</span>
            <span className="hidden uppercase text-zinc-300 sm:inline">{current.title}</span>
          </div>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Slide navigation">
            {slides.map((slide, idx) => {
              const active = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Go to slide ${idx + 1}: ${slide.title}`}
                  onClick={() => onSelect(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    active
                      ? 'w-8 bg-[#00F0FF] shadow-[0_0_8px_rgba(0,240,255,0.65)]'
                      : 'w-3 bg-white/20 hover:bg-white/45'
                  }`}
                />
              );
            })}
          </div>
        </div>

        {/* Right controls: Fullscreen + Next */}
        <div className="flex items-center gap-2">
          <span className="hidden font-mono text-[10px] text-zinc-500 lg:inline">
            ← → KEYS • 1-{slides.length} JUMP
          </span>

          <button
            type="button"
            onClick={onToggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen (F)' : 'Present Fullscreen (F)'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
            className="inline-flex h-8 w-8 items-center justify-center rounded border border-white/15 bg-white/[0.04] text-zinc-300 transition hover:border-[#00F0FF]/50 hover:text-[#00F0FF]"
          >
            {isFullscreen ? (
              <Minimize2 className="h-3.5 w-3.5" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            disabled={activeIndex === slides.length - 1}
            className="inline-flex items-center gap-1.5 rounded bg-[#E10600] px-3.5 py-1.5 font-mono text-xs font-bold text-white shadow-[0_0_16px_rgba(225,6,0,0.3)] transition hover:bg-[#ff1b14] disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-zinc-500 disabled:shadow-none"
          >
            <span className="hidden sm:inline">NEXT</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
