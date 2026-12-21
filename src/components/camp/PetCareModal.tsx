import React, {useState} from 'react';
import {Heart, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {rollPetTreatReward, type PetTreatReward} from '../../data/petCare';
import {getItemById} from '../../data/wardrobeCatalog';
import {getLocalDateKey} from '../../quests/questGenerator';
import type {PlayerState} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';

interface PetCareModalProps {
  state: PlayerState;
  onFeedPet: (reward: PetTreatReward, dateKey: string) => void;
  onClose: () => void;
}

interface FloatingParticle {
  id: number;
  x: number;
  text: string;
}

export const PetCareModal: React.FC<PetCareModalProps> = ({state, onFeedPet, onClose}) => {
  const todayKey = getLocalDateKey();
  const alreadyFedToday = state.lastPetFeedDate === todayKey;
  const petItem = getItemById(state.avatar.pet);
  const petName = petItem?.name ?? 'Лесной дружок';
  const petBonus = petItem?.petBonus ?? petItem?.description ?? 'Верный спутник Арины в лесу!';

  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [petBounce, setPetBounce] = useState<'idle' | 'pet' | 'feed'>('idle');
  const [lastReward, setLastReward] = useState<PetTreatReward | null>(null);
  const [moodText, setMoodText] = useState<string>(
    alreadyFedToday
      ? 'Сытый(ая) и довольный(ая) мурчит рядышком!'
      : 'Ждёт ласки и вкусную лесную ягодку!'
  );

  const spawnBurst = (symbols: string[]) => {
    const base = Date.now() + Math.floor(Math.random() * 1000);
    const items: FloatingParticle[] = symbols.map((text, idx) => ({
      id: base + idx,
      x: 22 + idx * 14 + (idx % 2 === 0 ? -4 : 4),
      text,
    }));
    setParticles((prev) => [...prev.slice(-10), ...items]);
    window.setTimeout(() => {
      const ids = new Set(items.map((i) => i.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1050);
  };

  const handlePet = () => {
    audioEngine.playSfx('pet');
    setPetBounce('pet');
    spawnBurst(['💛', '💕', '✨', '💛']);
    setMoodText(`${petName} счастливо ластится и благодарит тебя!`);
    window.setTimeout(() => setPetBounce('idle'), 520);
  };

  const handleFeed = () => {
    if (alreadyFedToday) return;
    const reward = rollPetTreatReward();
    audioEngine.playSfx('gemFind');
    setPetBounce('feed');
    spawnBurst(['🍓', '✨', reward.emoji, '💫', '💛']);
    setLastReward(reward);
    setMoodText(`${petName} скушал(а) ягодку, подпрыгнул(а) и принёс(ла) подарок: ${reward.label}!`);
    onFeedPet(reward, todayKey);
    window.setTimeout(() => setPetBounce('idle'), 780);
  };

  return (
    <div
      data-testid="pet-care-modal"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/78 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Забота о питомце: ${petName}`}
    >
      <div className="relative w-full max-w-xs overflow-hidden rounded-3xl border border-amber-300/45 bg-gradient-to-b from-[#2e1e59] via-[#1f1744] to-[#121633] p-5 text-center shadow-2xl space-y-4">
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('tap');
            onClose();
          }}
          aria-label="Закрыть карточку питомца"
          className="game-btn absolute right-3 top-3 rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="space-y-0.5 pr-6 text-left">
          <div className="text-[10px] font-black uppercase tracking-wider text-amber-300">
            Верный питомец
          </div>
          <h3 className="font-display text-xl font-black text-white leading-tight">{petName}</h3>
          <p className="text-[11px] font-semibold text-indigo-200 leading-snug">{petBonus}</p>
        </div>

        {/* Interactive Pet Stage */}
        <div className="relative flex h-36 items-center justify-center rounded-2xl border border-white/10 bg-[radial-gradient(ellipse_at_center,rgba(251,191,36,0.22)_0%,rgba(23,20,54,0.8)_72%)]">
          <button
            type="button"
            onClick={handlePet}
            aria-label="Погладить"
            className={`game-btn relative flex items-center justify-center rounded-full p-2 transition-transform duration-300 ${
              petBounce === 'feed'
                ? '-translate-y-4 scale-115'
                : petBounce === 'pet'
                ? 'scale-110 -rotate-3'
                : 'hover:scale-105'
            }`}
          >
            <PetSprite petId={state.avatar.pet} className="w-24 h-24 drop-shadow-2xl" />
          </button>

          {particles.map((p) => (
            <span
              key={p.id}
              style={{left: `${p.x}%`, top: '42%'}}
              className="pointer-events-none absolute -translate-x-1/2 animate-float-damage text-lg drop-shadow"
            >
              {p.text}
            </span>
          ))}
        </div>

        <p
          data-testid="pet-care-mood"
          className="rounded-2xl border border-white/10 bg-black/25 px-3 py-2 text-xs font-bold text-amber-100 leading-snug"
        >
          {moodText}
        </p>

        {lastReward && (
          <div
            data-testid="pet-care-reward-badge"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-300/50 bg-emerald-500/20 px-3 py-1 text-xs font-black text-emerald-200"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Подарок: {lastReward.label}</span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-2">
          <button
            type="button"
            data-testid="pet-care-pet-btn"
            onClick={handlePet}
            className="game-btn flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-pink-500 to-rose-400 py-2.5 text-sm font-black text-white shadow-lg hover:brightness-105"
          >
            <Heart className="w-4 h-4 fill-white" />
            <span>Погладить</span>
          </button>

          <button
            type="button"
            data-testid="pet-care-feed-btn"
            onClick={handleFeed}
            disabled={alreadyFedToday}
            className={`game-btn flex items-center justify-center gap-2 rounded-2xl py-2.5 text-xs font-black shadow transition ${
              alreadyFedToday
                ? 'border border-white/15 bg-indigo-950/70 text-indigo-300 cursor-default'
                : 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950 hover:brightness-105'
            }`}
          >
            <span>{alreadyFedToday ? '🍓 Уже накормлен(а) сегодня!' : '🍓 Угостить лесной ягодкой'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
