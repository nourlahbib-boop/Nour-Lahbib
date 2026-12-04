import { useState } from 'react';
import { Compass, Flag, History, MapPin } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { soundEngine } from '../utils/soundEngine';

export function MomentsAndCircuitsSection() {
  const [selectedId, setSelectedId] = useState(PROFILE.circuits[0].id);
  const activeCircuit =
    PROFILE.circuits.find((c) => c.id === selectedId) ?? PROFILE.circuits[0];

  return (
    <section id="circuits" className="border-b border-white/10 bg-[#12152B] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Part A: Iconic Moments */}
        <div className="mb-14">
          <div className="mb-8 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
            <div>
              <div className="font-mono text-xs uppercase tracking-widest text-[#00F0FF]">
                SECTOR 04 // ARCHIVE & BUCKET LIST
              </div>
              <h2 className="mt-1 font-display text-3xl font-black uppercase italic tracking-tight text-white sm:text-4xl">
                Iconic Moments & Circuit Bucket List
              </h2>
            </div>
            <div className="inline-flex items-center gap-2 font-mono text-xs text-zinc-400">
              <History className="h-4 w-4 text-[#00F0FF]" />
              <span>RACES THAT DEFINED MY F1 OBSESSION</span>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PROFILE.iconicMoments.map((moment) => (
              <div
                key={`${moment.year}-${moment.grandPrix}`}
                className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#12151D] p-5 transition hover:border-[#E10600]/50"
              >
                <div>
                  <div className="flex items-center justify-between font-mono text-[11px]">
                    <span className="font-bold text-[#E10600]">{moment.year}</span>
                    <span className="rounded bg-white/[0.06] px-2 py-0.5 text-[10px] text-[#00F0FF]">
                      {moment.lapTag}
                    </span>
                  </div>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-wider text-zinc-400">
                    {moment.grandPrix}
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-white">
                    {moment.headline}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-300">{moment.story}</p>
                </div>

                <div className="mt-4 border-t border-white/10 pt-3 font-mono text-[11px] text-zinc-400">
                  WINNER: <span className="text-zinc-200">{moment.winner}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Part B: Interactive Circuit Bucket List */}
        <div className="rounded-2xl border border-white/15 bg-carbon-weave p-5 sm:p-7">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2.5">
              <Compass className="h-5 w-5 text-[#00F0FF]" />
              <div>
                <h3 className="font-display text-2xl font-black uppercase italic text-white">
                  Interactive Circuit Bucket List
                </h3>
                <p className="font-mono text-xs text-zinc-400">
                  SELECT A TRACK TO INSPECT TELEMETRY SPECS & MY PADDOCK TAKE
                </p>
              </div>
            </div>
            <span className="rounded border border-[#00F0FF]/40 bg-[#00F0FF]/10 px-3 py-1 font-mono text-[11px] font-semibold text-[#00F0FF]">
              {PROFILE.circuits.length} CIRCUITS ON RADAR
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Left selector list */}
            <div className="space-y-2 lg:col-span-5">
              {PROFILE.circuits.map((circuit, index) => {
                const isSelected = circuit.id === activeCircuit.id;
                return (
                  <button
                    key={circuit.id}
                    type="button"
                    onClick={() => {
                      soundEngine.playClick();
                      setSelectedId(circuit.id);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg border px-4 py-3 text-left transition ${
                      isSelected
                        ? 'border-[#E10600] bg-[#E10600]/15 shadow-[0_0_20px_rgba(225,6,0,0.2)]'
                        : 'border-white/10 bg-[#111318]/90 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={`font-mono text-xs font-bold ${
                          isSelected ? 'text-[#E10600]' : 'text-zinc-500'
                        }`}
                      >
                        0{index + 1}
                      </span>
                      <div>
                        <div className="font-display text-base font-bold uppercase text-white">
                          {circuit.city}
                        </div>
                        <div className="font-mono text-[11px] text-zinc-400">
                          {circuit.country} • {circuit.lengthKm}
                        </div>
                      </div>
                    </div>
                    <span
                      className={`rounded px-2 py-0.5 font-mono text-[10px] font-semibold ${
                        isSelected
                          ? 'bg-[#00F0FF]/20 text-[#00F0FF]'
                          : 'bg-white/5 text-zinc-400'
                      }`}
                    >
                      {circuit.bucketStatus}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Circuit Inspector with custom SVG track layout */}
            <div className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#0A0B0E]/95 p-6 lg:col-span-7">
              <div>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-[#00F0FF]">
                      <MapPin className="h-3.5 w-3.5" />
                      <span>
                        {activeCircuit.city}, {activeCircuit.country}
                      </span>
                    </div>
                    <h4 className="mt-1 font-display text-2xl font-black uppercase italic text-white sm:text-3xl">
                      {activeCircuit.name}
                    </h4>
                  </div>

                  <span className="rounded border border-[#E10600]/50 bg-[#E10600]/15 px-3 py-1 font-mono text-[11px] font-bold text-[#ff6259]">
                    {activeCircuit.personalRating}
                  </span>
                </div>

                {/* SVG Track Silhouette */}
                <div className="my-5 flex items-center justify-center rounded-lg border border-white/10 bg-[#111318] p-4 bg-telemetry-grid">
                  <svg
                    viewBox="0 0 240 160"
                    className="h-44 w-full max-w-md"
                    role="img"
                    aria-label={`${activeCircuit.name} circuit silhouette`}
                  >
                    {/* Outer glow stroke */}
                    <path
                      d={activeCircuit.svgPath}
                      fill="none"
                      stroke="rgba(0, 240, 255, 0.2)"
                      strokeWidth="9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Main track surface */}
                    <path
                      d={activeCircuit.svgPath}
                      fill="none"
                      stroke="#E10600"
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Racing line highlight */}
                    <path
                      d={activeCircuit.svgPath}
                      fill="none"
                      stroke="#00F0FF"
                      strokeWidth="1.2"
                      strokeDasharray="6 6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Start / Finish marker */}
                    <circle
                      cx={activeCircuit.startPoint.x}
                      cy={activeCircuit.startPoint.y}
                      r="5"
                      fill="#FFFFFF"
                      stroke="#E10600"
                      strokeWidth="2.5"
                    />
                    <text
                      x={activeCircuit.startPoint.x + 9}
                      y={activeCircuit.startPoint.y + 4}
                      fill="#00F0FF"
                      fontSize="8"
                      fontFamily="JetBrains Mono, monospace"
                      fontWeight="700"
                    >
                      S/F
                    </text>
                  </svg>
                </div>

                {/* Track Telemetry Specs */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                  <div className="rounded border border-white/10 bg-[#111318] p-3">
                    <div className="font-mono text-[10px] uppercase text-zinc-400">LENGTH</div>
                    <div className="mt-1 font-mono text-sm font-bold text-white">
                      {activeCircuit.lengthKm}
                    </div>
                  </div>
                  <div className="rounded border border-white/10 bg-[#111318] p-3">
                    <div className="font-mono text-[10px] uppercase text-zinc-400">RACE LAPS</div>
                    <div className="mt-1 font-mono text-sm font-bold text-white">
                      {activeCircuit.laps} LAPS
                    </div>
                  </div>
                  <div className="rounded border border-white/10 bg-[#111318] p-3">
                    <div className="font-mono text-[10px] uppercase text-zinc-400">CORNERS</div>
                    <div className="mt-1 font-mono text-sm font-bold text-white">
                      {activeCircuit.corners} TURNS
                    </div>
                  </div>
                  <div className="rounded border border-white/10 bg-[#111318] p-3">
                    <div className="font-mono text-[10px] uppercase text-zinc-400">LAP RECORD</div>
                    <div className="mt-1 font-mono text-sm font-bold text-[#00F0FF]">
                      {activeCircuit.lapRecord}
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-5 flex items-start gap-2.5 rounded-lg border-l-2 border-[#E10600] bg-[#13161F] p-4">
                <Flag className="mt-0.5 h-4 w-4 shrink-0 text-[#E10600]" />
                <p className="text-sm leading-relaxed text-zinc-200">{activeCircuit.take}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
