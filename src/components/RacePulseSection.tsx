import { useEffect, useState } from 'react';
import { Calendar, Check, ExternalLink, Megaphone, RefreshCw, Share2, Timer, Trophy, Wifi, WifiOff } from 'lucide-react';
import { getTeamLivery } from '../data/liveries';
import { PROFILE } from '../data/profile';
import { loadF1LiveData, type F1LiveBundle } from '../services/f1Api';
import { soundEngine } from '../utils/soundEngine';
import { F1CarVisual } from './F1CarVisual';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
  isLiveOrFinished: boolean;
}

function computeCountdown(iso: string): CountdownParts {
  const diff = new Date(iso).getTime() - Date.now();
  if (Number.isNaN(diff) || diff <= 0) {
    return { days: '00', hours: '00', minutes: '00', seconds: '00', isLiveOrFinished: true };
  }
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    days: pad(days),
    hours: pad(hours),
    minutes: pad(minutes),
    seconds: pad(seconds),
    isLiveOrFinished: false,
  };
}

function isPersonalFavorite(name: string): boolean {
  const lower = name.toLowerCase();
  return lower.includes('ferrari') || lower.includes('sainz') || lower.includes('hamilton');
}

export function RacePulseSection() {
  const [bundle, setBundle] = useState<F1LiveBundle | null>(null);
  const [loading, setLoading] = useState(true);
  const [copiedPromo, setCopiedPromo] = useState(false);
  const [activeTab, setActiveTab] = useState<'drivers' | 'constructors'>('drivers');
  const [countdown, setCountdown] = useState<CountdownParts>({
    days: '--',
    hours: '--',
    minutes: '--',
    seconds: '--',
    isLiveOrFinished: false,
  });

  const refreshData = async () => {
    setLoading(true);
    const data = await loadF1LiveData();
    setBundle(data);
    setCountdown(computeCountdown(data.nextRace.dateTimeIso));
    setLoading(false);
  };

  useEffect(() => {
    let active = true;
    loadF1LiveData().then((data) => {
      if (!active) return;
      setBundle(data);
      setCountdown(computeCountdown(data.nextRace.dateTimeIso));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!bundle) return;
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(bundle.nextRace.dateTimeIso));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [bundle]);

  return (
    <section id="pulse" className="bg-[#0E1020] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#E10600]">
              SECTOR 05 // LIVE TIMING TOWER & PADDOCK COMMS
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase italic tracking-tight text-white sm:text-4xl">
              Race Weekend Pulse & Links
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {bundle && (
              <span
                className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 font-mono text-[11px] ${
                  bundle.sourceMode === 'LIVE_API'
                    ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                    : 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                }`}
              >
                {bundle.sourceMode === 'LIVE_API' ? (
                  <Wifi className="h-3.5 w-3.5" />
                ) : (
                  <WifiOff className="h-3.5 w-3.5" />
                )}
                <span>
                  {bundle.sourceMode === 'LIVE_API' ? 'JOLPICA LIVE API' : 'STATIC FALLBACK'}
                </span>
              </span>
            )}
            <button
              type="button"
              onClick={() => void refreshData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 rounded border border-white/15 bg-white/[0.04] px-3 py-1 font-mono text-[11px] text-zinc-200 transition hover:border-white/30 disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>SYNC</span>
            </button>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Next Race Countdown Card */}
          <div className="flex flex-col justify-between rounded-xl border border-[#E10600]/40 bg-gradient-to-br from-[#190B0E] via-[#111318] to-[#111318] p-6 lg:col-span-5">
            <div>
              <div className="flex items-center justify-between font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                <span className="flex items-center gap-1.5 text-[#E10600]">
                  <Timer className="h-3.5 w-3.5" />
                  NEXT LIGHTS OUT
                </span>
                <span>{bundle?.nextRace.statusNote ?? 'SYNCING...'}</span>
              </div>

              <h3 className="mt-3 font-display text-3xl font-black uppercase italic text-white">
                {bundle?.nextRace.raceName ?? 'Loading Grand Prix...'}
              </h3>
              <p className="mt-1 flex items-center gap-1.5 font-mono text-xs text-zinc-400">
                <Calendar className="h-3.5 w-3.5 text-[#00F0FF]" />
                <span>
                  {bundle
                    ? `${bundle.nextRace.circuitName} • ${bundle.nextRace.locality}, ${bundle.nextRace.country}`
                    : 'Fetching race calendar...'}
                </span>
              </p>

              {/* Digital Countdown */}
              <div className="mt-6 grid grid-cols-4 gap-2.5">
                {[
                  { label: 'DAYS', value: countdown.days },
                  { label: 'HRS', value: countdown.hours },
                  { label: 'MIN', value: countdown.minutes },
                  { label: 'SEC', value: countdown.seconds },
                ].map((unit) => (
                  <div
                    key={unit.label}
                    className="rounded-lg border border-white/12 bg-[#0A0B0E]/90 p-3 text-center"
                  >
                    <div className="font-mono text-2xl font-bold tracking-tight text-white sm:text-3xl">
                      {unit.value}
                    </div>
                    <div className="mt-1 font-mono text-[10px] tracking-widest text-[#00F0FF]">
                      {unit.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 rounded border border-white/10 bg-black/30 px-3.5 py-2.5 font-mono text-[11px] text-zinc-300">
              {countdown.isLiveOrFinished
                ? 'RACE WINDOW ACTIVE OR SEASON WRAPPED — CHECKING NEXT OFFICIAL GRID.'
                : 'SUNDAY STRATEGY BRIEF: KEEP ONE EYE ON FERRARI RADIO AND ONE ON RAIN RADAR.'}
            </div>
          </div>

          {/* Top 5 Timing Tower */}
          <div className="rounded-xl border border-white/12 bg-[#111318] p-6 lg:col-span-7">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Trophy className="h-4 w-4 text-[#00F0FF]" />
                <h3 className="font-display text-xl font-bold uppercase tracking-wide text-white">
                  Championship Top 5
                </h3>
              </div>

              <div className="inline-flex rounded border border-white/12 bg-[#0A0B0E] p-0.5 font-mono text-xs">
                <button
                  type="button"
                  onClick={() => setActiveTab('drivers')}
                  className={`rounded px-3 py-1 transition ${
                    activeTab === 'drivers'
                      ? 'bg-[#E10600] font-bold text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  DRIVERS
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('constructors')}
                  className={`rounded px-3 py-1 transition ${
                    activeTab === 'constructors'
                      ? 'bg-[#E10600] font-bold text-white'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  CONSTRUCTORS
                </button>
              </div>
            </div>

            <div className="space-y-2">
              {activeTab === 'drivers'
                ? (bundle?.drivers ?? []).map((row) => {
                    const fav =
                      isPersonalFavorite(row.driverName) || isPersonalFavorite(row.constructorName);
                    return (
                      <div
                        key={`${row.position}-${row.code}`}
                        className={`flex items-center justify-between rounded-lg border px-4 py-2.5 ${
                          fav
                            ? 'border-[#E10600]/45 bg-[#E10600]/10'
                            : 'border-white/8 bg-[#0B0D12]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 font-mono text-sm font-bold text-zinc-400">
                            P{row.position}
                          </span>
                          <span className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px] font-bold text-[#00F0FF]">
                            {row.code}
                          </span>
                          <div className="hidden sm:block">
                            <F1CarVisual
                              compact
                              number={row.number}
                              driverName={row.driverName}
                              livery={getTeamLivery(row.constructorName, row.driverName)}
                            />
                          </div>
                          <div>
                            <div className="font-display text-base font-bold text-white">
                              {row.driverName}
                              {fav && (
                                <span className="ml-2 font-mono text-[10px] uppercase text-[#ff6259]">
                                  ★ MY PICK
                                </span>
                              )}
                            </div>
                            <div className="font-mono text-[11px] text-zinc-400">
                              {row.constructorName} • {row.wins} WINS
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <span className="text-base font-bold text-white">{row.points}</span>
                          <span className="ml-1 text-[10px] text-zinc-400">PTS</span>
                        </div>
                      </div>
                    );
                  })
                : (bundle?.constructors ?? []).map((row) => {
                    const fav = isPersonalFavorite(row.name);
                    return (
                      <div
                        key={`${row.position}-${row.name}`}
                        className={`flex items-center justify-between rounded-lg border px-4 py-2.5 ${
                          fav
                            ? 'border-[#E10600]/45 bg-[#E10600]/10'
                            : 'border-white/8 bg-[#0B0D12]'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <span className="w-6 font-mono text-sm font-bold text-zinc-400">
                            P{row.position}
                          </span>
                          <div>
                            <div className="font-display text-base font-bold text-white">
                              {row.name}
                              {fav && (
                                <span className="ml-2 font-mono text-[10px] uppercase text-[#ff6259]">
                                  ★ FORZA
                                </span>
                              )}
                            </div>
                            <div className="font-mono text-[11px] text-zinc-400">
                              {row.wins} SEASON WINS
                            </div>
                          </div>
                        </div>
                        <div className="text-right font-mono">
                          <span className="text-base font-bold text-white">{row.points}</span>
                          <span className="ml-1 text-[10px] text-zinc-400">PTS</span>
                        </div>
                      </div>
                    );
                  })}
            </div>
          </div>
        </div>

        {/* Promo & Collab Spotlight + Social Links */}
        <div className="mt-10 rounded-xl border border-[#E10600]/40 bg-gradient-to-br from-[#190B0E] via-[#111318] to-[#0B151A] p-6">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-widest text-[#00F0FF]">
                <Megaphone className="h-3.5 w-3.5 text-[#E10600]" />
                PADDOCK PROMO &amp; COLLABS
              </span>
              <h3 className="mt-0.5 font-display text-2xl font-black uppercase italic text-white">
                Partner, Watch Party, or Connect with Nour #55
              </h3>
              <p className="mt-1 text-xs text-zinc-300">
                Sharing F1 passion, race-day takes, and creative motorsport projects — copy the link to share the pit wall!
              </p>
            </div>
            <button
              type="button"
              onClick={async () => {
                soundEngine.playVictoryFanfare();
                try {
                  await navigator.clipboard.writeText(window.location.href);
                } catch {
                  // Ignore clipboard errors in restricted contexts
                }
                setCopiedPromo(true);
                window.setTimeout(() => setCopiedPromo(false), 2400);
              }}
              className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-[#FF1E42] via-[#FF3E9D] to-[#FF8A00] px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider text-white shadow-[0_0_20px_rgba(255,62,157,0.4)] transition hover:scale-[1.02]"
            >
              {copiedPromo ? <Check className="h-3.5 w-3.5" /> : <Share2 className="h-3.5 w-3.5" />}
              <span>{copiedPromo ? 'PROMO LINK COPIED!' : 'COPY SHARE LINK'}</span>
            </button>
          </div>

          <div className="mb-5 grid gap-3 sm:grid-cols-3">
            {[
              {
                badge: 'LIVE EVENTS',
                title: 'F1 Watch Parties',
                desc: 'Host high-energy Grand Prix watch-alongs, qualifying reactions, and live fan polls.',
              },
              {
                badge: 'SPONSORSHIPS',
                title: 'Brand & Creator Collabs',
                desc: 'Promote motorsport merch, gaming gear, or F1 campaigns with custom pit-wall spotlights.',
              },
              {
                badge: 'WEB EXPERIENCES',
                title: 'Interactive F1 Builds',
                desc: 'Custom telemetry dashboards, mini-games, and playful race-day web activations.',
              },
            ].map((offer) => (
              <div
                key={offer.title}
                className="rounded-xl border border-pink-400/25 bg-[#151830]/90 p-4"
              >
                <span className="rounded-full bg-[#FF3E9D]/20 px-2.5 py-0.5 font-mono text-[10px] font-bold text-pink-300">
                  {offer.badge}
                </span>
                <h4 className="mt-2 font-display text-lg font-bold uppercase text-white">
                  {offer.title}
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-zinc-300">{offer.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PROFILE.socials.map((social) => (
              <a
                key={social.platform}
                href={social.url}
                target={social.url.startsWith('http') ? '_blank' : undefined}
                rel={social.url.startsWith('http') ? 'noreferrer' : undefined}
                className="group flex flex-col justify-between rounded-lg border border-white/10 bg-[#0A0B0E] p-4 transition hover:border-[#00F0FF]/50"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold uppercase tracking-wider text-white">
                    {social.platform}
                  </span>
                  <ExternalLink className="h-3.5 w-3.5 text-zinc-500 transition group-hover:text-[#00F0FF]" />
                </div>
                <div className="mt-2 font-mono text-xs text-[#00F0FF]">{social.handle}</div>
                <p className="mt-1 text-xs text-zinc-400">{social.note}</p>
              </a>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-white/10 pt-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 font-mono text-xs text-zinc-500 sm:flex-row sm:px-6">
          <div>
            <span className="font-bold text-zinc-300">{PROFILE.identity.name}</span> //{' '}
            <span>#{PROFILE.identity.number}</span> • Personal Formula 1 Hub
          </div>
          <div>BUILT FOR SUNDAYS AT 300 KM/H • FORZA FERRARI</div>
        </div>
      </footer>
    </section>
  );
}
