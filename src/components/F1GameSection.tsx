import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Flag,
  Gamepad2,
  Heart,
  RotateCcw,
  Sparkles,
  Trophy,
  Wrench,
  Zap,
} from 'lucide-react';
import { soundEngine } from '../utils/soundEngine';
import { F1CarVisual } from './F1CarVisual';
import { PitStopGame } from './PitStopGame';

type GamePhase = 'idle' | 'lights' | 'racing' | 'jumpstart' | 'finished';

interface GridDriver {
  code: string;
  name: string;
  number: string;
  nickname: string;
  body: string;
  accent: string;
  helmet: string;
  basePace: number;
}

const F1_GRID: readonly GridDriver[] = [
  { code: 'SAI', name: 'Carlos Sainz', number: '55', nickname: 'Smooth Chilli 🌶️', body: '#E10600', accent: '#FFFFFF', helmet: '#FFFFFF', basePace: 0.96 },
  { code: 'HAM', name: 'Lewis Hamilton', number: '44', nickname: 'Hammer Time ⚡', body: '#DC0000', accent: '#00F0FF', helmet: '#FACC15', basePace: 0.97 },
  { code: 'LEC', name: 'Charles Leclerc', number: '16', nickname: 'Monza Prince 👑', body: '#C80000', accent: '#FACC15', helmet: '#FFFFFF', basePace: 0.98 },
  { code: 'NOR', name: 'Lando Norris', number: '4', nickname: 'Papaya Spark 🧡', body: '#FF8000', accent: '#181A20', helmet: '#D9F99D', basePace: 0.98 },
  { code: 'VER', name: 'Max Verstappen', number: '1', nickname: 'Lion Pace 🦁', body: '#1E2C6B', accent: '#E10600', helmet: '#FACC15', basePace: 0.99 },
  { code: 'PIA', name: 'Oscar Piastri', number: '81', nickname: 'Iceman Jr 🧊', body: '#FF8A1F', accent: '#00F0FF', helmet: '#F3F4F6', basePace: 0.95 },
  { code: 'RUS', name: 'George Russell', number: '63', nickname: 'Mr Saturday ✨', body: '#262D38', accent: '#00D2BE', helmet: '#00F0FF', basePace: 0.94 },
  { code: 'ANT', name: 'Kimi Antonelli', number: '12', nickname: 'Rookie Rocket 🚀', body: '#1E242D', accent: '#A7F3D0', helmet: '#F472B6', basePace: 0.92 },
  { code: 'ALO', name: 'Fernando Alonso', number: '14', nickname: 'El Plan 😎', body: '#006F62', accent: '#CEDC00', helmet: '#60A5FA', basePace: 0.93 },
  { code: 'ALB', name: 'Alex Albon', number: '23', nickname: 'Paddock Bestie 🐼', body: '#005AFF', accent: '#F9A8D4', helmet: '#FFFFFF', basePace: 0.91 },
];

interface RivalCar {
  driver: GridDriver;
  lane: number;
  y: number;
  speed: number;
  passed: boolean;
}

interface CutePickup {
  kind: 'drs' | 'heart';
  lane: number;
  y: number;
  collected: boolean;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  size: number;
}

interface StandingsEntry {
  code: string;
  name: string;
  number: string;
  body: string;
  progress: number;
  isPlayer: boolean;
}

interface F1GameSectionProps {
  onGameplayActiveChange?: (active: boolean) => void;
}

const LANE_COUNT = 3;
const CANVAS_W = 460;
const CANVAS_H = 340;
const ROAD_LEFT = 54;
const ROAD_W = CANVAS_W - ROAD_LEFT * 2;
const LANE_W = ROAD_W / LANE_COUNT;
const RACE_TARGET_DISTANCE = 100;

function laneCenterX(lane: number): number {
  return ROAD_LEFT + lane * LANE_W + LANE_W / 2;
}

function drawCuteF1Car(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  driver: GridDriver,
  isPlayer: boolean,
  drsActive = false,
) {
  ctx.save();
  ctx.translate(x, y);

  if (drsActive) {
    ctx.shadowColor = '#00F0FF';
    ctx.shadowBlur = 18;
  }

  // Cute rounded tyres
  ctx.fillStyle = '#12151C';
  ctx.beginPath();
  ctx.roundRect(-20, -21, 7, 13, 3);
  ctx.roundRect(13, -21, 7, 13, 3);
  ctx.roundRect(-21, 7, 8, 15, 3);
  ctx.roundRect(13, 7, 8, 15, 3);
  ctx.fill();

  // Cute front wing
  ctx.fillStyle = driver.accent;
  ctx.beginPath();
  ctx.roundRect(-20, -30, 40, 7, 3.5);
  ctx.fill();

  // Chibi rounded F1 body
  ctx.fillStyle = driver.body;
  ctx.beginPath();
  ctx.roundRect(-13, -26, 26, 46, 10);
  ctx.fill();

  // Racing stripe
  ctx.fillStyle = driver.accent;
  ctx.beginPath();
  ctx.roundRect(-3.5, -24, 7, 38, 3);
  ctx.fill();

  // Cute helmet & visor shine
  ctx.fillStyle = '#0A0B0E';
  ctx.beginPath();
  ctx.arc(0, -1, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = driver.helmet;
  ctx.beginPath();
  ctx.arc(0, -1, 5.8, 0, Math.PI * 2);
  ctx.fill();

  // Cute visor gleam
  ctx.fillStyle = '#00F0FF';
  ctx.beginPath();
  ctx.roundRect(-3.8, -3.5, 7.6, 2.8, 1.4);
  ctx.fill();

  // Rear wing
  ctx.fillStyle = isPlayer ? '#F472B6' : '#14161B';
  ctx.beginPath();
  ctx.roundRect(-16, 19, 32, 6, 3);
  ctx.fill();

  // Driver tag badge
  ctx.shadowBlur = 0;
  ctx.fillStyle = isPlayer ? '#E10600' : 'rgba(10, 11, 14, 0.85)';
  ctx.beginPath();
  ctx.roundRect(-21, 28, 42, 14, 7);
  ctx.fill();
  ctx.strokeStyle = isPlayer ? '#00F0FF' : 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 9px JetBrains Mono, monospace';
  ctx.textAlign = 'center';
  ctx.fillText(`${driver.code} #${driver.number}`, 0, 38);

  ctx.restore();
}

export function F1GameSection({ onGameplayActiveChange }: F1GameSectionProps) {
  const [arcadeTab, setArcadeTab] = useState<'gp' | 'pitstop'>('gp');
  const [selectedCode, setSelectedCode] = useState<string>('SAI');
  const [phase, setPhase] = useState<GamePhase>('idle');
  const [litLights, setLitLights] = useState(0);
  const [reactionMs, setReactionMs] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [overtakes, setOvertakes] = useState(0);
  const [racePct, setRacePct] = useState(0);
  const [speedKmh, setSpeedKmh] = useState(290);
  const [standings, setStandings] = useState<StandingsEntry[]>(() =>
    F1_GRID.map((d, idx) => ({
      code: d.code,
      name: d.name,
      number: d.number,
      body: d.body,
      progress: 0,
      isPlayer: idx === 0,
    })),
  );
  const [bestScore, setBestScore] = useState<number>(() => {
    const saved = Number(localStorage.getItem('nour_f1_best_score') ?? '0');
    return Number.isFinite(saved) ? saved : 0;
  });
  const [statusBanner, setStatusBanner] = useState('PICK YOUR DRIVER & RACE THE WHOLE F1 GRID 💖');

  const playerDriver = F1_GRID.find((d) => d.code === selectedCode) ?? F1_GRID[0];

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lightsGoAtRef = useRef<number | null>(null);
  const timersRef = useRef<number[]>([]);
  const rafRef = useRef<number | null>(null);

  const gameRef = useRef({
    targetLane: 1,
    playerX: laneCenterX(1),
    rivals: [] as RivalCar[],
    pickups: [] as CutePickup[],
    confetti: [] as ConfettiPiece[],
    progressByCode: {} as Record<string, number>,
    scrollY: 0,
    score: 0,
    overtakes: 0,
    drsUntil: 0,
    bonkUntil: 0,
    lastFrame: 0,
    spawnTimer: 0,
    pickupTimer: 0,
    rivalCursor: 0,
  });

  const clearScheduledTimers = useCallback(() => {
    for (const id of timersRef.current) {
      window.clearTimeout(id);
    }
    timersRef.current = [];
  }, []);

  useEffect(() => {
    onGameplayActiveChange?.(phase === 'lights' || phase === 'racing');
    if (phase !== 'racing') {
      soundEngine.stopEngine();
    }
    return () => {
      onGameplayActiveChange?.(false);
    };
  }, [phase, onGameplayActiveChange]);

  useEffect(() => {
    return () => {
      clearScheduledTimers();
      soundEngine.stopEngine();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [clearScheduledTimers]);

  const startLightsSequence = useCallback(() => {
    clearScheduledTimers();
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    soundEngine.stopEngine();

    lightsGoAtRef.current = null;
    setLitLights(0);
    setReactionMs(null);
    setScore(0);
    setOvertakes(0);
    setRacePct(0);
    setSpeedKmh(290);
    setStatusBanner('WATCH THE 5 RED LIGHTS... WAIT FOR LIGHTS OUT!');
    setPhase('lights');

    for (let i = 1; i <= 5; i++) {
      const id = window.setTimeout(() => {
        setLitLights(i);
        soundEngine.playStartLightBeep(i);
      }, i * 480);
      timersRef.current.push(id);
    }

    const randomHold = 650 + Math.floor(Math.random() * 1300);
    const goId = window.setTimeout(() => {
      setLitLights(0);
      lightsGoAtRef.current = performance.now();
      soundEngine.playLightsOut();
      setStatusBanner('LIGHTS OUT! TAP LAUNCH OR PRESS SPACE! 🏁');
    }, 5 * 480 + randomHold);
    timersRef.current.push(goId);
  }, [clearScheduledTimers]);

  const beginRacing = useCallback(
    (launchBonusDrs: boolean, reaction: number) => {
      const now = performance.now();
      const progressByCode: Record<string, number> = {};
      F1_GRID.forEach((d, idx) => {
        // Staggered starting grid!
        progressByCode[d.code] = d.code === playerDriver.code ? 2 : 3 + (F1_GRID.length - idx) * 0.6;
      });

      gameRef.current = {
        targetLane: 1,
        playerX: laneCenterX(1),
        rivals: [],
        pickups: [],
        confetti: [],
        progressByCode,
        scrollY: 0,
        score: launchBonusDrs ? 250 : 50,
        overtakes: 0,
        drsUntil: launchBonusDrs ? now + 2800 : 0,
        bonkUntil: 0,
        lastFrame: now,
        spawnTimer: 450,
        pickupTimer: 1800,
        rivalCursor: 0,
      };
      setScore(launchBonusDrs ? 250 : 50);
      setStatusBanner(
        launchBonusDrs
          ? `MEGA LAUNCH (${reaction} ms)! ✨ DRS BOOST ACTIVE!`
          : `AWAY WE GO (${reaction} ms)! PASS ALL F1 RIVALS! 🏎️`,
      );
      soundEngine.startEngine();
      setPhase('racing');
    },
    [playerDriver.code],
  );

  const handleLaunchAction = useCallback(() => {
    if (phase !== 'lights') return;
    if (lightsGoAtRef.current === null) {
      clearScheduledTimers();
      setLitLights(0);
      soundEngine.playBonk();
      setPhase('jumpstart');
      setStatusBanner('OOPS! JUMP START PENALTY (+10s) — TRY AGAIN!');
      return;
    }

    const ms = Math.max(1, Math.round(performance.now() - lightsGoAtRef.current));
    setReactionMs(ms);
    beginRacing(ms <= 290, ms);
  }, [phase, clearScheduledTimers, beginRacing]);

  const steerLane = useCallback(
    (delta: -1 | 1) => {
      if (phase !== 'racing') return;
      soundEngine.playClick();
      gameRef.current.targetLane = Math.max(
        0,
        Math.min(LANE_COUNT - 1, gameRef.current.targetLane + delta),
      );
    },
    [phase],
  );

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

  // Main 60 FPS All-Driver Race Loop
  useEffect(() => {
    if (phase !== 'racing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rivalPool = F1_GRID.filter((d) => d.code !== playerDriver.code);

    const step = (now: number) => {
      const g = gameRef.current;
      const dt = Math.min(48, now - g.lastFrame);
      g.lastFrame = now;

      const drsActive = now < g.drsUntil;
      const bonked = now < g.bonkUntil;
      const paceMultiplier = bonked ? 0.58 : drsActive ? 1.42 : 1.05;
      const speedFactor = 0.34 * paceMultiplier;
      const kmh = Math.round(260 + paceMultiplier * 65);
      setSpeedKmh(kmh);
      soundEngine.updateEnginePitch(kmh);

      // Advance player & all AI F1 drivers along the 3-lap Grand Prix
      g.progressByCode[playerDriver.code] = Math.min(
        RACE_TARGET_DISTANCE,
        (g.progressByCode[playerDriver.code] ?? 0) + (dt / 1000) * 3.35 * paceMultiplier,
      );

      for (const rival of rivalPool) {
        const jitter = 0.96 + Math.sin(now * 0.002 + Number(rival.number)) * 0.05;
        g.progressByCode[rival.code] = Math.min(
          RACE_TARGET_DISTANCE,
          (g.progressByCode[rival.code] ?? 0) + (dt / 1000) * 3.0 * rival.basePace * jitter,
        );
      }

      const currentPct = Math.round(g.progressByCode[playerDriver.code] ?? 0);
      setRacePct(currentPct);

      // Smooth steering
      const targetX = laneCenterX(g.targetLane);
      g.playerX += (targetX - g.playerX) * Math.min(1, dt * 0.02);
      g.scrollY = (g.scrollY + dt * speedFactor * 1.35) % 44;

      // Spawn named F1 rival cars
      g.spawnTimer -= dt;
      if (g.spawnTimer <= 0) {
        const rivalDriver = rivalPool[g.rivalCursor % rivalPool.length];
        g.rivalCursor += 1;
        g.rivals.push({
          driver: rivalDriver,
          lane: Math.floor(Math.random() * LANE_COUNT),
          y: -52,
          speed: speedFactor * (0.55 + Math.random() * 0.14),
          passed: false,
        });
        g.spawnTimer = 720;
      }

      // Spawn cute DRS / Heart pickups
      g.pickupTimer -= dt;
      if (g.pickupTimer <= 0) {
        g.pickups.push({
          kind: Math.random() > 0.45 ? 'drs' : 'heart',
          lane: Math.floor(Math.random() * LANE_COUNT),
          y: -30,
          collected: false,
        });
        g.pickupTimer = 2400 + Math.random() * 1400;
      }

      const playerY = CANVAS_H - 68;

      // Update pickups
      for (const item of g.pickups) {
        item.y += dt * speedFactor;
        if (
          !item.collected &&
          Math.abs(item.y - playerY) < 28 &&
          Math.abs(laneCenterX(item.lane) - g.playerX) < 28
        ) {
          item.collected = true;
          g.drsUntil = now + 2400;
          g.score += item.kind === 'heart' ? 200 : 150;
          setScore(g.score);
          soundEngine.playBoost();
          setStatusBanner(
            item.kind === 'heart'
              ? 'PADDOCK HEART TURBO! +200 PTS 💖'
              : 'DRS SPARKLE BOOST! +150 PTS ⚡',
          );
        }
      }
      g.pickups = g.pickups.filter((p) => p.y < CANVAS_H + 50 && !p.collected);

      // Update rivals
      for (const rival of g.rivals) {
        rival.y += dt * (speedFactor - rival.speed * 0.35);
        const rx = laneCenterX(rival.lane);

        if (!rival.passed && rival.y > playerY + 34) {
          rival.passed = true;
          g.overtakes += 1;
          g.score += 120;
          setOvertakes(g.overtakes);
          setScore(g.score);
          soundEngine.playOvertake();
          setStatusBanner(`PASSED ${rival.driver.code} #${rival.driver.number}! ${rival.driver.nickname}`);
        }

        if (
          !bonked &&
          Math.abs(rival.y - playerY) < 40 &&
          Math.abs(rx - g.playerX) < 28
        ) {
          rival.y = CANVAS_H + 120;
          g.bonkUntil = now + 1100;
          g.drsUntil = 0;
          soundEngine.playBonk();
          setStatusBanner(`BOOPED ${rival.driver.code}! QUICK RECOVERY... 😅`);
        }
      }
      g.rivals = g.rivals.filter((r) => r.y < CANVAS_H + 80);

      // Compute live race standings across all 10 F1 drivers
      const sortedStandings: StandingsEntry[] = F1_GRID.map((d) => ({
        code: d.code,
        name: d.name,
        number: d.number,
        body: d.body,
        progress: g.progressByCode[d.code] ?? 0,
        isPlayer: d.code === playerDriver.code,
      })).sort((a, b) => b.progress - a.progress);
      setStandings(sortedStandings);

      // Draw Cute Track
      ctx.fillStyle = '#090B10';
      ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

      ctx.fillStyle = '#161A25';
      ctx.fillRect(ROAD_LEFT, 0, ROAD_W, CANVAS_H);

      // Pink-Red & White cute FIA kerbs
      for (let y = -44 + g.scrollY; y < CANVAS_H + 44; y += 44) {
        ctx.fillStyle = '#E10600';
        ctx.fillRect(ROAD_LEFT - 10, y, 10, 22);
        ctx.fillRect(ROAD_LEFT + ROAD_W, y, 10, 22);
        ctx.fillStyle = '#FDF2F8';
        ctx.fillRect(ROAD_LEFT - 10, y + 22, 10, 22);
        ctx.fillRect(ROAD_LEFT + ROAD_W, y + 22, 10, 22);
      }

      // Lane lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.2)';
      ctx.lineWidth = 2;
      ctx.setLineDash([18, 24]);
      ctx.lineDashOffset = -g.scrollY;
      for (let l = 1; l < LANE_COUNT; l++) {
        const lx = ROAD_LEFT + l * LANE_W;
        ctx.beginPath();
        ctx.moveTo(lx, 0);
        ctx.lineTo(lx, CANVAS_H);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Draw pickups
      for (const item of g.pickups) {
        const px = laneCenterX(item.lane);
        ctx.save();
        ctx.fillStyle = item.kind === 'heart' ? 'rgba(244, 114, 182, 0.24)' : 'rgba(0, 240, 255, 0.22)';
        ctx.strokeStyle = item.kind === 'heart' ? '#F472B6' : '#00F0FF';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.roundRect(px - 20, item.y - 13, 40, 26, 13);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 11px JetBrains Mono, monospace';
        ctx.textAlign = 'center';
        ctx.fillText(item.kind === 'heart' ? '💖 +200' : '⚡ DRS', px, item.y + 4);
        ctx.restore();
      }

      // Draw named rival F1 cars
      for (const rival of g.rivals) {
        drawCuteF1Car(ctx, laneCenterX(rival.lane), rival.y, rival.driver, false);
      }

      // Draw sparkle trail if DRS active
      if (drsActive) {
        ctx.fillStyle = '#00F0FF';
        ctx.beginPath();
        ctx.arc(g.playerX - 8, playerY + 34, 2.5, 0, Math.PI * 2);
        ctx.arc(g.playerX + 8, playerY + 38, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw player car
      const blink = bonked && Math.floor(now / 90) % 2 === 0;
      if (!blink) {
        drawCuteF1Car(ctx, g.playerX, playerY, playerDriver, true, drsActive);
      }

      // Checkered flag finish!
      if (currentPct >= RACE_TARGET_DISTANCE) {
        const finalPos = sortedStandings.findIndex((s) => s.isPlayer) + 1;
        const posBonus = Math.max(0, (11 - finalPos) * 100);
        const finalScore = g.score + posBonus;
        setScore(finalScore);
        if (finalScore > bestScore) {
          setBestScore(finalScore);
          localStorage.setItem('nour_f1_best_score', String(finalScore));
        }
        soundEngine.stopEngine();
        if (finalPos <= 3) {
          soundEngine.playVictoryFanfare();
        } else {
          soundEngine.playLightsOut();
        }
        setStatusBanner(
          finalPos === 1
            ? `P1 VICTORY!! CHAMPION OF THE GRID! 🏆💖`
            : `FINISHED P${finalPos} / 10! (+${posBonus} FINISH BONUS) 🏁`,
        );
        setPhase('finished');
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [phase, playerDriver, bestScore]);

  const playerPosition = standings.findIndex((s) => s.isPlayer) + 1;

  return (
    <section id="game" className="border-b border-white/10 bg-[#0E1020] bg-telemetry-grid py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-6 flex flex-col justify-between gap-4 border-b border-white/10 pb-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-pink-400">
              <Sparkles className="h-3.5 w-3.5 text-[#FF8A00]" />
              <span>SECTOR 06 // DOUBLE F1 ARCADE ZONE</span>
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase italic tracking-tight text-white sm:text-4xl">
              {arcadeTab === 'gp'
                ? 'Lights Out GP — Full Grid Race'
                : 'Pit Stop Blitz — 2.0s Reflex Challenge'}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <div className="inline-flex rounded-xl border border-white/15 bg-[#151830] p-1">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setArcadeTab('gp');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition ${
                  arcadeTab === 'gp'
                    ? 'bg-gradient-to-r from-[#FF1E42] to-[#FF3E9D] text-white'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Gamepad2 className="h-3.5 w-3.5" />
                <span>10-DRIVER GP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  setArcadeTab('pitstop');
                }}
                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-bold transition ${
                  arcadeTab === 'pitstop'
                    ? 'bg-gradient-to-r from-[#FF8A00] to-[#FF3E9D] text-white'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Wrench className="h-3.5 w-3.5" />
                <span>PIT STOP BLITZ</span>
              </button>
            </div>
          </div>
        </div>

        {arcadeTab === 'pitstop' ? (
          <PitStopGame />
        ) : (
          <>
            <div className="mb-4 flex flex-wrap items-center gap-2.5 font-mono text-xs">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-pink-400/40 bg-pink-500/15 px-3 py-1 text-pink-200">
                <Heart className="h-3.5 w-3.5" />
                PB: <strong>{bestScore} PTS</strong>
              </span>
              <span className="rounded-full border border-[#00F0FF]/40 bg-[#00F0FF]/15 px-3 py-1 text-[#00F0FF]">
                LAP: <strong>{Math.min(3, Math.floor(racePct / 34) + 1)} / 3</strong>
              </span>
            </div>

        {/* Cute 10-Driver Grid Selector */}
        <div className="mb-6 rounded-2xl border border-white/12 bg-[#111318] p-4">
          <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-zinc-400">
            <span>CHOOSE YOUR DRIVER (RACING ALL 10 F1 DRIVERS)</span>
            <span className="text-pink-300">{playerDriver.nickname}</span>
          </div>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-5 lg:grid-cols-10">
            {F1_GRID.map((d) => {
              const selected = d.code === selectedCode;
              return (
                <button
                  key={d.code}
                  type="button"
                  disabled={phase === 'lights' || phase === 'racing'}
                  onClick={() => {
                    soundEngine.playClick();
                    setSelectedCode(d.code);
                  }}
                  className={`rounded-xl border px-2.5 py-2 text-center transition disabled:opacity-60 ${
                    selected
                      ? 'border-pink-400 bg-[#E10600]/20 shadow-[0_0_14px_rgba(244,114,182,0.25)]'
                      : 'border-white/10 bg-[#0A0B0E] hover:border-white/25'
                  }`}
                >
                  <div className="font-mono text-xs font-bold text-white">
                    {d.code} <span className="text-[#00F0FF]">#{d.number}</span>
                  </div>
                  <div
                    className="mx-auto mt-1.5 h-1.5 w-8 rounded-full"
                    style={{ backgroundColor: d.body }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Start Lights, Controls, Mini Live Standings */}
          <div className="flex flex-col justify-between gap-4 rounded-2xl border border-white/12 bg-[#111318] p-5 lg:col-span-5">
            {/* FIA 5-Red-Light Start Gantry */}
            <div className="rounded-xl border border-white/12 bg-[#090B10] p-4">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                <span>FIA START LIGHTS</span>
                <span className="text-[#00F0FF]">
                  {reactionMs ? `${reactionMs} MS LAUNCH` : '5-LIGHT SEQUENCE'}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-2">
                {[1, 2, 3, 4, 5].map((pod) => {
                  const isLit = phase === 'lights' && litLights >= pod;
                  return (
                    <div
                      key={pod}
                      className="flex flex-col items-center gap-1.5 rounded-lg border border-white/10 bg-[#12151E] py-2"
                    >
                      <span
                        className={`h-3.5 w-3.5 rounded-full transition ${
                          isLit ? 'bg-[#E10600] shadow-[0_0_12px_#E10600]' : 'bg-zinc-800'
                        }`}
                      />
                      <span
                        className={`h-3.5 w-3.5 rounded-full transition ${
                          isLit ? 'bg-[#E10600] shadow-[0_0_12px_#E10600]' : 'bg-zinc-800'
                        }`}
                      />
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Live All-Driver Race Standings Tower */}
            <div className="rounded-xl border border-white/10 bg-[#0A0B0E] p-3.5">
              <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                <span className="flex items-center gap-1.5 text-white">
                  <Trophy className="h-3.5 w-3.5 text-amber-400" />
                  LIVE GRID STANDINGS
                </span>
                <span className="text-pink-300">YOU: P{playerPosition}</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                {standings.map((entry, idx) => (
                  <div
                    key={entry.code}
                    className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 ${
                      entry.isPlayer
                        ? 'border-pink-400/70 bg-pink-500/15 text-white'
                        : 'border-white/8 bg-[#111318] text-zinc-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="w-5 text-[10px] text-zinc-400">P{idx + 1}</span>
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: entry.body }}
                      />
                      <span className="font-bold">{entry.code}</span>
                    </div>
                    <span className="text-[10px] text-[#00F0FF]">
                      {Math.round(entry.progress)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Status & Launch/Start Button */}
            <div className="space-y-2.5">
              <div className="rounded-xl border border-pink-400/25 bg-black/40 px-3.5 py-2 font-mono text-[11px] text-pink-200">
                {statusBanner}
              </div>

              {phase === 'lights' ? (
                <button
                  type="button"
                  onClick={handleLaunchAction}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#00F0FF] px-4 py-3 font-display text-base font-black uppercase tracking-wider text-[#0A0B0E] shadow-[0_0_20px_rgba(0,240,255,0.4)] transition hover:bg-[#52f5ff]"
                >
                  <Zap className="h-4 w-4" />
                  <span>LAUNCH CAR (OR SPACE)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={startLightsSequence}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E10600] px-4 py-3 font-display text-base font-black uppercase tracking-wider text-white shadow-[0_0_22px_rgba(225,6,0,0.35)] transition hover:bg-[#ff1b14]"
                >
                  {phase === 'idle' ? <Flag className="h-4 w-4" /> : <RotateCcw className="h-4 w-4" />}
                  <span>
                    {phase === 'idle'
                      ? `RACE AS ${playerDriver.code} #${playerDriver.number}`
                      : 'RACE AGAIN'}
                  </span>
                </button>
              )}
            </div>
          </div>

          {/* Right: Cute Grand Prix Track Canvas */}
          <div className="flex flex-col justify-between rounded-2xl border border-white/12 bg-[#090B10] p-4 lg:col-span-7">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-zinc-300">
              <span>
                {playerDriver.name.toUpperCase()} #{playerDriver.number} •{' '}
                <span className="text-pink-300">{overtakes} OVERTAKES</span>
              </span>
              <div className="flex items-center gap-3">
                <span className="text-white">SCORE: {score}</span>
                <span className="text-[#00F0FF]">{speedKmh} KM/H</span>
              </div>
            </div>

            <div className="relative flex items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-[#0A0B0E]">
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="block h-auto w-full max-w-[460px]"
              />

              {phase !== 'racing' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#0A0B0E]/85 p-6 text-center backdrop-blur-[2px]">
                  <div className="w-44">
                    <F1CarVisual
                      number={playerDriver.number}
                      driverName={playerDriver.name}
                      livery={{
                        body: playerDriver.body,
                        secondary: playerDriver.accent,
                        wing: '#14161B',
                        helmet: playerDriver.helmet,
                        tyreRing: '#E10600',
                      }}
                    />
                  </div>
                  <h3 className="mt-2 font-display text-2xl font-black uppercase italic text-white">
                    {phase === 'jumpstart'
                      ? 'Oops! Jump Start! 😅'
                      : phase === 'finished'
                        ? `Finished P${playerPosition} / 10! 🏆`
                        : `${playerDriver.name} Ready!`}
                  </h3>
                  <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-zinc-300">
                    Race all 10 F1 drivers across 3 laps! Dodge rivals, collect{' '}
                    <strong className="text-pink-300">💖 Hearts</strong> &{' '}
                    <strong className="text-[#00F0FF]">⚡ DRS</strong> sparkles, and steer with{' '}
                    <strong className="text-[#00F0FF]">← / →</strong>.
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={phase !== 'racing'}
                onClick={() => steerLane(-1)}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 font-mono text-xs font-bold text-white transition hover:border-pink-400/50 active:scale-[0.99] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4 text-[#00F0FF]" />
                <span>STEER LEFT (←)</span>
              </button>
              <button
                type="button"
                disabled={phase !== 'racing'}
                onClick={() => steerLane(1)}
                className="flex items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] py-2.5 font-mono text-xs font-bold text-white transition hover:border-pink-400/50 active:scale-[0.99] disabled:opacity-40"
              >
                <span>STEER RIGHT (→)</span>
                <ArrowRight className="h-4 w-4 text-[#00F0FF]" />
              </button>
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    </section>
  );
}
