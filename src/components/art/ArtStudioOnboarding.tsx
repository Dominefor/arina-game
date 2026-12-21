import React, {useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Palette, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';

interface ArtStudioOnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

interface ArtSlideSpec {
  id: string;
  badge: string;
  title: string;
  paragraphs: string[];
  quote?: string;
}

const SLIDES: ArtSlideSpec[] = [
  {
    id: 'atelier-story',
    badge: 'Глава 1 • Мастерская',
    title: 'Творческая Мастерская Арины',
    paragraphs: [
      'У тёплого Костра живут сразу два любимых увлечения Арины: волшебные раскраски и настоящая 6-струнная гитара «Струны Барда»!',
      'Среди свитков спрятаны 20 раскрасок на любой вкус, а на гитаре можно учить аккорды, записывать свои мотивы и разучивать 15 известных мелодий.',
    ],
    quote: 'Каждая картина и каждая песня согревают лес почти так же, как яркий костёр.',
  },
  {
    id: 'tools-and-gradients',
    badge: 'Глава 2 • Кисть и Струны',
    title: 'Заливка, стикеры и гитара 0–5 лад',
    paragraphs: [
      'В раскрасках тапай по областям для заливки, переливай редкие градиенты («Северное сияние», «Малахит») и украшай лист 20 стикерами с масштабом и поворотом.',
      'А на вкладке «Гитара» выбирай аккорды (Am, C, G, Em, Dm, F, D, E), включай «Перебор» или «Бой», записывай свои мелодии в «Свободно» и следи за нотами на 0–5 ладах!',
    ],
  },
  {
    id: 'gallery-reward',
    badge: 'Глава 3 • Награды',
    title: 'Галерея и Концерты Барда',
    paragraphs: [
      'За каждую полностью раскрашенную картину тебя ждёт +35 💎 — её можно повесить в Галерее, в Башне Слов или сохранить на iPhone.',
      'А в режиме «Мелодии» на гитаре тебя ждут 15 песен от «Сияй, звёздочка» до «К Элизе»: за первую самостоятельную победу в каждой мелодии получай +10 💎!',
    ],
    quote: 'Готова творить и играть в Творческой Мастерской?',
  },
];

const SceneMagicAtelier: React.FC = () => (
  <svg viewBox="0 0 360 210" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="artSky1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#1d1240" />
        <stop offset="55%" stopColor="#311b59" />
        <stop offset="100%" stopColor="#162247" />
      </linearGradient>
      <radialGradient id="artGlow1" cx="52%" cy="48%" r="46%">
        <stop offset="0%" stopColor="#fde68a" stopOpacity="0.65" />
        <stop offset="52%" stopColor="#f472b6" stopOpacity="0.22" />
        <stop offset="100%" stopColor="#1d1240" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="360" height="210" fill="url(#artSky1)" />
    <circle cx="180" cy="100" r="108" fill="url(#artGlow1)" />
    {/* Stars */}
    <circle cx="42" cy="30" r="2.2" fill="#fef3c7" className="animate-twinkle" />
    <circle cx="102" cy="18" r="1.8" fill="#c4b5fd" className="animate-twinkle" style={{animationDelay: '0.4s'}} />
    <circle cx="268" cy="24" r="2.2" fill="#fde68a" className="animate-twinkle" style={{animationDelay: '0.9s'}} />
    <circle cx="322" cy="54" r="1.9" fill="#fbcfe8" className="animate-twinkle" style={{animationDelay: '1.3s'}} />
    {/* Easel legs */}
    <line x1="146" y1="128" x2="118" y2="206" stroke="#b45309" strokeWidth="7" strokeLinecap="round" />
    <line x1="214" y1="128" x2="242" y2="206" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
    <line x1="180" y1="122" x2="180" y2="206" stroke="#78350f" strokeWidth="6" strokeLinecap="round" />
    {/* Canvas frame */}
    <rect x="122" y="28" width="116" height="122" rx="14" fill="#fffdf7" stroke="#f59e0b" strokeWidth="5" />
    {/* Inside painting: starry hills + campfire */}
    <rect x="129" y="35" width="102" height="108" rx="8" fill="#1e1b4b" />
    <circle cx="204" cy="56" r="12" fill="#fde047" />
    <path d="M129 112 Q165 88 231 116 L231 143 L129 143 Z" fill="#10b981" opacity="0.88" />
    <path d="M129 124 Q182 106 231 128 L231 143 L129 143 Z" fill="#047857" />
    <path d="M178 96 Q190 112 178 122 Q166 112 178 96 Z" fill="#fb923c" />
    <path d="M178 104 Q184 113 178 119 Q172 113 178 104 Z" fill="#fef08a" />
    {/* Floating paint swirls */}
    <ellipse cx="70" cy="112" rx="26" ry="18" fill="#fb7185" opacity="0.8" transform="rotate(-18 70 112)" />
    <ellipse cx="86" cy="134" rx="22" ry="14" fill="#38bdf8" opacity="0.82" transform="rotate(14 86 134)" />
    <ellipse cx="290" cy="108" rx="28" ry="18" fill="#c084fc" opacity="0.82" transform="rotate(16 290 108)" />
    <ellipse cx="274" cy="134" rx="22" ry="14" fill="#fde047" opacity="0.85" transform="rotate(-14 274 134)" />
    {/* Magic paintbrush */}
    <g transform="translate(238, 66) rotate(-32)">
      <rect x="-4" y="0" width="8" height="44" rx="4" fill="#f59e0b" />
      <rect x="-5" y="-8" width="10" height="10" rx="2" fill="#e2e8f0" />
      <path d="M-5 -8 Q0 -26 5 -8 Z" fill="#f472b6" />
    </g>
    <circle cx="242" cy="52" r="3" fill="#fef08a" className="animate-twinkle" />
    <circle cx="116" cy="70" r="3" fill="#6ee7b7" className="animate-twinkle" style={{animationDelay: '0.7s'}} />
  </svg>
);

const SceneToolsAndGradients: React.FC = () => (
  <div className="flex h-full w-full flex-col justify-between gap-2 bg-gradient-to-b from-[#23164d] via-[#1c1b47] to-[#122645] p-3">
    <div className="grid grid-cols-2 gap-1.5">
      {[
        {name: 'Северное сияние', bg: 'linear-gradient(135deg, #2dd4bf, #818cf8, #f472b6)'},
        {name: 'Золотая пыль', bg: 'linear-gradient(135deg, #fef08a, #f59e0b, #fbbf24)'},
        {name: 'Радужный закат', bg: 'linear-gradient(135deg, #fb7185, #fbbf24, #c084fc)'},
        {name: 'Малахит', bg: 'linear-gradient(135deg, #6ee7b7, #059669, #064e3b)'},
      ].map((g) => (
        <div
          key={g.name}
          className="flex items-center gap-2 rounded-xl border border-white/15 bg-indigo-950/75 px-2.5 py-2"
        >
          <span
            className="h-5 w-5 shrink-0 rounded-full border border-white/60 shadow"
            style={{background: g.bg}}
          />
          <span className="text-[11px] font-black text-white leading-tight">{g.name}</span>
        </div>
      ))}
    </div>
    <div className="flex items-center justify-between gap-2 rounded-2xl border border-amber-300/35 bg-black/30 px-3 py-2">
      <div className="flex items-center gap-1.5 text-lg">
        <span>⭐</span>
        <span>🦋</span>
        <span>💎</span>
      </div>
      <div className="flex items-center gap-1">
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-indigo-900 text-sm font-black text-white">
          −
        </span>
        <span className="px-1 text-[11px] font-black text-amber-200 tabular-nums">120%</span>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-white/20 bg-indigo-900 text-sm font-black text-white">
          +
        </span>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-amber-300/40 bg-amber-400/20 text-sm font-black text-amber-200">
          ↻
        </span>
      </div>
    </div>
  </div>
);

const SceneGalleryWall: React.FC = () => (
  <svg viewBox="0 0 360 210" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="artWall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#2d1a52" />
        <stop offset="100%" stopColor="#161436" />
      </linearGradient>
    </defs>
    <rect width="360" height="210" fill="url(#artWall)" />
    {/* Soft fairy lights */}
    <path d="M0 28 Q90 54 180 28 T360 32" fill="none" stroke="#a5b4fc" strokeWidth="1.5" opacity="0.55" />
    <circle cx="52" cy="40" r="3.5" fill="#fde047" className="animate-twinkle" />
    <circle cx="122" cy="40" r="3.5" fill="#fbcfe8" className="animate-twinkle" style={{animationDelay: '0.5s'}} />
    <circle cx="236" cy="40" r="3.5" fill="#6ee7b7" className="animate-twinkle" style={{animationDelay: '0.9s'}} />
    <circle cx="308" cy="40" r="3.5" fill="#fde047" className="animate-twinkle" style={{animationDelay: '1.3s'}} />
    {/* Framed center masterpiece */}
    <rect x="122" y="48" width="116" height="128" rx="14" fill="#fbbf24" stroke="#92400e" strokeWidth="3" />
    <rect x="132" y="58" width="96" height="108" rx="8" fill="#fffdf7" />
    <circle cx="180" cy="100" r="24" fill="#c084fc" opacity="0.7" />
    <path d="M132 138 Q180 112 228 138 L228 166 L132 166 Z" fill="#2dd4bf" opacity="0.85" />
    <polygon points="180,82 186,94 198,96 189,105 191,117 180,111 169,117 171,105 162,96 174,94" fill="#fde047" stroke="#b45309" strokeWidth="1.5" />
    {/* Small side frames */}
    <rect x="34" y="72" width="66" height="80" rx="10" fill="#f59e0b" opacity="0.85" />
    <rect x="40" y="78" width="54" height="68" rx="6" fill="#312e81" />
    <circle cx="67" cy="112" r="14" fill="#f472b6" opacity="0.85" />
    <rect x="260" y="72" width="66" height="80" rx="10" fill="#f59e0b" opacity="0.85" />
    <rect x="266" y="78" width="54" height="68" rx="6" fill="#0f3d3e" />
    <polygon points="293,92 308,112 293,132 278,112" fill="#34d399" />
    {/* Reward caption */}
    <text x="180" y="196" textAnchor="middle" fill="#fde68a" fontSize="11.5" fontWeight="900">
      +35 💎 за картину · +10 💎 за мелодию
    </text>
  </svg>
);

export const ArtStudioOnboarding: React.FC<ArtStudioOnboardingProps> = ({
  onComplete,
  onSkip,
}) => {
  const [step, setStep] = useState(0);
  const textScrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = textScrollRef.current;
    if (!el) return;
    if (typeof el.scrollTo === 'function') {
      el.scrollTo({top: 0, behavior: 'instant' as ScrollBehavior});
    }
    el.scrollTop = 0;
  }, [step]);

  const current = SLIDES[step];
  const isLast = step === SLIDES.length - 1;

  return (
    <div
      data-testid="art-studio-onboarding"
      data-step={step + 1}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_18%,#382063_0%,#18143c_58%,#0d142c_100%)] px-4 pt-safe pb-nav-safe"
    >
      {/* Top Bar: 3 dots + Skip */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center justify-between gap-2 pt-1 shrink-0">
        <div className="flex items-center gap-1.5" aria-label={`Экран ${step + 1} из ${SLIDES.length}`}>
          {SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Перейти к экрану ${idx + 1}`}
              onClick={() => {
                audioEngine.playSfx('pageFlip');
                setStep(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                idx === step
                  ? 'w-7 bg-amber-300 shadow-[0_0_8px_rgba(251,191,36,0.75)]'
                  : idx < step
                  ? 'w-2.5 bg-pink-300'
                  : 'w-2.5 bg-indigo-200/35'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="art-intro-skip-btn"
          onClick={() => {
            audioEngine.playSfx('tap');
            onSkip();
          }}
          className="game-btn inline-flex items-center gap-1 rounded-xl border border-white/15 bg-indigo-950/85 px-2.5 py-1.5 text-xs font-extrabold text-indigo-100 hover:bg-indigo-900"
        >
          <span>Пропустить</span>
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Stage */}
      <div className="relative z-10 mx-auto my-1.5 flex w-full max-w-md flex-1 min-h-0 flex-col gap-2.5">
        <div className="relative h-[29.5dvh] min-h-[172px] max-h-[250px] w-full shrink-0 overflow-hidden rounded-[24px] border-2 border-amber-300/45 bg-[#120f2b] shadow-[0_12px_32px_rgba(0,0,0,0.48)]">
          {step === 0 && <SceneMagicAtelier />}
          {step === 1 && <SceneToolsAndGradients />}
          {step === 2 && <SceneGalleryWall />}
        </div>

        <div className="flex flex-1 min-h-0 flex-col rounded-3xl border border-amber-200/25 bg-gradient-to-b from-[#23194a]/90 to-[#141133]/94 px-3.5 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.34)] backdrop-blur-md">
          <div className="shrink-0 text-center pb-1.5 border-b border-amber-200/15">
            <div className="inline-flex items-center gap-1 text-[10px] font-black uppercase tracking-[0.14em] text-amber-300">
              <Sparkles className="w-3 h-3" />
              <span>{current.badge}</span>
            </div>
            <h2 className="mt-0.5 font-display text-base sm:text-xl font-black text-white leading-tight">
              {current.title}
            </h2>
          </div>

          <div
            ref={textScrollRef}
            className="flex-1 min-h-0 overflow-y-auto no-scrollbar pt-2 space-y-2"
          >
            {current.paragraphs.map((p, idx) => (
              <p
                key={idx}
                className="text-[12.5px] sm:text-[14px] font-semibold text-indigo-50/95 leading-[1.45]"
              >
                {p}
              </p>
            ))}

            {current.quote && (
              <blockquote className="rounded-2xl border-l-[3px] border-pink-300 bg-pink-400/10 px-3 py-1.5 text-[12px] italic font-bold text-pink-100 leading-snug">
                {current.quote}
              </blockquote>
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="relative z-10 mx-auto flex w-full max-w-md items-center gap-2.5 shrink-0">
        {step > 0 && (
          <button
            type="button"
            data-testid="art-intro-prev-btn"
            aria-label="Назад"
            onClick={() => {
              audioEngine.playSfx('pageFlip');
              setStep((s) => Math.max(0, s - 1));
            }}
            className="game-btn flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/30 bg-indigo-950/90 text-indigo-100 hover:bg-indigo-900"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
        )}

        <button
          type="button"
          data-testid="art-intro-next-btn"
          onClick={() => {
            if (isLast) {
              audioEngine.playSfx('brushFill');
              onComplete();
            } else {
              audioEngine.playSfx('pageFlip');
              setStep((s) => s + 1);
            }
          }}
          className={`game-btn flex flex-1 min-h-[52px] items-center justify-center gap-2 rounded-3xl border-b-4 px-5 font-display text-base font-black text-slate-950 shadow-lg hover:brightness-105 active:translate-y-0.5 transition ${
            isLast
              ? 'border-emerald-600 bg-[#10b981]'
              : 'border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400'
          }`}
        >
          {isLast && <Palette className="w-5 h-5" />}
          <span>{isLast ? 'В Мастерскую!' : 'Дальше'}</span>
          {!isLast && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
