import { Crown, Shield, Sparkles, Trophy } from 'lucide-react';
import { getTeamLivery } from '../data/liveries';
import { PROFILE } from '../data/profile';
import { F1CarVisual } from './F1CarVisual';

export function GridAllegiancesSection() {
  const { favoriteTeam, favoriteLegend, favoriteDrivers, dreamLineup } = PROFILE.allegiances;

  return (
    <section id="grid" className="border-b border-white/10 bg-[#12152B] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section header */}
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#00F0FF]">
              SECTOR 02 // ALLEGIANCES & DREAM GARAGE
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase italic tracking-tight text-white sm:text-4xl">
              My Grid & Allegiances
            </h2>
          </div>
          <p className="max-w-md text-sm text-zinc-400">
            Zero bandwagon switching. Scarlet bloodlines, Smooth Operator racecraft, and Hammer Time brilliance.
          </p>
        </div>

        {/* Top Row: Favorite Constructor + All-Time Legend */}
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Scuderia Ferrari Card */}
          <div className="relative overflow-hidden rounded-xl border border-[#E10600]/40 bg-gradient-to-br from-[#1A0B0E] via-[#111318] to-[#111318] p-6 lg:col-span-6">
            <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-[#E10600]/20 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded bg-[#E10600]/20 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#ff6259]">
                  <Shield className="h-3 w-3" />
                  FAVORITE CONSTRUCTOR
                </span>
                <h3 className="mt-3 font-display text-3xl font-black uppercase italic text-white">
                  {favoriteTeam.name}
                </h3>
                <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  {favoriteTeam.base}
                </p>
              </div>
              <div className="rounded border border-white/15 bg-black/40 px-3 py-1.5 font-mono text-xs font-bold tracking-widest text-[#E10600]">
                {favoriteTeam.shortName}
              </div>
            </div>

            <p className="mt-4 border-l-2 border-[#E10600] pl-3 font-display text-base font-semibold italic text-zinc-200">
              “{favoriteTeam.motto}”
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{favoriteTeam.why}</p>
          </div>

          {/* All-Time Legend: Lewis Hamilton */}
          <div className="relative overflow-hidden rounded-xl border border-[#00F0FF]/30 bg-gradient-to-br from-[#0B151B] via-[#111318] to-[#111318] p-6 lg:col-span-6">
            <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-[#00F0FF]/15 blur-3xl" />
            <div className="relative flex items-start justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded bg-[#00F0FF]/15 px-2.5 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-[#00F0FF]">
                  <Crown className="h-3 w-3" />
                  ALL-TIME F1 LEGEND
                </span>
                <h3 className="mt-3 font-display text-3xl font-black uppercase italic text-white">
                  {favoriteLegend.name}
                </h3>
                <p className="font-mono text-xs uppercase tracking-wider text-zinc-400">
                  {favoriteLegend.titles}
                </p>
              </div>
              <div className="rounded border border-[#00F0FF]/40 bg-black/40 px-3 py-1.5 font-display text-xl font-black italic text-[#00F0FF]">
                #{favoriteLegend.number}
              </div>
            </div>

            <p className="mt-4 border-l-2 border-[#00F0FF] pl-3 font-display text-base font-semibold italic text-zinc-200">
              “{favoriteLegend.tagline}”
            </p>
            <p className="mt-3 text-sm leading-relaxed text-zinc-300">{favoriteLegend.why}</p>

            <div className="mt-4 rounded-lg border border-white/10 bg-[#0A0C10]/80 px-3 py-2">
              <F1CarVisual
                number={favoriteLegend.number}
                driverName={favoriteLegend.name}
                livery={getTeamLivery('ferrari', favoriteLegend.name)}
              />
            </div>
          </div>
        </div>

        {/* Middle Row: Favorite Current Drivers (#55 & #44) */}
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {favoriteDrivers.map((driver) => (
            <article
              key={driver.code}
              className="group relative overflow-hidden rounded-xl border border-white/12 bg-[#111318] p-6 transition hover:border-white/25"
            >
              <div
                className="absolute inset-x-0 top-0 h-0.5"
                style={{ backgroundColor: driver.accentHex }}
              />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-zinc-400">
                    <span
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: driver.accentHex }}
                    />
                    <span>FAVORITE DRIVER // {driver.code}</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-2xl font-black uppercase italic text-white">
                    {driver.name}
                  </h3>
                  <p className="text-xs font-medium text-zinc-400">{driver.tagline}</p>
                </div>
                <div className="font-display text-4xl font-black italic leading-none text-white/20 transition group-hover:text-white/40">
                  #{driver.number}
                </div>
              </div>

              <div className="mt-4 rounded-lg border border-white/10 bg-[#0B0D12] px-3 py-2">
                <F1CarVisual
                  number={driver.number}
                  driverName={driver.name}
                  livery={getTeamLivery(driver.name, driver.name)}
                />
              </div>

              <p className="mt-4 text-sm leading-relaxed text-zinc-300">{driver.why}</p>

              <div className="mt-4 flex items-start gap-2 rounded border border-white/10 bg-black/30 px-3 py-2.5 text-xs text-zinc-300">
                <Trophy className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                <span>
                  <strong className="font-mono text-[11px] uppercase text-zinc-400">
                    Signature:{' '}
                  </strong>
                  {driver.signatureMoment}
                </span>
              </div>
            </article>
          ))}
        </div>

        {/* Bottom Banner: Dream 2-Car Ferrari Lineup */}
        <div className="mt-6 overflow-hidden rounded-xl border border-[#E10600]/50 bg-carbon-weave p-6">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] font-bold uppercase tracking-widest text-[#E10600]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>{dreamLineup.constructor}</span>
              </div>
              <h3 className="mt-1.5 font-display text-2xl font-black uppercase italic text-white">
                Dream 2-Car Lineup: Hamilton & Sainz in Scarlet
              </h3>
              <p className="mt-2 text-sm text-zinc-300">{dreamLineup.tagline}</p>
              <p className="mt-2 font-mono text-xs text-[#00F0FF]">
                RADIO NOTE: {dreamLineup.teamPrincipalNote}
              </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 lg:min-w-[440px]">
              {[dreamLineup.car1, dreamLineup.car2].map((car) => (
                <div
                  key={car.number}
                  className="rounded-lg border border-[#E10600]/40 bg-[#180B0E]/90 p-4"
                >
                  <div className="font-mono text-[10px] uppercase tracking-widest text-zinc-400">
                    {car.role}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="font-display text-lg font-bold uppercase text-white">
                      {car.driver}
                    </span>
                    <span className="font-display text-2xl font-black italic text-[#E10600]">
                      #{car.number}
                    </span>
                  </div>
                  <div className="mt-2">
                    <F1CarVisual
                      number={car.number}
                      driverName={car.driver}
                      livery={{
                        body: '#DC0000',
                        secondary: car.number === '44' ? '#00F0FF' : '#FFFFFF',
                        wing: '#111318',
                        helmet: car.number === '44' ? '#FACC15' : '#FFFFFF',
                        tyreRing: '#E10600',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
