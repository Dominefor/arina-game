import React, {useEffect, useRef, useState} from 'react';
import {ChevronLeft, ChevronRight, Flame, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';

interface MathForestOnboardingProps {
  onComplete: () => void;
  onSkip: () => void;
}

interface SlideSpec {
  id: string;
  badge: string;
  title: string;
  paragraphs: string[];
  quote?: string;
}

const SLIDES: SlideSpec[] = [
  {
    id: 'portal-call',
    badge: 'Глава 1 • Шахты',
    title: 'Зов Изумрудного Портала',
    paragraphs: [
      'Когда тени унесли тёплые искры Большого Костра, древние числа спрятались глубоко под землёй — в хрустальных залах под Изумрудным Порталом.',
      'Внутри шахт дремлют каменные и лесные стражи. Каждый твой верный ответ вспыхивает золотой искрой, зажигает кристаллы вдоль тропы и возвращает свет в лагерь.',
    ],
    quote: 'Не торопись: спокойная мысль светит ярче любого факела.',
  },
  {
    id: 'crystal-ladder',
    badge: 'Глава 2 • Походы',
    title: 'Кристаллы, Секретные Знаки и Внимательность',
    paragraphs: [
      'Походы открываются постепенно: от тёплого сложения и вычитания — к умножению, делению, пропущенным числам, «Найди знак» и «Правда или Ложь».',
      'Ошибки здесь не поражение, а подсказка светлячка. Он тихонько подсветит правило, чтобы следующая попытка точно получилась!',
    ],
  },
  {
    id: 'enemy-statuses',
    badge: 'Глава 3 • Магия боя',
    title: 'Статусы врагов и Супер-Удар',
    paragraphs: [
      'У монстров в шахте бывают особые характеры — по значку рядом сразу видно, как лучше к ним подступиться.',
      'Четыре точных ответа подряд заряжают Супер-Удар! Он бьёт мощной волной света, а лишний урон сам перелетает на следующего стража.',
    ],
  },
  {
    id: 'boss-defense',
    badge: 'Глава 4 • Оборона',
    title: 'Тревога у Костра: Оборона от Босса',
    paragraphs: [
      'Когда наступает Ночь Босса, битва переносится прямо на родную поляну к Большому Костру! Спасённые зверьки болеют за тебя со скамеек.',
      'Каждый верный ответ раздувает пламя и отбрасывает Тень назад, принося двойную награду алмазов и дров.',
    ],
    quote: 'Готова осветить шахты и защитить друзей?',
  },
];

const AMBIENT_SPARKS = [
  {left: '9%', top: '14%', size: 2.5, delay: '0s'},
  {left: '26%', top: '7%', size: 2, delay: '0.7s'},
  {left: '58%', top: '10%', size: 1.8, delay: '1.3s'},
  {left: '86%', top: '16%', size: 2.4, delay: '0.4s'},
  {left: '14%', top: '86%', size: 2.2, delay: '1.1s'},
  {left: '82%', top: '88%', size: 2, delay: '0.2s'},
];

const ENEMY_TRAITS = [
  {emoji: '🛡️', label: 'Броня', hint: 'Панцирь гасит 1-й удар. Кирка или Супер пробивают сразу!', cls: 'border-slate-300/35 bg-slate-800/70 text-slate-100'},
  {emoji: '⚡', label: 'Шустрый', hint: 'Быстрее окно крита, но за крит даёт +2 💎!', cls: 'border-amber-300/40 bg-amber-950/55 text-amber-100'},
  {emoji: '🎭', label: 'Хитрюга', hint: 'Чаще прячет знаки и задачи на внимательность!', cls: 'border-fuchsia-300/40 bg-fuchsia-950/55 text-fuchsia-100'},
  {emoji: '❄️', label: 'Ледяной', hint: 'Получает +25% урона от Супер-Удара!', cls: 'border-sky-300/40 bg-sky-950/55 text-sky-100'},
  {emoji: '✨', label: 'Призовой', hint: 'Дарит больше алмазов', cls: 'border-emerald-300/45 bg-emerald-950/55 text-emerald-100'},
];

const ScenePortalMine: React.FC = () => (
  <svg viewBox="0 0 360 210" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="mfBg1" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#08242b" />
        <stop offset="55%" stopColor="#0f3d3e" />
        <stop offset="100%" stopColor="#121738" />
      </linearGradient>
      <radialGradient id="mfPortalGlow" cx="50%" cy="52%" r="46%">
        <stop offset="0%" stopColor="#6ee7b7" stopOpacity="0.95" />
        <stop offset="50%" stopColor="#2dd4bf" stopOpacity="0.45" />
        <stop offset="100%" stopColor="#0f3d3e" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="360" height="210" fill="url(#mfBg1)" />
    {/* Distant rocky vault */}
    <path d="M0 155 Q60 110 120 138 T240 128 T360 150 L360 210 L0 210 Z" fill="#0d2630" />
    <path d="M0 175 Q90 150 180 170 T360 165 L360 210 L0 210 Z" fill="#0a1c28" />
    {/* Hanging crystals */}
    <polygon points="44,0 56,0 50,36" fill="#34d399" opacity="0.65" />
    <polygon points="62,0 70,0 66,24" fill="#2dd4bf" opacity="0.55" />
    <polygon points="292,0 304,0 298,42" fill="#38bdf8" opacity="0.6" />
    <polygon points="312,0 322,0 317,28" fill="#a78bfa" opacity="0.55" />
    {/* Glowing Portal Vortex with carved stone seams & runes */}
    <circle cx="180" cy="108" r="88" fill="url(#mfPortalGlow)" />
    <rect x="128" y="38" width="104" height="128" rx="34" fill="#334155" stroke="#1e293b" strokeWidth="3.5" />
    <rect x="138" y="48" width="84" height="108" rx="28" fill="#134e4a" stroke="#475569" strokeWidth="2" />
    <ellipse cx="180" cy="104" rx="32" ry="44" fill="#2dd4bf" opacity="0.72" />
    <ellipse cx="180" cy="104" rx="24" ry="35" fill="none" stroke="#e0f2fe" strokeWidth="2" strokeDasharray="7 5" opacity="0.8" />
    <ellipse cx="180" cy="104" rx="16" ry="26" fill="#99f6e4" opacity="0.85" />
    <ellipse cx="180" cy="104" rx="9" ry="15" fill="#fef08a" opacity="0.8" />
    {/* Embedded emerald & crystal rune stones on arch */}
    <polygon points="180,26 189,38 180,48 171,38" fill="#34d399" stroke="#064e3b" strokeWidth="2" />
    <circle cx="133" cy="92" r="3" fill="#22d3ee" />
    <circle cx="227" cy="92" r="3" fill="#f472b6" />
    <line x1="128" y1="74" x2="138" y2="74" stroke="#1e293b" strokeWidth="2.5" />
    <line x1="222" y1="74" x2="232" y2="74" stroke="#1e293b" strokeWidth="2.5" />
    {/* Floating emerald & gold crystals */}
    <polygon points="88,128 96,112 104,128 96,144" fill="#34d399" stroke="#a7f3d0" strokeWidth="1.5" />
    <polygon points="258,122 268,104 278,122 268,140" fill="#fde047" stroke="#fef9c3" strokeWidth="1.5" />
    <polygon points="56,160 66,136 76,160" fill="#2dd4bf" opacity="0.85" />
    <polygon points="294,158 306,130 318,158" fill="#a78bfa" opacity="0.85" />
    {/* Sleepy friendly monster silhouettes in side shadows */}
    <g opacity="0.75">
      <rect x="26" y="132" width="24" height="24" rx="7" fill="#1e293b" />
      <circle cx="34" cy="142" r="2.2" fill="#6ee7b7" />
      <circle cx="42" cy="142" r="2.2" fill="#6ee7b7" />
    </g>
    <g opacity="0.7">
      <ellipse cx="322" cy="138" rx="15" ry="13" fill="#1e1b4b" />
      <circle cx="317" cy="137" r="2.2" fill="#fde047" />
      <circle cx="327" cy="137" r="2.2" fill="#fde047" />
    </g>
    {/* Golden sparks */}
    <circle cx="122" cy="76" r="3.5" fill="#fde047" className="animate-twinkle" />
    <circle cx="242" cy="70" r="3" fill="#fde047" className="animate-twinkle" style={{animationDelay: '0.6s'}} />
    <circle cx="180" cy="36" r="3.5" fill="#a7f3d0" className="animate-twinkle" style={{animationDelay: '1.1s'}} />
  </svg>
);

const SceneCrystalLadder: React.FC = () => (
  <div className="relative flex h-full w-full flex-col items-center justify-between overflow-hidden bg-gradient-to-b from-[#131b47] via-[#1c235c] to-[#0f363c] p-3.5">
    <div className="pointer-events-none absolute -top-10 left-1/2 h-28 w-56 -translate-x-1/2 rounded-full bg-amber-300/15 blur-2xl" />
    <div className="text-[10.5px] font-black uppercase tracking-wider text-emerald-200">
      Путь открытий в шахте
    </div>
    <div className="grid w-full grid-cols-5 gap-1.5 items-end">
      {[
        {sym: '+ −', label: 'Старт', h: 'h-14', bg: 'from-amber-400/90 to-orange-500/80', text: 'text-slate-950'},
        {sym: '× ÷', label: 'Таблицы', h: 'h-18', bg: 'from-emerald-400/90 to-teal-500/80', text: 'text-slate-950'},
        {sym: '?', label: 'Пропуск', h: 'h-22', bg: 'from-sky-400/90 to-cyan-500/80', text: 'text-slate-950'},
        {sym: '[?]', label: 'Знаки', h: 'h-26', bg: 'from-violet-400/90 to-purple-500/80', text: 'text-white'},
        {sym: '✓/✗', label: 'Правда', h: 'h-30', bg: 'from-pink-400/90 to-rose-500/80', text: 'text-white'},
      ].map((step, i) => (
        <div key={step.sym} className="flex flex-col items-center gap-1">
          <div
            className={`${step.h} w-full rounded-2xl border border-white/25 bg-gradient-to-b ${step.bg} ${step.text} flex flex-col items-center justify-center px-1 shadow-lg`}
          >
            <span className="font-mono-nums text-xs sm:text-sm font-black leading-none">{step.sym}</span>
            <span className="mt-1 text-[8.5px] font-extrabold opacity-90 text-center leading-tight">
              {step.label}
            </span>
          </div>
          <span className="h-1.5 w-1.5 rounded-full bg-amber-200/80" style={{opacity: 0.4 + i * 0.15}} />
        </div>
      ))}
    </div>
    <div className="flex items-center gap-2 rounded-full border border-amber-300/45 bg-black/35 px-3 py-1 text-[11px] font-extrabold text-amber-100">
      <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
      <span>Ошибка — это подсказка светлячка, не проигрыш!</span>
    </div>
  </div>
);

const SceneStatusesAndSuper: React.FC = () => (
  <div className="flex h-full w-full flex-col justify-between gap-1.5 bg-gradient-to-b from-[#1f1647] via-[#1b224c] to-[#112f36] p-2.5 overflow-y-auto no-scrollbar">
    <div className="grid grid-cols-2 gap-1.5">
      {ENEMY_TRAITS.slice(0, 4).map((t) => (
        <div
          key={t.label}
          className={`flex items-start gap-1.5 rounded-xl border px-2 py-1.5 ${t.cls}`}
        >
          <span className="text-base leading-none shrink-0 mt-0.5">{t.emoji}</span>
          <div className="min-w-0">
            <div className="text-[11px] font-black leading-tight">{t.label}</div>
            <div className="mt-0.5 text-[10px] sm:text-[11px] opacity-90 leading-snug">{t.hint}</div>
          </div>
        </div>
      ))}
    </div>
    <div className={`flex items-center justify-center gap-2 rounded-xl border px-2.5 py-1.5 ${ENEMY_TRAITS[4].cls}`}>
      <span className="text-base leading-none">{ENEMY_TRAITS[4].emoji}</span>
      <span className="text-[11px] font-black">Призовой:</span>
      <span className="text-[10.5px] font-bold opacity-90">редкий гость с бонусом 💎!</span>
    </div>
    <div className="rounded-2xl border border-amber-300/45 bg-black/35 px-3 py-2 flex items-center justify-between gap-2">
      <div className="flex items-center gap-1">
        {[0, 1, 2, 3].map((i) => (
          <span
            key={i}
            className="h-4 w-5 rounded-md border border-amber-200/70 bg-gradient-to-b from-amber-300 to-orange-500 shadow-[0_0_8px_rgba(251,191,36,0.55)]"
          />
        ))}
      </div>
      <div className="text-[10.5px] font-black text-amber-200 text-right leading-tight">
        ⚡ Супер-Удар готов!
        <div className="text-[9.5px] font-bold text-indigo-100/85">Перенос урона дальше</div>
      </div>
    </div>
  </div>
);

const SceneCampfireDefense: React.FC = () => (
  <svg viewBox="0 0 360 210" className="w-full h-full object-cover" aria-hidden="true">
    <defs>
      <linearGradient id="mfDefSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#120c2c" />
        <stop offset="60%" stopColor="#2a164c" />
        <stop offset="100%" stopColor="#143234" />
      </linearGradient>
      <radialGradient id="mfFireAura" cx="50%" cy="68%" r="44%">
        <stop offset="0%" stopColor="#fb923c" stopOpacity="0.88" />
        <stop offset="48%" stopColor="#f59e0b" stopOpacity="0.32" />
        <stop offset="100%" stopColor="#2a164c" stopOpacity="0" />
      </radialGradient>
    </defs>
    <rect width="360" height="210" fill="url(#mfDefSky)" />
    {/* Stars */}
    <circle cx="42" cy="28" r="2" fill="#fef3c7" className="animate-twinkle" />
    <circle cx="118" cy="18" r="1.8" fill="#fef3c7" className="animate-twinkle" style={{animationDelay: '0.5s'}} />
    <circle cx="246" cy="24" r="2" fill="#fef3c7" className="animate-twinkle" style={{animationDelay: '1.1s'}} />
    {/* Forest ridge */}
    <polygon points="0,152 28,96 56,152" fill="#0f2f30" />
    <polygon points="34,158 64,106 94,158" fill="#133d3a" />
    <polygon points="274,158 304,104 334,158" fill="#133d3a" />
    <polygon points="308,152 336,92 364,152" fill="#0f2f30" />
    {/* Clearing ground */}
    <ellipse cx="180" cy="192" rx="195" ry="56" fill="#163c3a" />
    {/* Warm expanding light barrier pushing Shadow back */}
    <circle cx="180" cy="144" r="120" fill="url(#mfFireAura)" />
    <path d="M98 134 A88 88 0 0 1 262 134" fill="none" stroke="#fde047" strokeWidth="2.5" strokeDasharray="7 5" opacity="0.7" />
    {/* Dramatic Shadow Deer boss silhouette on right */}
    <g transform="translate(268, 56)" opacity="0.88">
      <path d="M22 24 L8 4 M16 14 L4 12 M34 24 L48 4 M40 14 L52 12" stroke="#f472b6" strokeWidth="3.2" strokeLinecap="round" />
      <ellipse cx="28" cy="40" rx="14" ry="18" fill="#1e1038" stroke="#c084fc" strokeWidth="2" />
      <circle cx="23" cy="37" r="2.8" fill="#fde047" />
      <circle cx="33" cy="37" r="2.8" fill="#fde047" />
      <path d="M18 58 Q28 84 12 96 L46 96 Q32 82 38 58 Z" fill="#120926" />
    </g>
    {/* Glowing center campfire */}
    <g transform="translate(136, 108)">
      <ellipse cx="44" cy="54" rx="34" ry="10" fill="#475569" opacity="0.75" />
      <rect x="20" y="46" width="48" height="9" rx="4.5" transform="rotate(-11 44 50)" fill="#78350f" />
      <rect x="20" y="46" width="48" height="9" rx="4.5" transform="rotate(11 44 50)" fill="#92400e" />
      <g className="animate-flame">
        <path d="M44 2 C64 22 62 46 44 50 C26 46 24 22 44 2 Z" fill="#f97316" />
        <path d="M44 15 C56 28 54 44 44 48 C34 44 32 28 44 15 Z" fill="#fde047" />
        <path d="M44 27 C49 34 48 43 44 45 C40 43 39 34 44 27 Z" fill="#fef9c3" />
      </g>
    </g>
    {/* Friendly cheering animal silhouettes sitting on left */}
    <g transform="translate(64, 128)">
      <circle cx="14" cy="18" r="10" fill="#d97706" />
      <ellipse cx="9" cy="8" rx="3" ry="6" fill="#f59e0b" />
      <ellipse cx="19" cy="8" rx="3" ry="6" fill="#f59e0b" />
      <circle cx="11" cy="17" r="1.4" fill="#1e1b4b" />
      <circle cx="17" cy="17" r="1.4" fill="#1e1b4b" />
      <text x="14" y="2" textAnchor="middle" fontSize="11">✨</text>
    </g>
    <g transform="translate(100, 134)">
      <circle cx="12" cy="14" r="9" fill="#f1f5f9" />
      <ellipse cx="8" cy="2" rx="2.6" ry="8" fill="#f1f5f9" />
      <ellipse cx="16" cy="2" rx="2.6" ry="8" fill="#f1f5f9" />
      <circle cx="9.5" cy="13" r="1.3" fill="#1e1b4b" />
      <circle cx="14.5" cy="13" r="1.3" fill="#1e1b4b" />
    </g>
    {/* Radiant hit pulse arrow from fire toward Shadow */}
    <path d="M214 118 Q242 104 268 102" fill="none" stroke="#fde047" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="6 6" />
  </svg>
);

export const MathForestOnboarding: React.FC<MathForestOnboardingProps> = ({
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
      data-testid="math-forest-onboarding"
      data-step={step + 1}
      role="dialog"
      aria-modal="true"
      aria-label={current.title}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col justify-between overflow-hidden bg-[radial-gradient(ellipse_at_50%_18%,#143d40_0%,#12163b_58%,#0b1924_100%)] px-4 pt-safe pb-nav-safe"
    >
      {/* Twinkling sparks backdrop */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {AMBIENT_SPARKS.map((s, idx) => (
          <span
            key={idx}
            style={{
              left: s.left,
              top: s.top,
              width: s.size,
              height: s.size,
              animationDelay: s.delay,
            }}
            className="animate-twinkle absolute rounded-full bg-emerald-200/80 shadow-[0_0_8px_#6ee7b7]"
          />
        ))}
      </div>

      {/* Top Bar: 4 dots + Skip */}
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
                  ? 'w-7 bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.75)]'
                  : idx < step
                  ? 'w-2.5 bg-amber-300'
                  : 'w-2.5 bg-indigo-200/35'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          data-testid="math-intro-skip-btn"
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
        <div className={`relative w-full shrink-0 overflow-hidden rounded-[24px] border-2 border-emerald-300/45 bg-[#0d1c2e] shadow-[0_12px_32px_rgba(0,0,0,0.48)] ${step === 2 ? 'min-h-[218px]' : 'h-[29.5dvh] min-h-[168px] max-h-[250px]'}`}>
          {step === 0 && <ScenePortalMine />}
          {step === 1 && <SceneCrystalLadder />}
          {step === 2 && <SceneStatusesAndSuper />}
          {step === 3 && <SceneCampfireDefense />}
        </div>

        {/* Readable Story Card with guaranteed scroll-to-top on slide switch */}
        <div className="flex flex-1 min-h-0 flex-col rounded-3xl border border-emerald-200/25 bg-gradient-to-b from-[#172348]/88 to-[#121633]/92 px-3.5 py-2.5 shadow-[0_10px_28px_rgba(0,0,0,0.34)] backdrop-blur-md">
          <div className="shrink-0 text-center pb-1.5 border-b border-emerald-200/15">
            <div className="text-[10px] font-black uppercase tracking-[0.14em] text-emerald-300">
              {current.badge}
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
                className="text-[12.5px] sm:text-[14px] font-semibold text-indigo-50/95 leading-[1.42]"
              >
                {p}
              </p>
            ))}

            {current.quote && (
              <blockquote className="rounded-2xl border-l-[3px] border-amber-300 bg-amber-300/10 px-3 py-1.5 text-[12px] italic font-bold text-amber-100 leading-snug">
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
            data-testid="math-intro-prev-btn"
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
          data-testid="math-intro-next-btn"
          onClick={() => {
            if (isLast) {
              audioEngine.playSfx('portal');
              onComplete();
            } else {
              audioEngine.playSfx('pageFlip');
              setStep((s) => s + 1);
            }
          }}
          className={`game-btn flex flex-1 min-h-[52px] items-center justify-center gap-2 rounded-3xl border-b-4 px-5 font-display text-base font-black text-slate-950 shadow-lg hover:brightness-105 active:translate-y-0.5 transition ${
            isLast
              ? 'border-emerald-600 bg-gradient-to-r from-emerald-400 to-teal-300'
              : 'border-amber-600 bg-gradient-to-r from-amber-300 to-yellow-400'
          }`}
        >
          {isLast && <Flame className="w-5 h-5" />}
          <span>{isLast ? 'В первый поход!' : 'Дальше'}</span>
          {!isLast && <ChevronRight className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
};
