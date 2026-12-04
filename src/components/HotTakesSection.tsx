import { useState } from 'react';
import { Flame, MessageSquareQuote, ThumbsUp } from 'lucide-react';
import { PROFILE, type HotTake } from '../data/profile';
import { soundEngine } from '../utils/soundEngine';

const TYRE_STYLES: Record<HotTake['tyre'], { ring: string; label: string }> = {
  SOFT: { ring: 'border-[#E10600] text-[#ff5750]', label: 'S' },
  MEDIUM: { ring: 'border-amber-400 text-amber-300', label: 'M' },
  HARD: { ring: 'border-zinc-200 text-zinc-100', label: 'H' },
  INTER: { ring: 'border-emerald-400 text-emerald-300', label: 'I' },
};

export function HotTakesSection() {
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  const toggleVote = (id: string) => {
    soundEngine.playClick();
    setVotedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section id="takes" className="border-b border-white/10 bg-[#0E1020] bg-telemetry-grid py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-10 flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-end">
          <div>
            <div className="font-mono text-xs uppercase tracking-widest text-[#E10600]">
              SECTOR 03 // PADDOCK CALLS & STEWARD REVIEWS
            </div>
            <h2 className="mt-1 font-display text-3xl font-black uppercase italic tracking-tight text-white sm:text-4xl">
              Hot Takes & Paddock Calls
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 font-mono text-xs text-zinc-400">
            <Flame className="h-4 w-4 text-[#E10600]" />
            <span>UNFILTERED SUNDAY OPINIONS // CO-SIGN IF YOU AGREE</span>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          {PROFILE.hotTakes.map((take) => {
            const tyre = TYRE_STYLES[take.tyre];
            const isVoted = Boolean(votedIds[take.id]);
            const agreeCount = take.initialAgree + (isVoted ? 1 : 0);

            return (
              <article
                key={take.id}
                className="flex flex-col justify-between rounded-xl border border-white/12 bg-[#111318]/95 p-6 transition hover:border-[#00F0FF]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#00F0FF]">
                      <MessageSquareQuote className="h-3.5 w-3.5" />
                      <span>{take.sector}</span>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="rounded bg-white/[0.06] px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-zinc-300">
                        {take.verdict}
                      </span>
                      <span
                        title={`${take.tyre} compound take`}
                        className={`flex h-6 w-6 items-center justify-center rounded-full border-2 font-mono text-[11px] font-bold ${tyre.ring}`}
                      >
                        {tyre.label}
                      </span>
                    </div>
                  </div>

                  <h3 className="mt-4 font-display text-xl font-bold leading-snug text-white">
                    {take.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-zinc-300">{take.body}</p>
                </div>

                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4">
                  <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-500">
                    COMPOUND: {take.tyre}
                  </span>

                  <button
                    type="button"
                    onClick={() => toggleVote(take.id)}
                    className={`inline-flex items-center gap-2 rounded border px-3 py-1.5 font-mono text-xs font-semibold transition ${
                      isVoted
                        ? 'border-[#00F0FF] bg-[#00F0FF]/15 text-[#00F0FF]'
                        : 'border-white/15 bg-white/[0.04] text-zinc-300 hover:border-white/30 hover:text-white'
                    }`}
                  >
                    <ThumbsUp className="h-3.5 w-3.5" />
                    <span>{isVoted ? 'CO-SIGNED' : 'CO-SIGN'}</span>
                    <span className="rounded bg-black/40 px-1.5 py-0.5 text-[11px]">
                      {agreeCount}%
                    </span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
