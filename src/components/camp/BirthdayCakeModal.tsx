import React, {useState} from 'react';
import {Flame, Gem, Sparkles, TreePine} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {BIRTHDAY_GIFT_DIAMONDS, BIRTHDAY_GIFT_WOOD} from '../../data/birthday';

interface BirthdayCakeModalProps {
  name: string;
  onClaim: () => void;
  onClose?: () => void;
}

const CONFETTI = [
  {l: '8%', t: '12%', c: '#fde047', d: '0s', r: '18deg'},
  {l: '22%', t: '8%', c: '#f472b6', d: '0.1s', r: '-25deg'},
  {l: '38%', t: '14%', c: '#38bdf8', d: '0.2s', r: '40deg'},
  {l: '56%', t: '6%', c: '#34d399', d: '0.15s', r: '-12deg'},
  {l: '72%', t: '10%', c: '#fb923c', d: '0.05s', r: '28deg'},
  {l: '88%', t: '16%', c: '#c084fc', d: '0.25s', r: '-35deg'},
  {l: '14%', t: '38%', c: '#facc15', d: '0.18s', r: '15deg'},
  {l: '84%', t: '36%', c: '#f9a8d4', d: '0.08s', r: '-20deg'},
];

export const BirthdayCakeModal: React.FC<BirthdayCakeModalProps> = ({
  name,
  onClaim,
  onClose,
}) => {
  const [blown, setBlown] = useState(false);

  const handleBlowCandles = () => {
    if (blown) return;
    setBlown(true);
    audioEngine.playSfx('victory');
    window.setTimeout(() => {
      audioEngine.playSfx('chestOpen');
    }, 280);
  };

  return (
    <div
      data-testid="birthday-cake-modal"
      role="dialog"
      aria-modal="true"
      aria-label="С Днём рождения!"
      className="fixed inset-0 z-[88] flex items-center justify-center bg-black/78 backdrop-blur-sm p-4"
    >
      <div className="relative overflow-hidden w-full max-w-sm rounded-3xl border-2 border-amber-300/75 bg-gradient-to-b from-[#3c1f63] via-[#24164a] to-[#13112c] p-6 text-center shadow-[0_0_52px_rgba(251,191,36,0.38)] space-y-4">
        {/* Confetti burst */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {CONFETTI.map((c, idx) => (
            <span
              key={idx}
              style={{
                left: c.l,
                top: c.t,
                backgroundColor: c.c,
                animationDelay: c.d,
                transform: `rotate(${c.r})`,
              }}
              className={`absolute h-2.5 w-1.5 rounded-sm ${
                blown ? 'animate-bounce opacity-100' : 'animate-twinkle opacity-75'
              }`}
            />
          ))}
        </div>

        <div className="relative inline-flex items-center gap-1 rounded-full border border-pink-300/45 bg-pink-500/20 px-3 py-1 text-[11px] font-black text-pink-100">
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Праздник в Волшебном Лесу!</span>
        </div>

        {/* Festive SVG Cake with 3 interactive glowing candles */}
        <button
          type="button"
          onClick={handleBlowCandles}
          aria-label={blown ? 'Свечи задуты!' : 'Нажми, чтобы задуть свечи'}
          className="relative mx-auto flex items-center justify-center focus:outline-none group"
        >
          <svg viewBox="0 0 180 140" className="w-40 h-32 drop-shadow-[0_8px_18px_rgba(0,0,0,0.4)]">
            {/* Candles */}
            {[58, 90, 122].map((cx, idx) => (
              <g key={cx}>
                <rect
                  x={cx - 5}
                  y={28}
                  width={10}
                  height={28}
                  rx={4}
                  fill={idx === 1 ? '#fde047' : idx === 0 ? '#f472b6' : '#38bdf8'}
                  stroke="#fff"
                  strokeWidth="1.5"
                />
                {!blown ? (
                  <g className="animate-flame" style={{transformOrigin: `${cx}px 25px`}}>
                    <path
                      d={`M${cx} 6 C${cx + 8} 16 ${cx + 7} 26 ${cx} 28 C${cx - 7} 26 ${cx - 8} 16 ${cx} 6 Z`}
                      fill="#fb923c"
                    />
                    <path
                      d={`M${cx} 13 C${cx + 4} 19 ${cx + 4} 25 ${cx} 26 C${cx - 4} 25 ${cx - 4} 19 ${cx} 13 Z`}
                      fill="#fef08a"
                    />
                  </g>
                ) : (
                  <circle
                    cx={cx}
                    cy={18}
                    r={4}
                    fill="#e2e8f0"
                    opacity="0.65"
                    className="animate-ping"
                  />
                )}
              </g>
            ))}
            {/* Cake top tier */}
            <rect x="44" y="54" width="92" height="30" rx="10" fill="#f472b6" stroke="#fbcfe8" strokeWidth="2" />
            <path d="M44 64 Q56 76 68 64 T92 64 T116 64 T136 64 L136 58 Q136 54 130 54 L50 54 Q44 54 44 58 Z" fill="#fef3c7" />
            {/* Cake bottom tier */}
            <rect x="28" y="80" width="124" height="38" rx="12" fill="#8b5cf6" stroke="#ddd6fe" strokeWidth="2" />
            <path d="M28 92 Q42 104 56 92 T84 92 T112 92 T140 92 L152 92 L152 84 Q152 80 146 80 L34 80 Q28 80 28 84 Z" fill="#fde68a" />
            {/* Plate */}
            <ellipse cx="90" cy="122" rx="72" ry="10" fill="#f8fafc" opacity="0.9" />
            <ellipse cx="90" cy="120" rx="64" ry="7" fill="#e2e8f0" />
          </svg>
        </button>

        <div className="relative space-y-1.5">
          <h2 className="font-display text-2xl font-black text-amber-200 leading-tight">
            {blown ? `Ура! С Днём рождения, ${name}! 🎉` : `С Днём рождения, ${name}! 🎂`}
          </h2>
          <p className="text-xs font-bold text-indigo-100/95 leading-relaxed">
            {blown
              ? 'Твоё желание уже летит к звёздам! Забирай праздничный подарок!'
              : `Задуй свечи — тебя ждут +${BIRTHDAY_GIFT_DIAMONDS} 💎, +${BIRTHDAY_GIFT_WOOD} 🪵 и праздничный салют!`}
          </p>
        </div>

        <div className="relative flex items-center justify-center gap-3 text-xs font-black">
          <span className="inline-flex items-center gap-1 rounded-xl border border-amber-300/40 bg-amber-400/20 px-3 py-1.5 text-amber-200">
            <Gem className="w-3.5 h-3.5" /> +{BIRTHDAY_GIFT_DIAMONDS}
          </span>
          <span className="inline-flex items-center gap-1 rounded-xl border border-orange-300/40 bg-orange-400/20 px-3 py-1.5 text-orange-200">
            <TreePine className="w-3.5 h-3.5" /> +{BIRTHDAY_GIFT_WOOD} 🪵
          </span>
        </div>

        {!blown ? (
          <button
            type="button"
            data-testid="birthday-blow-candles-btn"
            onClick={handleBlowCandles}
            className="game-btn btn-shimmer relative inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-400 via-amber-300 to-yellow-300 py-3.5 text-sm font-black text-slate-950 shadow-lg"
          >
            <Flame className="w-4 h-4" />
            <span>Задуть свечи!</span>
          </button>
        ) : (
          <button
            type="button"
            data-testid="birthday-claim-gift-btn"
            onClick={onClaim}
            className="game-btn btn-shimmer relative w-full rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-3.5 text-sm font-black text-slate-950 shadow-lg"
          >
            Забрать подарок! 🎁
          </button>
        )}

        {onClose && !blown && (
          <button
            type="button"
            onClick={onClose}
            className="relative text-[11px] font-bold text-indigo-300 hover:text-white"
          >
            Позже
          </button>
        )}
      </div>
    </div>
  );
};
