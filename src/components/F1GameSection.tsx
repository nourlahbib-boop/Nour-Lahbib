import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Flag, Gamepad2, RotateCcw, Trophy, Zap } from 'lucide-react';
import { F1CarVisual } from './F1CarVisual';

type DriverChoice = 'sainz' | 'hamilton';
type GamePhase = 'idle' | 'lights' | 'racing' | 'jumpstart' | 'finished';

interface RivalCar {
  lane: number;
  y: number;
  speed: number;
  color: string;
  accent: string;
  passed: boolean;
}

interface BoostPad {
  lane: number;
  y: number;
  collected: boolean;
}

interface F1GameSectionProps {
  onGameplayActiveChange?: (active: boolean) => void;
}

const LANE_COUNT = 3;
const CANVAS_W = 480;
const CANVAS_H = 340;
const ROAD_LEFT = 60;
const ROAD_W = CANVAS_W - ROAD_LEFT * 2;
const LANE_W = ROAD_W / LANE_COUNT;

const RIVAL_COLORS = [
  { color: '#FF8000', accent: '#181A20' },
  { color: '#1E2C6B', accent: '#E10600' },
  { color: '#1B2028', accent: '#00D2BE' },
  { color: '#006F62', accent: '#CEDC00' },
];

function laneCenterX(lane: number): number {
  return ROAD_LEFT + lane * LANE_W + LANE_W / 2;
}

function drawTopDownF1Car(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  bodyColor: string,
  accentColor: string,
  isPlayer: boolean,
  drsActive = false,
) {
  ctx.save();
  ctx.translate(x, y);

  if (drsActive) {
    ctx.shadowColor = '#00F0FF';
    ctx.shadowBlur = 16;
  }

  // Tyres (4)
  ctx.fillStyle = '#111318';
  ctx.fillRect(-19, -22, 6, 13);
  ctx.fillRect(13, -22, 6, 13);
  ctx.fillRect(-20, 8, 7, 15);
  ctx.fillRect(13, 8, 7, 15);

  // Front wing
  ctx.fillStyle = accentColor;
  ctx.fillRect(-19, -30, 38, 6);

  // Nose & chassis
  ctx.fillStyle = bodyColor;
  ctx.beginPath();
  ctx.moveTo(-6, -28);
  ctx.lineTo(6, -28);
  ctx.lineTo(13, -4);
  ctx.lineTo(14, 18);
  ctx.lineTo(-14, 18);
  ctx.lineTo(-13, -4);
  ctx.closePath();
  ctx.fill();

  // Accent stripe
  ctx.fillStyle = accentColor;
  ctx.fillRect(-3, -24, 6, 36);

  // Cockpit + helmet
  ctx.fillStyle = '#090B10';
  ctx.beginPath();
  ctx.ellipse(0, -1, 5, 9, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = isPlayer ? '#FFFFFF' : '#FACC15';
  ctx.beginPath();
  ctx.arc(0, -1, 3.8, 0, Math.PI * 2);
  ctx.fill();

  // Rear wing
  ctx.fillStyle = isPlayer ? '#00F0FF' : '#14161B';
  ctx.fillRect(-16, 20, 32, 6);

  ctx.restore();
}

export function F1GameSection({ onGameplayActiveChange }: F1GameSectionProps) {
  const [driverChoice, setDriverChoice] = useState<DriverChoice>('sainz');
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [litLights, setLitLights] = useState(0);
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [overtakes, setOvertakes] = useState(0);
  const [position, setPosition] = useState(20);
  const [lives, setLives] = useState(2);
  const [speedKmh, setSpeedKmh] = useState(285);
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = Number(localStorage.getItem('nour_f1_best_score') ?? '0');
    return Number.isFinite(saved) ? saved : 0;
  });
  const [bestReaction, setBestReaction] = useState<number | null>(() => {
    const raw = localStorage.getItem('nour_f1_best_reaction');
    const parsed = raw ? Number(raw) : NaN;
    return Number.isFinite(parsed) ? parsed : null;
  });
  const [statusBanner, setStatusBanner] = useState('SELECT YOUR CAR & HIT START RACE');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightsGoAtRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const gameRef = useRef({
    targetLane: 1,
    playerX: laneCenterX(1),
    rivals: [] as RivalCar[],
    boosts: [] as BoostPad[],
    scrollY: 0,
    score: 0,
    overtakes: 0,
    lives: 2,
    invulnUntil: 0,
    drsUntil: 0,
    lastFrame: 0,
    spawnTimer: 0,
    boostTimer: 0,
  });

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    onGameplayActiveChange?.(phase === 'lights' || phase === 'racing');
    return () => onGameplayActiveChange?.(false);
  }, [phase, onGameplayActiveChange]);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [clearScheduledTimers]);

  const startLightsSequence = useCallback(() => {
    clearScheduledTimers();
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);

    lightsGoAtRef.current = null;
    setLitLights(0);
    setReactionMs(null);
    setScore(0);
    setOvertakes(0);
    setPosition(20);
    setLives(2);
    setSpeedKmh(285);
    setStatusBanner('WAIT FOR ALL 5 LIGHTS TO GO OUT...');
    setPhase('lights');

    for (let i = 1; i <= 5; i++) {
      const id = window.setTimeout(() => {
        setLitLights(i);
      }, i * 520);
      timersRef.current.push(id);
    }

    const randomHold = 700 + Math.floor(Math.random() * 1400);
    const goId = window.setTimeout(() => {
      setLitLights(0);
      lightsGoAtRef.current = performance.now();
      setStatusBanner('LIGHTS OUT AND AWAY WE GO — TAP LAUNCH / SPACE!');
    }, 5 * 520 + randomHold);
    timersRef.current.push(goId);
  }, [clearScheduledTimers]);

  const beginRacing = useCallback(
    (launchBonusDrs: boolean, reaction: number) => {
      const now = performance.now();
      gameRef.current = {
        targetLane: 1,
        playerX: laneCenterX(1),
        rivals: [],
        boosts: [],
        scrollY: 0,
        score: launchBonusDrs ? 250 : 0,
        overtakes: 0,
        lives: 2,
        invulnUntil: now + 600,
        drsUntil: launchBonusDrs ? now + 3000 : 0,
        lastFrame: now,
        spawnTimer: 500,
        boostTimer: 2200,
      };
      setScore(launchBonusDrs ? 250 : 0);
      setStatusBanner(
        launchBonusDrs
          ? `MEGA LAUNCH (${reaction} ms)! DRS ACTIVE!`
          : `GOOD START (${reaction} ms) — STEER WITH ← / →`,
      );
      setPhase('racing');
    },
    [],
  );

  const handleLaunchAction = useCallback(() => {
    if (phase !== 'lights') return;
    if (lightsGoAtRef.current === null) {
      clearScheduledTimers();
      setLitLights(0);
      setPhase('jumpstart');
      setStatusBanner('JUMP START! +10s FIA PENALTY — TRY AGAIN');
      return;
    }

    const ms = Math.max(1, Math.round(performance.now() - lightsGoAtRef.current));
    setReactionMs(ms);
    if (bestReaction === null || ms < bestReaction) {
      setBestReaction(ms);
      localStorage.setItem('nour_f1_best_reaction', String(ms));
    }
    beginRacing(ms <= 280, ms);
  }, [phase, clearScheduledTimers, bestReaction, beginRacing]);

  const steerLane = useCallback((delta: -1 | 1) => {
    if (phase !== 'racing') return;
    gameRef.current.targetLane = Math.max(
      0,
      Math.min(LANE_COUNT - 1, gameRef.current.targetLane + delta),
    );
  }, [phase]);

  // Keyboard controls while playing
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (phase === 'lights' && (e.code === 'Space' || e.key === 'ArrowUp')) {
        e.preventDefault();
        handleLaunchAction();
        return;
      }
      if (phase === 'racing') {
        if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
          e.preventDefault();
          steerLane(-1);
        } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
          e.preventDefault();
          steerLane(1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, handleLaunchAction, steerLane]);

  // Main 60 FPS Canvas Race Loop
  useEffect(() => {
    if (phase !== 'racing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const playerBody = driverChoice === 'sainz' ? '#DC0000' : '#DC0000';
    const playerAccent = driverChoice === 'sainz' ? '#FFFFFF' : '#00F0FF';

    const step = (now: number) => {
      const g = gameRef.current;
      const dt = Math.min(48, now - g.lastFrame);
      g.lastFrame = now;

      const drsActive = now < g.drsUntil;
      const baseSpeed = 0.28 + Math.min(0.24, g.overtakes * 0.008);
      const speedFactor = drsActive ? baseSpeed * 1.38 : baseSpeed;
      const kmh = Math.round(270 + speedFactor * 210);
      setSpeedKmh(kmh);

      // Smooth steering interpolation
      const targetX = laneCenterX(g.targetLane);
      g.playerX += (targetX - g.playerX) * Math.min(1, dt * 0.018);

      // Scroll track markings
      g.scrollY = (g.scrollY + dt * speedFactor * 1.3) % 44;

      // Spawn rival F1 cars
      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0) {
        const lane = Math.floor(Math.random() * LANE_COUNT);
        const livery = RIVAL_COLORS[Math.floor(Math.random() * RIVAL_COLORS.length)];
        g.rivals.push({
          lane,
          y: -48,
          speed: speedFactor * (0.58 + Math.random() * 0.16),
          color: livery.color,
          accent: livery.accent,
          passed: false,
        });
        g.spawnTimer = Math.max(460, 920 - g.overtakes * 16);
      }

      // Spawn DRS boost pads
      g.boostTimer -= dt;
      if (g.boostTimer <= 0) {
        g.boosts.push({
          lane: Math.floor(Math.random() * LANE_COUNT),
          y: -30,
          collected: false,
        });
        g.boostTimer = 3400 + Math.random() * 1800;
      }

      const playerY = CANVAS_H - 58;

      // Update boosts
      for (const boost of g.boosts) {
        boost.y += dt * speedFactor;
        if (!boost.collected && Math.abs(boost.y - playerY) < 28 && Math.abs(laneCenterX(boost.lane) - g.playerX) < 26) {
          boost.collected = true;
          g.drsUntil = now + 2600;
          g.score += 150;
          setScore(g.score);
          setStatusBanner('DRS OPEN! +150 PTS • TOP SPEED BOOST');
        }
      }
      g.boosts = g.boosts.filter((b) => b.y < CANVAS_H + 50 && !b.collected);

      // Update rivals & check overtakes / collisions
      let crashedOut = false;
      for (const rival of g.rivals) {
        rival.y += dt * (speedFactor - rival.speed * 0.35);
        const rx = laneCenterX(rival.lane);

        if (!rival.passed && rival.y > playerY + 34) {
          rival.passed = true;
          g.overtakes += 1;
          g.score += drsActive ? 140 : 100;
          const nextPos = Math.max(1, 20 - Math.floor(g.overtakes / 2));
          setOvertakes(g.overtakes);
          setScore(g.score);
          setPosition(nextPos);
        }

        if (now > g.invulnUntil && Math.abs(rival.y - playerY) < 42 && Math.abs(rx - g.playerX) < 28) {
          rival.y = CANVAS_H + 100;
          g.lives -= 1;
          setLives(g.lives);
          if (g.lives <= 0) {
            crashedOut = true;
          } else {
            g.invulnUntil = now + 1500;
            setStatusBanner('FRONT WING DAMAGE! 1 LIFE LEFT — KEEP IT CLEAN');
          }
        }
      }
      g.rivals = g.rivals.filter((r) => r.y < CANVAS_H + 70);

      // Draw Asphalt & Kerbs
      ctx.fillStyle = '#090B10';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = '#151922';
      ctx.fillRect(ROAD_LEFT, 0, ROAD_W, CANVAS_H);

      // Red & white FIA kerbs
      for (let y = -44 + g.scrollY; y < CANVAS_H + 44; y += 44) {
        ctx.fillStyle = '#E10600';
        ctx.fillRect(ROAD_LEFT - 10, y, 10, 22);
        ctx.fillRect(ROAD_LEFT + ROAD_W, y, 10, 22);
        ctx.fillStyle = '#E5E7EB';
        ctx.fillRect(ROAD_LEFT - 10, y + 22, 10, 22);
        ctx.fillRect(ROAD_LEFT + ROAD_W, y + 22, 10, 22);
      }

      // Lane dividers
      ctx.strokeStyle = 'rgba(255,255,255,0.18)';
      ctx.lineWidth = 2;
      ctx.setLineDash([20, 24]);
      ctx.lineDashOffset = -g.scrollY;
      for (let l = 1; l < LANE_COUNT; l++) {
        const lx = ROAD_LEFT + l * LANE_W;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, CANVAS_H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw DRS boosts
      for (const boost of g.boosts) {
        const bx = laneCenterX(boost.lane);
        ctx.fillStyle = 'rgba(0, 240, 255, 0.22)';
        ctx.strokeStyle = '#00F0FF';
        ctx.lineWidth = 1.5;
        ctx.fillRect(bx - 18, boost.y - 12, 36, 24);
        ctx.strokeRect(bx - 18, boost.y - 12, 36, 24);
        ctx.fillStyle = '#00F0FF';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('DRS', bx, boost.y + 4);
      }

      // Draw rival F1 cars
      for (const rival of g.rivals) {
        drawTopDownF1Car(
          ctx,
          laneCenterX(rival.lane),
          rival.y,
          rival.color,
          rival.accent,
          false,
        );
      }

      // Draw player F1 car (blink briefly when invulnerable)
      const blinkHide = now < g.invulnUntil && Math.floor(now / 90) % 2 === 0;
      if (!blinkHide) {
        drawTopDownF1Car(
          ctx,
          g.playerX,
          playerY,
          playerBody,
          playerAccent,
          true,
          drsActive,
        );
      }

      if (crashedOut) {
        setPhase('finished');
        setStatusBanner('CHECKERED FLAG // RACE OVER');
        if (g.score > bestScore) {
          setBestScore(g.score);
          localStorage.setItem('nour_f1_best_score', String(g.score));
        }
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, driverChoice, bestScore]);

  const activeDriver =
    driverChoice === 'sainz'
      ? { name: 'Carlos Sainz', number: '55' }
      : { name: 'Lewis Hamilton', number: '44' };

  return (
    <section id="game" className="border-b border-white/10 bg-[#0B0D12] bg-telemetry-grid py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#00F0FF]">
              SECTOR 06 // INTERACTIVE PADDOCK ARCADE
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase italic tracking-tight text-white sm:text-4xl">
              Lights Out GP — Reaction & Overtake Game
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 font-mono text-xs">
            <div className="rounded border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-3 py-1.5 text-[#00F0FF]">
              PB SCORE: <strong>{bestScore}</strong>
            </div>
            <div className="rounded border border-[#E10600]/40 bg-[#E10600]/10 px-3 py-1.5 text-[#ff6259]">
              BEST REACTION: <strong>{bestReaction ? `${bestReaction} ms` : '--'}</strong>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left Console: Driver Picker, FIA Start Lights, Telemetry */}
          <div className="flex flex-col justify-between gap-4 rounded-xl border border-white/12 bg-[#111318] p-5 lg:col-span-5">
            <div>
              <div className="mb-3 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                <span className="flex items-center gap-1.5 text-[#E10600]">
                  <Gamepad2 className="h-3.5 w-3.5" />
                  1. PICK YOUR CAR
                </span>
                <span>FERRARI SPEC</span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(
                  [
                    { id: 'sainz', name: 'Carlos Sainz', num: '55' },
                    { id: 'hamilton', name: 'Lewis Hamilton', num: '44' },
                  ] as const
                ).map((d) => {
                  const selected = driverChoice === d.id;
                  return (
                    <button
                      key={d.id}
                      type="button"
                      disabled={phase === 'lights' || phase === 'racing'}
                      onClick={() => setDriverChoice(d.id)}
                      className={`rounded-lg border p-3 text-left transition disabled:opacity-60 ${
                        selected
                          ? 'border-[#E10600] bg-[#E10600]/15'
                          : 'border-white/10 bg-[#0A0B0E] hover:border-white/25'
                      }`}
                    >
                      <div className="flex items-center justify-between font-display text-sm font-bold uppercase text-white">
                        <span>{d.name.split(' ')[1]}</span>
                        <span className="text-[#E10600]">#{d.num}</span>
                      </div>
                      <div className="mt-1">
                        <F1CarVisual
                          compact
                          number={d.num}
                          driverName={d.name}
                          livery={{
                            body: '#DC0000',
                            secondary: d.num === '44' ? '#00F0FF' : '#FFFFFF',
                            wing: '#14161B',
                            helmet: d.num === '44' ? '#FACC15' : '#FFFFFF',
                            tyreRing: '#E10600',
                          }}
                        />
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* FIA 5-Red-Light Start Gantry */}
              <div className="mt-5 rounded-lg border border-white/12 bg-[#090B10] p-4">
                <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                  <span>FIA START GANTRY</span>
                  <span className="text-[#00F0FF]">
                    {reactionMs ? `${reactionMs} MS LAUNCH` : '5-LIGHT SEQUENCE'}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-2.5">
                  {[1, 2, 3, 4, 5].map((pod) => {
                    const isLit = phase === 'lights' && litLights >= pod;
                    return (
                      <div
                        key={pod}
                        className="flex flex-col items-center gap-1.5 rounded border border-white/10 bg-[#12151E] py-2"
                      >
                        <span
                          className={`h-3.5 w-3.5 rounded-full transition ${
                            isLit
                              ? 'bg-[#E10600] shadow-[0_0_12px_#E10600]'
                              : 'bg-zinc-800'
                          }`}
                        />
                        <span
                          className={`h-3.5 w-3.5 rounded-full transition ${
                            isLit
                              ? 'bg-[#E10600] shadow-[0_0_12px_#E10600]'
                              : 'bg-zinc-800'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Live HUD Readouts */}
              <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4 lg:grid-cols-2">
                <div className="rounded border border-white/10 bg-[#0A0B0E] p-3">
                  <div className="font-mono text-[10px] text-zinc-400">POSITION</div>
                  <div className="font-display text-2xl font-black italic text-[#00F0FF]">
                    P{position}
                  </div>
                </div>
                <div className="rounded border border-white/10 bg-[#0A0B0E] p-3">
                  <div className="font-mono text-[10px] text-zinc-400">SCORE</div>
                  <div className="font-display text-2xl font-black italic text-white">
                    {score}
                  </div>
                </div>
                <div className="rounded border border-white/10 bg-[#0A0B0E] p-3">
                  <div className="font-mono text-[10px] text-zinc-400">OVERTAKES</div>
                  <div className="font-display text-2xl font-black italic text-white">
                    {overtakes}
                  </div>
                </div>
                <div className="rounded border border-white/10 bg-[#0A0B0E] p-3">
                  <div className="font-mono text-[10px] text-zinc-400">WING LIVES</div>
                  <div className="font-display text-2xl font-black italic text-[#E10600]">
                    {'● '.repeat(Math.max(0, lives)) || 'DNF'}
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <div className="rounded border border-white/10 bg-black/40 px-3 py-2 font-mono text-[11px] text-zinc-300">
                {statusBanner}
              </div>

              {phase === 'lights' ? (
                <button
                  type="button"
                  onClick={handleLaunchAction}
                  className="flex w-full items-center justify-center gap-2 rounded bg-[#00F0FF] px-4 py-3 font-display text-base font-black uppercase tracking-wider text-[#0A0B0E] shadow-[0_0_20px_rgba(0,240,255,0.4)] transition hover:bg-[#52f5ff]"
                >
                  <Zap className="h-4 w-4" />
                  <span>LAUNCH CAR (OR SPACE)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startLightsSequence}
                  className="flex w-full items-center justify-center gap-2 rounded bg-[#E10600] px-4 py-3 font-display text-base font-black uppercase tracking-wider text-white shadow-[0_0_22px_rgba(225,6,0,0.35)] transition hover:bg-[#ff1b14]"
                >
                  {phase === 'idle' ? (
                    <Flag className="h-4 w-4" />
                  ) : (
                    <RotateCcw className="h-4 w-4" />
                  )}
                  <span>
                    {phase === 'idle'
                      ? `START RACE AS #${activeDriver.number}`
                      : 'RACE AGAIN'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Right Track Canvas + Touch Controls */}
          <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#090B10] p-4 lg:col-span-7">
            <div className="mb-3 flex items-center justify-between font-mono text-xs text-zinc-400">
              <span className="flex items-center gap-2 text-zinc-200">
                <Trophy className="h-3.5 w-3.5 text-[#00F0FF]" />
                <span>DRIVER: {activeDriver.name.toUpperCase()} #{activeDriver.number}</span>
              </span>
              <span className="text-[#00F0FF]">{speedKmh} KM/H</span>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden rounded-lg border border-white/10 bg-[#0A0B0E]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="block h-auto w-full max-w-[480px]"
              />

              {phase !== 'racing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A0B0E]/82 p-6 text-center backdrop-blur-[2px]">
                  <div className="w-48">
                    <F1CarVisual
                      number={activeDriver.number}
                      driverName={activeDriver.name}
                      livery={{
                        body: '#DC0000',
                        secondary: activeDriver.number === '44' ? '#00F0FF' : '#FFFFFF',
                        wing: '#14161B',
                        helmet: activeDriver.number === '44' ? '#FACC15' : '#FFFFFF',
                        tyreRing: '#E10600',
                      }}
                    />
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-black uppercase italic text-white">
                    {phase === 'jumpstart'
                      ? 'Jump Start Penalty!'
                      : phase === 'finished'
                        ? `Finished P${position} • ${score} PTS`
                        : 'Ready on the Grid'}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-300">
                    Nail the 5-light start (&lt; 280 ms for instant DRS), steer across lanes with{' '}
                    <strong className="text-[#00F0FF]">← / →</strong> or the buttons below, hit{' '}
                    <strong className="text-[#00F0FF]">DRS</strong> pads, and overtake rivals to climb from P20 to P1.
                  </p>
                </div>
              )}
            </div>

            {/* Mobile / Mouse Steering Controls */}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={phase !== 'racing'}
                onClick={() => steerLane(-1)}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] py-2.5 font-mono text-xs font-bold text-white transition hover:border-[#00F0FF]/50 active:scale-[0.99] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4 text-[#00F0FF]" />
                <span>STEER LEFT (←)</span>
              </button>
              <button
                type="button"
                disabled={phase !== 'racing'}
                onClick={() => steerLane(1)}
                className="flex items-center justify-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] py-2.5 font-mono text-xs font-bold text-white transition hover:border-[#00F0FF]/50 active:scale-[0.99] disabled:opacity-40"
              >
                <span>STEER RIGHT (→)</span>
                <ArrowRight className="h-4 w-4 text-[#00F0FF]" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
