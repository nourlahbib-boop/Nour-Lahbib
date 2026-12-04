import { useCallback, useEffect, useRef, useState } from 'react';
import { DriverHeroSection } from './components/DriverHeroSection';
import { F1GameSection } from './components/F1GameSection';
import { GridAllegiancesSection } from './components/GridAllegiancesSection';
import { HotTakesSection } from './components/HotTakesSection';
import { MomentsAndCircuitsSection } from './components/MomentsAndCircuitsSection';
import { PitWallNav, type ViewMode } from './components/PitWallNav';
import { PromoTicker } from './components/PromoTicker';
import { RacePulseSection } from './components/RacePulseSection';
import { SlideControls, type SlideDefinition } from './components/SlideControls';
import { soundEngine } from './utils/soundEngine';

const SLIDES: readonly SlideDefinition[] = [
  { id: 'intro', code: '01', label: 'DRIVER CARD', title: 'Nour Lahbib #55 & Origin Story' },
  { id: 'grid', code: '02', label: 'MY GRID', title: 'Ferrari, Sainz, Hamilton & Dream Garage' },
  { id: 'takes', code: '03', label: 'HOT TAKES', title: 'Paddock Calls & Steward Reviews' },
  { id: 'circuits', code: '04', label: 'CIRCUITS', title: 'Iconic Moments & Circuit Bucket List' },
  { id: 'pulse', code: '05', label: 'RACE PULSE', title: 'Live Countdown, Standings & Comms' },
  { id: 'game', code: '06', label: 'F1 GAME', title: 'Lights Out GP Reaction & Overtake Game' },
];

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('slides');
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [direction, setDirection] = useState<'next' | 'prev'>('next');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isGameplayActive, setIsGameplayActive] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      if (!next) soundEngine.playClick();
      return next;
    });
  }, []);

  const selectSlide = useCallback(
    (nextIndex: number) => {
      const clamped = Math.max(0, Math.min(SLIDES.length - 1, nextIndex));
      if (clamped === activeSlideIndex) return;
      soundEngine.playSlideSwitch();
      setDirection(clamped > activeSlideIndex ? 'next' : 'prev');
      setActiveSlideIndex(clamped);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeSlideIndex],
  );

  const goNext = useCallback(() => {
    selectSlide(activeSlideIndex + 1);
  }, [activeSlideIndex, selectSlide]);

  const goPrev = useCallback(() => {
    selectSlide(activeSlideIndex - 1);
  }, [activeSlideIndex, selectSlide]);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen rejection if blocked by browser policy
    }
  }, []);

  useEffect(() => {
    const onFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullscreenChange);
  }, []);

  useEffect(() => {
    if (viewMode !== 'slides' || isGameplayActive) return;

    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        goPrev();
      } else if (e.key >= '1' && e.key <= String(SLIDES.length)) {
        e.preventDefault();
        selectSlide(Number(e.key) - 1);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        void toggleFullscreen();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, isGameplayActive, goNext, goPrev, selectSlide, toggleFullscreen]);

  const renderActiveSlide = () => {
    switch (SLIDES[activeSlideIndex].id) {
      case 'intro':
        return (
          <DriverHeroSection
            onPlayGame={() => selectSlide(5)}
            onGoToGrid={() => selectSlide(1)}
          />
        );
      case 'grid':
        return <GridAllegiancesSection />;
      case 'takes':
        return <HotTakesSection />;
      case 'circuits':
        return <MomentsAndCircuitsSection />;
      case 'pulse':
        return <RacePulseSection />;
      case 'game':
        return <F1GameSection onGameplayActiveChange={setIsGameplayActive} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0B0E] text-[#F3F4F6]">
      <PitWallNav
        slides={SLIDES}
        activeSlideIndex={activeSlideIndex}
        viewMode={viewMode}
        isMuted={isMuted}
        onSelectSlide={selectSlide}
        onChangeViewMode={(mode) => {
          soundEngine.playClick();
          setViewMode(mode);
        }}
        onToggleMute={toggleMute}
      />
      <PromoTicker />

      {viewMode === 'slides' ? (
        <>
          <main
            className="pb-20"
            onTouchStart={(e) => {
              if (isGameplayActive) return;
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (isGameplayActive || touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) < 55) return;
              if (delta < 0) goNext();
              else goPrev();
            }}
          >
            <div
              key={SLIDES[activeSlideIndex].id}
              className={
                direction === 'next' ? 'animate-slide-next' : 'animate-slide-prev'
              }
            >
              {renderActiveSlide()}
            </div>
          </main>

          <SlideControls
            slides={SLIDES}
            activeIndex={activeSlideIndex}
            isFullscreen={isFullscreen}
            onPrev={goPrev}
            onNext={goNext}
            onSelect={selectSlide}
            onToggleFullscreen={() => void toggleFullscreen()}
          />
        </>
      ) : (
        <main>
          <DriverHeroSection
            onPlayGame={() => document.getElementById('game')?.scrollIntoView({ behavior: 'smooth' })}
            onGoToGrid={() => document.getElementById('grid')?.scrollIntoView({ behavior: 'smooth' })}
          />
          <GridAllegiancesSection />
          <HotTakesSection />
          <MomentsAndCircuitsSection />
          <RacePulseSection />
          <F1GameSection onGameplayActiveChange={setIsGameplayActive} />
        </main>
      )}
    </div>
  );
}

export default App;
