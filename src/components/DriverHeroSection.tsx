import { useState } from 'react';
import { Activity, Check, ChevronDown, Gamepad2, Gauge, Radio, Share2, Sparkles } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { soundEngine } from '../utils/soundEngine';
import { F1CarVisual } from './F1CarVisual';

const RADIO_CLIPS = [
  {
    id: 'smooth',
    label: '🌶️ Smooth Operator',
    quote: '“Smooth Operatooor! Carlos #55 just out-thought the pit wall again.”',
    tone: 'boost' as const,
  },
  {
    id: 'hammer',
    label: '⚡ Hammer Time',
    quote: '“It’s Hammer Time, Lewis #44 — purple sectors incoming!”',
    tone: 'lights' as const,
  },
  {
    id: 'forza',
    label: '❤️ Forza Ferrari',
    quote: '“We are checking... just kidding, FULL SEND FOR MARANELLO!”',
    tone: 'overtake' as const,
  },
];

interface DriverHeroSectionProps {
  onPlayGame?: () => void;
  onGoToGrid?: () => void;
}

const ACCENT_MAP = {
  red: 'border-l-[#E10600] text-[#E10600]',
  cyan: 'border-l-[#00F0FF] text-[#00F0FF]',
  amber: 'border-l-amber-400 text-amber-400',
  neutral: 'border-l-zinc-400 text-zinc-200',
} as const;

export function DriverHeroSection({ onPlayGame, onGoToGrid }: DriverHeroSectionProps) {
  const { identity, fanTelemetry } = PROFILE;
  const [activeRadio, setActiveRadio] = useState(RADIO_CLIPS[0]);
  const [copiedLink, setCopiedLink] = useState(false);

  const handleRadioClick = (clip: (typeof RADIO_CLIPS)[number]) => {
    setActiveRadio(clip);
    if (clip.tone === 'boost') soundEngine.playBoost();
    else if (clip.tone === 'lights') soundEngine.playLightsOut();
    else soundEngine.playOvertake();
  };

  const handleShareSite = async () => {
    soundEngine.playVictoryFanfare();
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  return (
    <section
      id="intro"
      className="relative overflow-hidden border-b border-white/10 bg-telemetry-grid pt-12 pb-16 sm:pt-16 sm:pb-24"
    >
      {/* Ambient fun neon pit-wall glows */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 -left-24 h-80 w-80 rounded-full bg-[#FF3E9D]/20 blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-24 -right-24 h-80 w-80 rounded-full bg-[#00F0FF]/18 blur-[120px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-1/3 h-64 w-64 rounded-full bg-[#FF8A00]/12 blur-[120px]"
      />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        {/* Top race-control status strip */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4 font-mono text-xs text-zinc-400">
          <div className="flex items-center gap-2.5">
            <span className="inline-block h-2 w-2 rounded-full bg-[#E10600] shadow-[0_0_10px_#E10600]" />
            <span className="font-semibold tracking-widest text-zinc-200">
              {identity.paddockBadge}
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-[11px] uppercase tracking-wider">
            <span className="text-[#00F0FF]">SESSION: PERSONAL IDENTITY</span>
            <span>DRIVER ID: {identity.driverCode}-{identity.number}</span>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          {/* Left column: Headline, origin story, allegiance pills */}
          <div className="lg:col-span-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#E10600]/40 bg-[#E10600]/15 px-3.5 py-1 font-mono text-xs font-semibold uppercase tracking-widest text-[#ff6259]">
              <Sparkles className="h-3.5 w-3.5 text-[#00F0FF]" />
              <span>FORMULA 1 // NOUR&apos;S FEATURED PADDOCK</span>
            </div>

            <h1 className="font-display text-4xl font-black uppercase italic leading-[1.03] tracking-tight text-white sm:text-5xl lg:text-6xl">
              {identity.name}
              <span className="ml-3 inline-block text-[#E10600]">#{identity.number}</span>
            </h1>

            <p className="mt-4 max-w-2xl font-display text-xl font-semibold text-zinc-200 sm:text-2xl">
              {identity.headline}
            </p>

            <p className="mt-3 max-w-2xl text-base leading-relaxed text-zinc-400">
              {identity.subheadline}
            </p>

            {/* Origin story box */}
            <div className="mt-7 rounded-lg border border-white/10 bg-[#111318]/90 p-5">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[11px] uppercase tracking-widest text-[#00F0FF]">
                <span>// PADDOCK ORIGIN STORY</span>
                <span className="text-zinc-500">SECTOR 0</span>
              </div>
              <div className="space-y-3 text-sm leading-relaxed text-zinc-300">
                {identity.originStory.map((para, idx) => (
                  <p key={idx}>{para}</p>
                ))}
              </div>
            </div>

            {/* Allegiance chips */}
            <div className="mt-6 flex flex-wrap gap-2">
              {identity.badges.map((badge) => (
                <span
                  key={badge}
                  className="rounded border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] font-semibold uppercase tracking-wider text-zinc-200"
                >
                  {badge}
                </span>
              ))}
            </div>

            {/* Advertising / Showcase Highlights */}
            <div className="mt-6 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {[
                { label: 'F1 ARCADE', value: '2 GAMES' },
                { label: 'GRID SIZE', value: '10 DRIVERS' },
                { label: 'LIVE DATA', value: 'F1 API' },
                { label: 'COLLABS', value: 'OPEN 📣' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-pink-400/25 bg-[#151830]/80 px-3 py-2 text-center"
                >
                  <div className="font-mono text-[9px] tracking-widest text-pink-300">
                    {item.label}
                  </div>
                  <div className="font-display text-sm font-black uppercase text-white">
                    {item.value}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  soundEngine.playLightsOut();
                  onPlayGame?.();
                }}
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF1E42] via-[#FF3E9D] to-[#FF8A00] px-5 py-2.5 font-display text-sm font-black uppercase tracking-wider text-white shadow-[0_0_26px_rgba(255,62,157,0.45)] transition hover:scale-[1.02]"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>Play 2 F1 Games</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  soundEngine.playClick();
                  onGoToGrid?.();
                }}
                className="inline-flex items-center gap-2 rounded-lg border border-[#00F0FF]/40 bg-[#00F0FF]/10 px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-[#00F0FF] transition hover:bg-[#00F0FF]/20"
              >
                <Gauge className="h-4 w-4" />
                <span>Explore Grid</span>
                <ChevronDown className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => void handleShareSite()}
                className="inline-flex items-center gap-2 rounded-lg border border-pink-400/40 bg-pink-500/10 px-4 py-2.5 font-display text-sm font-bold uppercase tracking-wider text-pink-300 transition hover:bg-pink-500/20"
              >
                {copiedLink ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                <span>{copiedLink ? 'Link Copied! 🏁' : 'Share Site'}</span>
              </button>
            </div>

            {/* Interactive Team Radio Soundboard */}
            <div className="mt-6 rounded-xl border border-white/12 bg-[#111318]/90 p-4">
              <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-[#00F0FF]">
                <span className="flex items-center gap-1.5">
                  <Radio className="h-3.5 w-3.5 animate-pulse text-[#E10600]" />
                  INTERACTIVE TEAM RADIO SOUNDBOARD
                </span>
                <span className="text-zinc-500">TAP TO PLAY</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {RADIO_CLIPS.map((clip) => (
                  <button
                    key={clip.id}
                    type="button"
                    onClick={() => handleRadioClick(clip)}
                    className={`rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                      activeRadio.id === clip.id
                        ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-white'
                        : 'border-white/12 bg-[#0A0B0E] text-zinc-300 hover:border-white/30'
                    }`}
                  >
                    {clip.label}
                  </button>
                ))}
              </div>
              <p className="mt-2.5 font-mono text-xs italic text-zinc-300">{activeRadio.quote}</p>
            </div>
          </div>

          {/* Right column: Driver Telemetry Card #55 */}
          <div className="lg:col-span-5">
            <div className="relative overflow-hidden rounded-xl border border-white/15 bg-carbon-weave p-6 shadow-2xl">
              {/* Top racing stripe */}
              <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-[#E10600] via-[#ff4b45] to-[#00F0FF]" />

              {/* Watermark number */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 right-3 select-none font-display text-[130px] font-black italic leading-none text-white/[0.04]"
              >
                {identity.number}
              </div>

              <div className="relative flex items-start justify-between">
                <div>
                  <span className="font-mono text-[11px] uppercase tracking-widest text-[#00F0FF]">
                    FIA-STYLE FAN TELEMETRY
                  </span>
                  <h2 className="mt-1 font-display text-2xl font-bold uppercase tracking-wide text-white">
                    {identity.name}
                  </h2>
                  <p className="font-mono text-xs text-zinc-400">{identity.handle}</p>
                </div>
                <div className="rounded border border-[#E10600]/60 bg-[#E10600]/20 px-3 py-1.5 text-center">
                  <div className="font-mono text-[9px] uppercase tracking-widest text-zinc-300">
                    CAR NO
                  </div>
                  <div className="font-display text-2xl font-black italic leading-none text-white">
                    #{identity.number}
                  </div>
                </div>
              </div>

              {/* Custom SVG Telemetry Waveform */}
              <div className="mt-5 rounded-lg border border-white/10 bg-[#0A0B0E]/90 p-3">
                <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  <span className="flex items-center gap-1.5 text-zinc-300">
                    <Activity className="h-3 w-3 text-[#00F0FF]" />
                    THROTTLE / SUNDAY HYPE TRACE
                  </span>
                  <span className="text-[#E10600]">LIVE TRACE</span>
                </div>
                <svg
                  viewBox="0 0 320 68"
                  className="h-16 w-full"
                  role="img"
                  aria-label="Simulated pit-wall throttle and telemetry waveform"
                >
                  <defs>
                    <linearGradient id="traceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#00F0FF" />
                      <stop offset="55%" stopColor="#E10600" />
                      <stop offset="100%" stopColor="#00F0FF" />
                    </linearGradient>
                  </defs>
                  {/* Reference horizontal lines */}
                  <line x1="0" y1="18" x2="320" y2="18" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="0" y1="36" x2="320" y2="36" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />
                  <line x1="0" y1="54" x2="320" y2="54" stroke="rgba(255,255,255,0.06)" strokeDasharray="3 3" />

                  {/* Secondary brake/heart trace */}
                  <path
                    d="M 0 56 L 34 56 L 46 28 L 78 52 L 106 52 L 122 20 L 152 54 L 194 54 L 210 24 L 244 52 L 280 52 L 296 34 L 320 50"
                    fill="none"
                    stroke="rgba(225, 6, 0, 0.45)"
                    strokeWidth="1.5"
                  />
                  {/* Primary throttle trace */}
                  <path
                    className="animate-telemetry-pulse"
                    d="M 0 48 L 28 48 L 42 12 L 88 12 L 102 44 L 128 14 L 176 14 L 192 46 L 218 10 L 266 10 L 282 38 L 320 14"
                    fill="none"
                    stroke="url(#traceGrad)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              {/* Nour's #55 F1 Car */}
              <div className="mt-3 rounded-lg border border-white/10 bg-[#0A0B0E]/90 px-3 py-2">
                <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                  <span>CHASSIS // SF-55 NOUR SPEC</span>
                  <span className="text-[#E10600]">PIRELLI SOFT</span>
                </div>
                <F1CarVisual
                  number={identity.number}
                  driverName={identity.name}
                  livery={{
                    body: '#E10600',
                    secondary: '#00F0FF',
                    wing: '#14161B',
                    helmet: '#FFFFFF',
                    tyreRing: '#E10600',
                  }}
                />
              </div>

              {/* 4 Fan Telemetry readouts */}
              <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {fanTelemetry.map((stat) => (
                  <div
                    key={stat.label}
                    className={`rounded border border-white/10 border-l-2 bg-[#0E1016] p-3 ${ACCENT_MAP[stat.accent]}`}
                  >
                    <div className="font-mono text-[10px] uppercase tracking-wider text-zinc-400">
                      {stat.label}
                    </div>
                    <div className="mt-1 flex items-baseline gap-1.5">
                      <span className="font-display text-2xl font-black tracking-tight text-white">
                        {stat.value}
                      </span>
                      {stat.unit && (
                        <span className="font-mono text-[11px] font-semibold">
                          {stat.unit}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-xs leading-snug text-zinc-400">{stat.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
