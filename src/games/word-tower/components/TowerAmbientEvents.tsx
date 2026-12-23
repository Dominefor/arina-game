import React, {useEffect, useRef, useState} from 'react';
import type {SfxName} from '../../../audio/AudioEngine';

export type AmbientCreatureKind =
  | 'frog'
  | 'bird'
  | 'butterfly'
  | 'squirrel'
  | 'spider'
  | 'post-owl'
  | 'balloon'
  | 'ufo'
  | 'star'
  | 'dragon'
  | 'balloon-cat';

interface CreatureSpec {
  kind: AmbientCreatureKind;
  label: string;
  speech: string;
  sfx: SfxName;
  animClass: string;
  posClass: string;
}

const LOW_CREATURES: CreatureSpec[] = [
  {kind: 'frog', label: 'Поймать лягушонка', speech: 'Ква!', sfx: 'creatureFrog', animClass: 'animate-wt-frog-hop', posClass: 'left-2 bottom-5'},
  {kind: 'bird', label: 'Поймать синичку', speech: 'Пи-пи!', sfx: 'creatureBird', animClass: 'animate-wt-balloon-float', posClass: 'left-2 top-[48%]'},
  {kind: 'butterfly', label: 'Поймать бабочку', speech: 'Порх!', sfx: 'creatureChime', animClass: 'animate-wt-ufo-zip', posClass: 'left-2 top-[34%]'},
  {kind: 'squirrel', label: 'Поймать белочку', speech: 'Цок!', sfx: 'pet', animClass: 'animate-wt-frog-hop', posClass: 'left-4 bottom-8'},
];

const MID_CREATURES: CreatureSpec[] = [
  {kind: 'spider', label: 'Поймать паучка-акробата', speech: 'Прыг!', sfx: 'creatureSpider', animClass: 'animate-wt-spider-drop', posClass: 'right-12 top-6'},
  {kind: 'post-owl', label: 'Поймать почтовую сову', speech: 'Угу!', sfx: 'owlHoot', animClass: 'animate-wt-ufo-zip', posClass: 'left-2 top-[28%]'},
  {kind: 'balloon', label: 'Поймать воздушный шар', speech: 'Привет!', sfx: 'creatureChime', animClass: 'animate-wt-balloon-float', posClass: 'left-4 top-[54%]'},
];

const HIGH_CREATURES: CreatureSpec[] = [
  {kind: 'ufo', label: 'Поймать зелёную тарелку НЛО', speech: 'Бип-буп!', sfx: 'creatureUfo', animClass: 'animate-wt-ufo-zip', posClass: 'left-2 top-[22%]'},
  {kind: 'star', label: 'Поймать падающую звезду', speech: 'Загадай!', sfx: 'creatureChime', animClass: 'animate-wt-star-streak', posClass: 'right-4 top-8'},
  {kind: 'dragon', label: 'Поймать дракончика', speech: 'Пых!', sfx: 'creatureDragon', animClass: 'animate-wt-ufo-zip', posClass: 'left-2 top-[32%]'},
  {kind: 'balloon-cat', label: 'Поймать кота на шариках', speech: 'Мяу!', sfx: 'pet', animClass: 'animate-wt-balloon-float', posClass: 'left-6 top-[56%]'},
];

export function pickAmbientPoolForFloor(floor: number): CreatureSpec[] {
  if (floor <= 4) return LOW_CREATURES;
  if (floor <= 7) return [...LOW_CREATURES, ...MID_CREATURES];
  if (floor <= 9) return MID_CREATURES;
  if (floor <= 18) return [...MID_CREATURES, ...HIGH_CREATURES];
  return HIGH_CREATURES;
}

const renderCreatureSvg = (kind: AmbientCreatureKind): React.ReactNode => {
  switch (kind) {
    case 'spider':
      return (
        <svg viewBox="0 0 56 68" className="h-14 w-12 drop-shadow-lg" aria-hidden="true">
          {/* Silver web thread */}
          <line x1="28" y1="0" x2="28" y2="28" stroke="#e2e8f0" strokeWidth="1.6" strokeDasharray="2 2" />
          {/* Legs */}
          <path d="M20,38 L8,31 M20,42 L6,43 M21,46 L10,54 M36,38 L48,31 M36,42 L50,43 M35,46 L46,54" stroke="#1e1b4b" strokeWidth="2.4" strokeLinecap="round" />
          {/* Fluffy body */}
          <circle cx="28" cy="43" r="10.5" fill="#312e81" stroke="#c4b5fd" strokeWidth="1.2" />
          {/* Cute red scarf */}
          <path d="M19,48 Q28,53 37,48 L35,53 Q28,56 21,53 Z" fill="#ef4444" />
          <path d="M33,50 L39,58 L35,59 L31,52 Z" fill="#dc2626" />
          {/* Big friendly eyes */}
          <circle cx="24" cy="41" r="3" fill="#ffffff" />
          <circle cx="32" cy="41" r="3" fill="#ffffff" />
          <circle cx="24.5" cy="41" r="1.4" fill="#0f172a" />
          <circle cx="32.5" cy="41" r="1.4" fill="#0f172a" />
          <path d="M25,45.5 Q28,47.5 31,45.5" stroke="#fde047" strokeWidth="1.4" fill="none" strokeLinecap="round" />
        </svg>
      );

    case 'ufo':
      return (
        <svg viewBox="0 0 64 46" className="h-11 w-14 drop-shadow-[0_0_12px_rgba(74,222,128,0.65)]" aria-hidden="true">
          {/* Soft tractor beam */}
          <polygon points="24,30 40,30 48,45 16,45" fill="#86efac" opacity="0.28" />
          {/* Glass dome */}
          <path d="M20,21 A12,11 0 0 1 44,21 Z" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.5" />
          {/* Friendly green alien */}
          <circle cx="32" cy="18" r="4.5" fill="#4ade80" />
          <circle cx="30.5" cy="17.5" r="1" fill="#0f172a" />
          <circle cx="33.5" cy="17.5" r="1" fill="#0f172a" />
          {/* Saucer disc */}
          <ellipse cx="32" cy="24" rx="22" ry="7" fill="#22c55e" stroke="#bbf7d0" strokeWidth="1.6" />
          {/* Blinking rim lights */}
          <circle cx="17" cy="24" r="2.2" fill="#fde047" />
          <circle cx="27" cy="26.5" r="2.2" fill="#f472b6" />
          <circle cx="37" cy="26.5" r="2.2" fill="#38bdf8" />
          <circle cx="47" cy="24" r="2.2" fill="#fde047" />
        </svg>
      );

    case 'frog':
      return (
        <svg viewBox="0 0 54 44" className="h-10 w-12 drop-shadow-md" aria-hidden="true">
          <ellipse cx="27" cy="29" rx="14" ry="10" fill="#4ade80" stroke="#15803d" strokeWidth="1.8" />
          <ellipse cx="27" cy="32" rx="9" ry="5.5" fill="#dcfce7" />
          <circle cx="20" cy="17" r="5" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
          <circle cx="34" cy="17" r="5" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
          <circle cx="20" cy="17" r="2.5" fill="#ffffff" />
          <circle cx="34" cy="17" r="2.5" fill="#ffffff" />
          <circle cx="20.5" cy="17" r="1.2" fill="#0f172a" />
          <circle cx="34.5" cy="17" r="1.2" fill="#0f172a" />
          <path d="M21,26 Q27,30 33,26" stroke="#14532d" strokeWidth="1.6" fill="none" strokeLinecap="round" />
          <ellipse cx="14" cy="36" rx="5" ry="2.6" fill="#22c55e" />
          <ellipse cx="40" cy="36" rx="5" ry="2.6" fill="#22c55e" />
        </svg>
      );

    case 'bird':
      return (
        <svg viewBox="0 0 52 44" className="h-10 w-11 drop-shadow-md" aria-hidden="true">
          <ellipse cx="25" cy="25" rx="12" ry="9" fill="#facc15" stroke="#1e293b" strokeWidth="1.4" />
          <circle cx="34" cy="19" r="6.5" fill="#1e293b" />
          <ellipse cx="36" cy="19.5" rx="3" ry="2.2" fill="#ffffff" />
          <circle cx="35.5" cy="18.5" r="1" fill="#0f172a" />
          <polygon points="40,19 46,20.5 40,22" fill="#f97316" />
          <path d="M22,22 Q13,12 10,18 Q15,24 22,25 Z" fill="#38bdf8" />
          <path d="M13,27 L6,24" stroke="#1e293b" strokeWidth="3" strokeLinecap="round" />
        </svg>
      );

    case 'butterfly':
      return (
        <svg viewBox="0 0 52 44" className="h-10 w-11 drop-shadow-md" aria-hidden="true">
          <ellipse cx="18" cy="18" rx="9" ry="7" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.2" />
          <ellipse cx="34" cy="18" rx="9" ry="7" fill="#f472b6" stroke="#fbcfe8" strokeWidth="1.2" />
          <ellipse cx="19" cy="29" rx="7" ry="6" fill="#c084fc" />
          <ellipse cx="33" cy="29" rx="7" ry="6" fill="#c084fc" />
          <rect x="24.5" y="13" width="3" height="20" rx="1.5" fill="#312e81" />
          <circle cx="17" cy="18" r="2.2" fill="#fde047" />
          <circle cx="35" cy="18" r="2.2" fill="#fde047" />
        </svg>
      );

    case 'squirrel':
      return (
        <svg viewBox="0 0 54 46" className="h-10 w-12 drop-shadow-md" aria-hidden="true">
          <path d="M18,34 Q6,26 11,13 Q17,7 22,18 Q20,27 22,34 Z" fill="#ea580c" />
          <ellipse cx="28" cy="29" rx="8.5" ry="9" fill="#f97316" />
          <circle cx="34" cy="19" r="6" fill="#f97316" />
          <polygon points="31,14 33,8 35,13" fill="#ea580c" />
          <circle cx="35.5" cy="18.5" r="1.2" fill="#0f172a" />
          <ellipse cx="40" cy="28" rx="3.2" ry="4" fill="#92400e" />
        </svg>
      );

    case 'post-owl':
      return (
        <svg viewBox="0 0 58 46" className="h-10 w-12 drop-shadow-md" aria-hidden="true">
          <ellipse cx="29" cy="22" rx="11" ry="9" fill="#92400e" />
          <path d="M18,20 Q7,12 10,24 Q16,25 21,23 Z" fill="#78350f" />
          <path d="M40,20 Q51,12 48,24 Q42,25 37,23 Z" fill="#78350f" />
          <circle cx="26" cy="18" r="2.5" fill="#fef08a" />
          <circle cx="32" cy="18" r="2.5" fill="#fef08a" />
          <circle cx="26" cy="18" r="1" fill="#0f172a" />
          <circle cx="32" cy="18" r="1" fill="#0f172a" />
          <rect x="22" y="30" width="14" height="10" rx="1.5" fill="#fef3c7" stroke="#b45309" strokeWidth="1.2" />
          <polyline points="22,30 29,35 36,30" fill="none" stroke="#b45309" strokeWidth="1.2" />
          <circle cx="29" cy="35" r="1.8" fill="#ef4444" />
        </svg>
      );

    case 'balloon':
      return (
        <svg viewBox="0 0 50 62" className="h-13 w-10 drop-shadow-lg" aria-hidden="true">
          <ellipse cx="25" cy="22" rx="15" ry="17" fill="#fb7185" stroke="#fecdd3" strokeWidth="1.4" />
          <path d="M25,5 Q33,22 25,39 Q17,22 25,5 Z" fill="#fde047" opacity="0.75" />
          <line x1="19" y1="38" x2="21" y2="48" stroke="#fde68a" strokeWidth="1.4" />
          <line x1="31" y1="38" x2="29" y2="48" stroke="#fde68a" strokeWidth="1.4" />
          <rect x="19" y="48" width="12" height="8" rx="2" fill="#92400e" stroke="#f59e0b" strokeWidth="1.2" />
        </svg>
      );

    case 'star':
      return (
        <svg viewBox="0 0 64 40" className="h-10 w-14 drop-shadow-[0_0_12px_rgba(253,224,71,0.9)]" aria-hidden="true">
          <path d="M20,20 L58,8 L52,18 L24,25 Z" fill="#fef08a" opacity="0.65" />
          <polygon points="18,8 21,16 30,16 23,21 25,30 18,24 11,30 13,21 6,16 15,16" fill="#fde047" stroke="#ffffff" strokeWidth="1.2" />
        </svg>
      );

    case 'dragon':
      return (
        <svg viewBox="0 0 60 46" className="h-10 w-13 drop-shadow-md" aria-hidden="true">
          <polygon points="24,18 14,8 28,15" fill="#fb923c" />
          <ellipse cx="30" cy="27" rx="12" ry="8" fill="#10b981" stroke="#065f46" strokeWidth="1.4" />
          <circle cx="42" cy="21" r="6" fill="#34d399" />
          <circle cx="43.5" cy="20" r="1.2" fill="#0f172a" />
          <circle cx="51" cy="22" r="2.8" fill="#f97316" />
          <circle cx="52" cy="22" r="1.4" fill="#fde047" />
          <path d="M18,29 L8,24" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );

    case 'balloon-cat':
    default:
      return (
        <svg viewBox="0 0 54 66" className="h-14 w-12 drop-shadow-lg" aria-hidden="true">
          <circle cx="19" cy="14" r="8" fill="#f472b6" />
          <circle cx="35" cy="12" r="8" fill="#38bdf8" />
          <circle cx="27" cy="20" r="8" fill="#fde047" />
          <line x1="19" y1="22" x2="27" y2="38" stroke="#f8fafc" strokeWidth="1.2" />
          <line x1="35" y1="20" x2="27" y2="38" stroke="#f8fafc" strokeWidth="1.2" />
          <line x1="27" y1="28" x2="27" y2="38" stroke="#f8fafc" strokeWidth="1.2" />
          <ellipse cx="27" cy="48" rx="9" ry="7.5" fill="#fb923c" />
          <circle cx="27" cy="39" r="6" fill="#fb923c" />
          <polygon points="22,35 23,29 26,34" fill="#ea580c" />
          <polygon points="28,34 31,29 32,35" fill="#ea580c" />
          <circle cx="25" cy="39" r="1" fill="#0f172a" />
          <circle cx="29" cy="39" r="1" fill="#0f172a" />
        </svg>
      );
  }
};

interface TowerAmbientEventsProps {
  floor: number;
  onCatchCreature: (sfx: SfxName, speech: string, kind: AmbientCreatureKind) => {
    awardedDiamonds: number;
  };
}

export const TowerAmbientEvents: React.FC<TowerAmbientEventsProps> = ({
  floor,
  onCatchCreature,
}) => {
  const [active, setActive] = useState<{key: number; spec: CreatureSpec} | null>(null);
  const [pop, setPop] = useState<{
    key: number;
    speech: string;
    diamonds: number;
    posClass: string;
  } | null>(null);
  const timerRef = useRef<number | null>(null);
  const popTimerRef = useRef<number | null>(null);
  const keySeqRef = useRef(0);

  useEffect(() => {
    const scheduleNext = (delayMs: number) => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      timerRef.current = window.setTimeout(() => {
        const pool = pickAmbientPoolForFloor(floor);
        const picked = pool[Math.floor(Math.random() * pool.length)];
        keySeqRef.current += 1;
        setActive({key: keySeqRef.current, spec: picked});
        // Schedule next spawn 12–19 seconds later
        scheduleNext(12000 + Math.floor(Math.random() * 7000));
      }, delayMs);
    };

    // First discovery spawn after 7.5s, then 12–19s intervals
    scheduleNext(7500);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    };
  }, [floor]);

  const handleTap = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!active) return;
    const {spec, key} = active;
    setActive(null);
    const res = onCatchCreature(spec.sfx, spec.speech, spec.kind);
    setPop({
      key,
      speech: spec.speech,
      diamonds: res.awardedDiamonds,
      posClass: spec.posClass,
    });
    if (popTimerRef.current) window.clearTimeout(popTimerRef.current);
    popTimerRef.current = window.setTimeout(() => setPop(null), 1300);
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden">
      {active && (
        <button
          key={`ambient-${active.key}`}
          type="button"
          data-testid="wt-ambient-event"
          data-ambient-kind={active.spec.kind}
          aria-label={active.spec.label}
          onClick={handleTap}
          onAnimationEnd={() => setActive(null)}
          className={`pointer-events-auto game-btn absolute ${active.spec.posClass} ${active.spec.animClass} flex items-center justify-center rounded-full p-1 focus:outline-none`}
        >
          {renderCreatureSvg(active.spec.kind)}
        </button>
      )}

      {pop && (
        <div
          key={`pop-${pop.key}`}
          data-testid="wt-ambient-pop"
          className={`pointer-events-none absolute ${pop.posClass} animate-wt-diamond-fly flex items-center gap-1 whitespace-nowrap rounded-full border border-amber-200 bg-[#27153f]/95 px-2.5 py-1 text-xs font-black text-amber-200 shadow-xl`}
        >
          <span>💖 {pop.speech}</span>
          {pop.diamonds > 0 && (
            <span className="rounded-full bg-amber-300 px-1.5 py-0.5 text-[10px] font-black text-slate-950">
              +{pop.diamonds} 💎
            </span>
          )}
        </div>
      )}
    </div>
  );
};
