import { Sparkles } from 'lucide-react';

const TICKER_ITEMS = [
  'NOUR LAHBIB #55 // THE ULTIMATE F1 FAN & CREATOR HUB',
  '2 PLAYABLE F1 GAMES INSIDE: 10-DRIVER GP + 2.0s PIT STOP BLITZ 🎮',
  'BOOK WATCH PARTIES, MOTORSPORT COLLABS & BRAND SHOUTOUTS 📣',
  'SCUDERIA FERRARI ❤️ • CARLOS SAINZ #55 🌶️ • LEWIS HAMILTON #44 ⚡',
  'SHARE THIS PIT WALL WITH YOUR F1 CREW 🏁',
];

export function PromoTicker() {
  return (
    <div className="overflow-hidden border-b border-pink-400/40 bg-gradient-to-r from-[#FF1E42]/25 via-[#FF3E9D]/20 to-[#00F0FF]/20 py-1.5">
      <div className="animate-ticker items-center gap-8 whitespace-nowrap font-mono text-[11px] font-bold uppercase tracking-widest text-white">
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, idx) => (
          <span key={idx} className="inline-flex items-center gap-2.5">
            <Sparkles className="h-3 w-3 text-[#FF8A00]" />
            <span>{item}</span>
            <span className="text-[#00F0FF]">★</span>
          </span>
        ))}
      </div>
    </div>
  );
}
