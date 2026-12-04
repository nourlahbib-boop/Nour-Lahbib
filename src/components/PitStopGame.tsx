import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Flag, RotateCcw, Timer, Wrench, Zap } from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { F1CarVisual } from './F1CarVisual';

type PitPhase = 'idle' | 'pitting' | 'ready_release' | 'done';

const WHEELS = [
  { id: 'FL', label: 'FRONT LEFT', keyHint: '1' },
  { id: 'FR', label: 'FRONT RIGHT', keyHint: '2' },
  { id: 'RL', label: 'REAR LEFT', keyHint: '3' },
  { id: 'RR', label: 'REAR RIGHT', keyHint: '4' },
] as const;

type WheelId = (typeof WHEELS)[number]['id'];

export function PitStopGame() {
  const [phase, setPhase] = useState<PitPhase>('idle');
  const [doneWheels, setDoneWheels] = useState<Record<WheelId, boolean>>({
    FL: false,
    FR: false,
    RL: false,
    RR: false,
  });
  const [elapsedMs, setElapsedMs] = useState(0);
  const [bestPitMs, setBestPitMs] = useState<number | null>(() => {
    const raw = localStorage.getItem('nour_f1_best_pit_ms');
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? parsed : null;
  });

  const startAtRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (phase !== 'pitting' && phase !== 'ready_release') {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      return;
    }

    const tick = () => {
      setElapsedMs(Math.round(performance.now() - startAtRef.current));
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase]);

  const startPitStop = () => {
    soundEngine.playLightsOut();
    setDoneWheels({ FL: false, FR: false, RL: false, RR: false });
    setElapsedMs(0);
    startAtRef.current = performance.now();
    setPhase('pitting');
  };

  const tightenWheel = (id: WheelId) => {
    if (phase !== 'pitting' || doneWheels[id]) return;
    soundEngine.playWheelGun();
    const next = { ...doneWheels, [id]: true };
    setDoneWheels(next);
    if (next.FL && next.FR && next.RL && next.RR) {
      setPhase('ready_release');
    }
  };

  const releaseCar = () => {
    if (phase !== 'ready_release') return;
    const total = Math.max(1, Math.round(performance.now() - startAtRef.current));
    setElapsedMs(total);
    setPhase('done');
    if (bestPitMs === null || total < bestPitMs) {
      setBestPitMs(total);
      localStorage.setItem('nour_f1_best_pit_ms', String(total));
    }
    if (total <= 2500) {
      soundEngine.playVictoryFanfare();
    } else {
      soundEngine.playOvertake();
    }
  };

  const formatSec = (ms: number) => `${(ms / 1000).toFixed(3)}s`;
  const rating =
    elapsedMs <= 1850
      ? 'WORLD RECORD CREW! 🏆'
      : elapsedMs <= 2400
        ? 'PODIUM PIT STOP! ⚡'
        : elapsedMs <= 3200
          ? 'CLEAN FERRARI BOX! ❤️'
          : 'BOX BOX — FASTER NEXT TIME! 🔧';

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Left: Timer & Instructions */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-pink-400/30 bg-[#151830] p-6 lg:col-span-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-pink-500/20 px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-pink-300">
            <Wrench className="h-3.5 w-3.5" />
            <span>GAME 02 // PIT CREW REFLEX</span>
          </div>
          <h3 className="mt-3 font-display text-3xl font-black uppercase italic text-white">
            2.0s Pit Stop Blitz
          </h3>
          <p className="mt-2 text-sm leading-relaxed text-zinc-300">
            Nour&apos;s <strong className="text-[#FF1E42]">#55</strong> car just dove into the pit lane! Tap all{' '}
            <strong className="text-[#00F0FF]">4 tyres</strong> as fast as possible, then slam{' '}
            <strong className="text-emerald-300">GREEN LIGHT RELEASE</strong>!
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-white/12 bg-[#0E1020] p-4">
              <div className="flex items-center gap-1.5 font-mono text-[10px] text-zinc-400">
                <Timer className="h-3.5 w-3.5 text-[#00F0FF]" />
                <span>PIT TIMER</span>
              </div>
              <div className="mt-1 font-mono text-2xl font-bold text-white">
                {formatSec(elapsedMs)}
              </div>
            </div>
            <div className="rounded-xl border border-pink-400/30 bg-[#0E1020] p-4">
              <div className="font-mono text-[10px] text-pink-300">FASTEST PIT (PB)</div>
              <div className="mt-1 font-mono text-2xl font-bold text-[#FF8A00]">
                {bestPitMs !== null ? formatSec(bestPitMs) : '--'}
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {phase === 'done' && (
            <div className="rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3 text-center font-mono text-xs font-bold text-emerald-200">
              {rating} ({formatSec(elapsedMs)})
            </div>
          )}

          {phase === 'ready_release' ? (
            <button
              type="button"
              onClick={releaseCar}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-400 px-5 py-3.5 font-display text-lg font-black uppercase tracking-wider text-[#0E1020] shadow-[0_0_25px_rgba(52,211,153,0.5)] transition hover:bg-emerald-300"
            >
              <Zap className="h-5 w-5" />
              <span>GREEN LIGHT — RELEASE CAR!</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={startPitStop}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#FF1E42] via-[#FF3E9D] to-[#FF8A00] px-5 py-3.5 font-display text-base font-black uppercase tracking-wider text-white shadow-[0_0_24px_rgba(255,62,157,0.4)] transition hover:scale-[1.01]"
            >
              {phase === 'idle' ? <Flag className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
              <span>{phase === 'idle' ? 'CALL CAR TO PIT BOX!' : 'NEW PIT STOP'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Right: Interactive Pit Box */}
      <div className="flex flex-col justify-between rounded-2xl border border-[#00F0FF]/30 bg-[#0B0D1B] p-6 lg:col-span-7">
        <div className="mb-4 flex items-center justify-between font-mono text-xs text-zinc-400">
          <span>PIT BOX // SF-55 NOUR SPEC</span>
          <span className="text-[#00F0FF]">BENCHMARK: 1.800s WORLD RECORD</span>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {WHEELS.slice(0, 2).map((w) => {
            const done = doneWheels[w.id];
            return (
              <button
                key={w.id}
                type="button"
                disabled={phase !== 'pitting' || done}
                onClick={() => tightenWheel(w.id)}
                className={`flex items-center justify-between rounded-xl border p-4 text-left transition active:scale-95 ${
                  done
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : phase === 'pitting'
                      ? 'border-[#FF8A00] bg-[#FF8A00]/15 text-white shadow-[0_0_16px_rgba(255,138,0,0.3)] hover:bg-[#FF8A00]/25'
                      : 'border-white/10 bg-[#151830] text-zinc-400'
                }`}
              >
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-300">{w.label}</div>
                  <div className="font-display text-xl font-black italic">{w.id}</div>
                </div>
                {done ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-300" />
                ) : (
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold">
                    {phase === 'pitting' ? 'CHANGE!' : 'READY'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="my-4 rounded-xl border border-white/10 bg-[#151830]/70 px-6 py-3">
          <F1CarVisual
            number="55"
            driverName="Nour Lahbib"
            livery={{
              body: '#FF1E42',
              secondary: '#00F0FF',
              wing: '#14161B',
              helmet: '#FFFFFF',
              tyreRing: '#FF8A00',
            }}
          />
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {WHEELS.slice(2, 4).map((w) => {
            const done = doneWheels[w.id];
            return (
              <button
                key={w.id}
                type="button"
                disabled={phase !== 'pitting' || done}
                onClick={() => tightenWheel(w.id)}
                className={`flex items-center justify-between rounded-xl border p-4 text-left transition active:scale-95 ${
                  done
                    ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                    : phase === 'pitting'
                      ? 'border-[#FF8A00] bg-[#FF8A00]/15 text-white shadow-[0_0_16px_rgba(255,138,0,0.3)] hover:bg-[#FF8A00]/25'
                      : 'border-white/10 bg-[#151830] text-zinc-400'
                }`}
              >
                <div>
                  <div className="font-mono text-[10px] uppercase text-zinc-300">{w.label}</div>
                  <div className="font-display text-xl font-black italic">{w.id}</div>
                </div>
                {done ? (
                  <CheckCircle2 className="h-6 w-6 text-emerald-300" />
                ) : (
                  <span className="rounded-lg bg-white/10 px-2.5 py-1 font-mono text-xs font-bold">
                    {phase === 'pitting' ? 'CHANGE!' : 'READY'}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
