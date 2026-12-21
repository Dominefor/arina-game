import React, {useMemo, useState} from 'react';
import {Flame, Gem, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {getItemById} from '../../data/wardrobeCatalog';
import {
  NEW_YEAR_GIFT_DIAMONDS,
  NEW_YEAR_GIFT_GREETING,
  NEW_YEAR_GIFT_ITEM_ID,
  NEW_YEAR_GIFT_WOOD,
} from '../../theme/seasons';
import {CatalogItemIcon} from '../wardrobe/CatalogItemIcon';

interface NewYearGiftModalProps {
  previewOnly?: boolean;
  onClaim: (equipNow: boolean) => void;
  onClose: () => void;
}

const BURST_COLORS = ['#fde047', '#f43f5e', '#38bdf8', '#34d399', '#e0f2fe', '#c084fc'];

export const NewYearGiftModal: React.FC<NewYearGiftModalProps> = ({
  previewOnly = false,
  onClaim,
  onClose,
}) => {
  const [taps, setTaps] = useState(0);
  const [shaking, setShaking] = useState(false);
  const opened = taps >= 3;
  const giftItem = getItemById(NEW_YEAR_GIFT_ITEM_ID);

  const confetti = useMemo(
    () =>
      Array.from({length: 30}, (_, i) => ({
        id: i,
        left: `${4 + ((i * 31) % 92)}%`,
        delay: `${(i % 6) * 0.08}s`,
        color: BURST_COLORS[i % BURST_COLORS.length],
        isSnow: i % 3 === 0,
        size: i % 3 === 0 ? 14 : 7 + (i % 4) * 2,
        rotate: (i * 47) % 360,
      })),
    []
  );

  const handleBoxTap = () => {
    if (opened) return;
    audioEngine.unlockAudio();
    const nextTaps = Math.min(3, taps + 1);
    setShaking(false);
    window.requestAnimationFrame(() => setShaking(true));
    window.setTimeout(() => setShaking(false), 380);
    if (nextTaps < 3) {
      audioEngine.playSfx('chestCrack');
    } else {
      audioEngine.playSfx('chestOpen');
      audioEngine.playSfx('victory');
    }
    setTaps(nextTaps);
  };

  const tapHint =
    taps === 0
      ? 'Нажми 3 раза, чтобы развязать бант! 🎀'
      : taps === 1
      ? 'Ещё 2 раза — ленточка уже ослабла! ✨'
      : 'Последний раз — заглянем внутрь! 🎉';

  return (
    <div
      data-testid="new-year-gift-modal"
      className="fixed inset-0 z-[70] flex items-center justify-center overflow-hidden bg-slate-950/82 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Новогодний подарок"
    >
      {/* Snowflake & Confetti celebration burst */}
      {opened && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {confetti.map((p) =>
            p.isSnow ? (
              <span
                key={p.id}
                style={{
                  left: p.left,
                  top: '2%',
                  fontSize: `${p.size}px`,
                  animationDelay: p.delay,
                }}
                className="animate-confetti-fall absolute text-sky-100"
              >
                ❄️
              </span>
            ) : (
              <span
                key={p.id}
                style={{
                  left: p.left,
                  top: '2%',
                  width: p.size,
                  height: p.size * 1.4,
                  backgroundColor: p.color,
                  animationDelay: p.delay,
                  transform: `rotate(${p.rotate}deg)`,
                }}
                className="animate-confetti-fall absolute rounded-sm"
              />
            )
          )}
        </div>
      )}

      <div className="relative z-10 w-full max-w-sm rounded-3xl border-2 border-amber-300/60 bg-gradient-to-b from-[#1d2252] via-[#1a1844] to-[#12263a] p-5 text-center shadow-[0_20px_60px_rgba(0,0,0,0.65)] space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Закрыть"
          className="game-btn absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-indigo-100 hover:bg-white/20"
        >
          <X className="w-4 h-4" />
        </button>

        {previewOnly && (
          <div className="inline-flex items-center rounded-full bg-sky-400/20 border border-sky-300/40 px-2.5 py-0.5 text-[10px] font-black text-sky-200">
            Предпросмотр для родителей
          </div>
        )}

        {!opened ? (
          <div className="space-y-4 py-2">
            <div className="text-[11px] font-black uppercase tracking-[0.14em] text-amber-300">
              🎄 Новогоднее чудо у костра
            </div>
            <h2 className="font-display text-2xl font-black text-white leading-tight">
              Тебе подарок!
            </h2>

            <button
              type="button"
              data-testid="new-year-gift-tap-btn"
              onClick={handleBoxTap}
              aria-label="Открыть новогодний подарок"
              className={`game-btn mx-auto flex h-44 w-44 items-center justify-center rounded-3xl border border-amber-200/35 bg-gradient-to-b from-indigo-900/50 to-slate-950/60 shadow-[0_0_32px_rgba(251,191,36,0.28)] active:scale-95 transition ${
                shaking ? 'animate-chest-shake' : 'animate-float-slow'
              }`}
            >
              <svg viewBox="0 0 120 120" className="w-36 h-36 overflow-visible">
                {/* Glow */}
                <circle cx="60" cy="68" r="46" fill="#fde047" opacity={0.14 + taps * 0.1} />
                {/* Box body */}
                <rect x="20" y="54" width="80" height="54" rx="10" fill="#e11d48" stroke="#881337" strokeWidth="3" />
                <rect x="52" y="54" width="16" height="54" fill="#fde047" />
                {/* Lid lifts slightly with taps */}
                <g transform={`translate(0, ${-taps * 6}) rotate(${taps * 4} 60 48)`}>
                  <rect x="14" y="40" width="92" height="19" rx="6" fill="#f43f5e" stroke="#881337" strokeWidth="3" />
                  <rect x="52" y="40" width="16" height="19" fill="#fef08a" />
                  {/* Ribbon bow */}
                  {taps < 2 && (
                    <g>
                      <path d="M60 40 C40 16 20 26 32 40 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
                      <path d="M60 40 C80 16 100 26 88 40 Z" fill="#fde047" stroke="#ca8a04" strokeWidth="2.5" />
                    </g>
                  )}
                  <circle cx="60" cy="39" r="7" fill="#fef08a" stroke="#ca8a04" strokeWidth="2.5" />
                </g>
                {/* Snowflakes on box */}
                <text x="31" y="84" fontSize="14" opacity="0.9">❄️</text>
                <text x="76" y="96" fontSize="13" opacity="0.9">✨</text>
              </svg>
            </button>

            <div className="flex items-center justify-center gap-2" aria-label={`Нажатия ${taps} из 3`}>
              {[0, 1, 2].map((i) => (
                <span
                  key={i}
                  className={`h-2.5 rounded-full transition-all ${
                    i < taps
                      ? 'w-7 bg-amber-300 shadow-[0_0_10px_#fde047]'
                      : 'w-2.5 bg-white/25'
                  }`}
                />
              ))}
            </div>

            <p className="text-xs font-extrabold text-amber-100 leading-snug">
              {tapHint}
            </p>
          </div>
        ) : (
          <div className="space-y-3.5 py-1">
            <div className="text-[11px] font-black uppercase tracking-[0.14em] text-sky-200">
              ❄️ Подарок открыт! ❄️
            </div>
            <h2 className="font-display text-2xl font-black text-amber-300 leading-tight">
              С Новым годом, Арина!
            </h2>
            <p
              data-testid="new-year-gift-greeting"
              className="text-[13px] font-bold text-indigo-50 leading-relaxed"
            >
              {NEW_YEAR_GIFT_GREETING}
            </p>

            {/* Currency rewards */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-2xl border border-amber-300/40 bg-amber-400/12 p-2.5">
                <div className="flex items-center justify-center gap-1.5 font-display text-xl font-black text-amber-300 tabular-nums">
                  <Gem className="w-5 h-5" />
                  <span>+{NEW_YEAR_GIFT_DIAMONDS}</span>
                </div>
                <div className="text-[10.5px] font-bold text-amber-100/90">Алмазов</div>
              </div>
              <div className="rounded-2xl border border-orange-300/40 bg-orange-400/12 p-2.5">
                <div className="flex items-center justify-center gap-1.5 font-display text-xl font-black text-orange-300 tabular-nums">
                  <Flame className="w-5 h-5" />
                  <span>+{NEW_YEAR_GIFT_WOOD}</span>
                </div>
                <div className="text-[10.5px] font-bold text-orange-100/90">Дрова 🪵</div>
              </div>
            </div>

            {/* Exclusive wearable reward */}
            {giftItem && (
              <div className="flex items-center gap-3 rounded-2xl border border-sky-300/50 bg-gradient-to-r from-sky-500/20 via-indigo-500/20 to-amber-400/15 p-3 text-left">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#111938] border border-sky-200/40">
                  <CatalogItemIcon item={giftItem} className="w-12 h-12" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    ✨ Эксклюзив в Гардероб
                  </div>
                  <div className="text-xs font-black text-white leading-tight mt-0.5">
                    {giftItem.name}
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-col gap-2 pt-1">
              {previewOnly ? (
                <button
                  type="button"
                  data-testid="new-year-gift-close-preview-btn"
                  onClick={onClose}
                  className="game-btn w-full rounded-2xl bg-sky-400 py-3 font-display text-sm font-black text-slate-950"
                >
                  Закрыть предпросмотр
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    data-testid="new-year-gift-equip-btn"
                    onClick={() => {
                      audioEngine.playSfx('diamond');
                      onClaim(true);
                    }}
                    className="game-btn inline-flex w-full items-center justify-center gap-1.5 rounded-2xl border-b-4 border-emerald-600 bg-gradient-to-r from-emerald-400 to-teal-300 py-3 font-display text-sm font-black text-slate-950"
                  >
                    <Sparkles className="w-4 h-4" />
                    <span>Забрать и надеть сразу!</span>
                  </button>
                  <button
                    type="button"
                    data-testid="new-year-gift-claim-btn"
                    onClick={() => {
                      audioEngine.playSfx('tap');
                      onClaim(false);
                    }}
                    className="game-btn w-full rounded-2xl border border-white/15 bg-white/10 py-2.5 text-xs font-extrabold text-indigo-100"
                  >
                    Просто положить в Гардероб
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
