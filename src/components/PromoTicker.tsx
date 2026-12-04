import { Sparkles } from 'lucide-react';

const TICKER_ITEMS = [
  'NOUR LAHBIB #55 // OFFICIAL PADDOCK HUB',
  'SCUDERIA FERRARI HEARTBEAT ❤️',
  'CARLOS SAINZ #55 • SMOOTH OPERATOR CLUB 🌶️',
  'LEWIS HAMILTON #44 • HAMMER TIME ⚡',
  'PLAY THE 10-DRIVER LIGHTS OUT GP ON SLIDE 06 🎮',
  'OPEN FOR F1 WATCH PARTIES, CREATOR COLLABS & PADDOCK BANTER 🏁',
];

export function PromoTicker() {
  return (
    <div className="overflow-hidden border-b border-[#E10600]/35 bg-gradient-to-r from-[#19090C] via-[#11131B] to-[#09151A] py-1.5">
      <div className="animate-ticker items-center gap-8 whitespace-nowrap font-mono text-[11px] font-semibold uppercase tracking-widest text-zinc-200">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-2.5">
            <Sparkles className="h-3 w-3 text-[#00F0FF]" />
            <span>{item}</span>
            <span className="text-[#E10600]">•</span>
          </span>
        ))}
      </div>
    </div>
  );
}
