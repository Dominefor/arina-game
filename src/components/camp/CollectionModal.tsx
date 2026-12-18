import React, {useState} from 'react';
import {BookOpen, Crown, PawPrint, Skull, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {SAVED_ANIMALS_INFO} from '../../data/campfireProgress';
import {
  BOSS_MONSTERS,
  REGULAR_MONSTERS,
} from '../../games/math-forest/content/biomesAndMonsters';
import type {PlayerState} from '../../types/game';
import {PetSprite} from '../avatar/PetSprite';
import {MonsterSprite} from '../monsters/MonsterSprite';

interface CollectionModalProps {
  state: PlayerState;
  onClose: () => void;
}

export const CollectionModal: React.FC<CollectionModalProps> = ({state, onClose}) => {
  const [tab, setTab] = useState<'animals' | 'monsters' | 'bosses'>('animals');
  const metIds = new Set(state.encounteredMonsters ?? []);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Коллекция — Дневник зверят и монстров"
    >
      <div className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-3xl border border-indigo-400/40 bg-[#19153d] p-4 sm:p-5 shadow-2xl">
        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/10">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-indigo-500/20 text-amber-300">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-black text-white leading-tight">
                Коллекция Леса
              </h2>
              <p className="text-[11px] text-indigo-200">
                Дневник спасённых зверят и встреченных монстров
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть коллекцию"
            className="game-btn rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Section Tabs */}
        <div className="grid grid-cols-3 gap-2 my-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              setTab('animals');
            }}
            className={`game-btn flex items-center justify-center gap-1 rounded-2xl py-2 text-xs font-extrabold ${
              tab === 'animals'
                ? 'bg-amber-400 text-slate-950'
                : 'bg-indigo-950 text-indigo-200'
            }`}
          >
            <PawPrint className="w-3.5 h-3.5" />
            <span>Зверята ({state.savedAnimals.length}/{SAVED_ANIMALS_INFO.length})</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              setTab('monsters');
            }}
            className={`game-btn flex items-center justify-center gap-1 rounded-2xl py-2 text-xs font-extrabold ${
              tab === 'monsters'
                ? 'bg-emerald-400 text-slate-950'
                : 'bg-indigo-950 text-indigo-200'
            }`}
          >
            <Skull className="w-3.5 h-3.5" />
            <span>
              Монстры ({REGULAR_MONSTERS.filter((m) => metIds.has(m.id)).length}/{REGULAR_MONSTERS.length})
            </span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              setTab('bosses');
            }}
            className={`game-btn flex items-center justify-center gap-1 rounded-2xl py-2 text-xs font-extrabold ${
              tab === 'bosses'
                ? 'bg-pink-500 text-white'
                : 'bg-indigo-950 text-indigo-200'
            }`}
          >
            <Crown className="w-3.5 h-3.5" />
            <span>
              Боссы ({BOSS_MONSTERS.filter((b) => metIds.has(b.id)).length}/{BOSS_MONSTERS.length})
            </span>
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
          {tab === 'animals' && (
            <div className="grid grid-cols-2 gap-2.5">
              {SAVED_ANIMALS_INFO.map((animal) => {
                const unlocked = state.savedAnimals.includes(animal.id);
                return (
                  <div
                    key={animal.id}
                    className={`rounded-2xl border p-3 flex flex-col items-center text-center ${
                      unlocked
                        ? 'border-amber-400/40 bg-indigo-950/75'
                        : 'border-white/10 bg-slate-950/60 opacity-60'
                    }`}
                  >
                    <div className={unlocked ? '' : 'grayscale brightness-50'}>
                      <PetSprite petId={animal.petId} className="w-14 h-16" />
                    </div>
                    <div className="mt-1 text-xs font-black text-white">
                      {unlocked ? animal.name : '???'}
                    </div>
                    <div className="mt-0.5 text-[10px] font-semibold text-indigo-200">
                      {unlocked ? animal.quotes[0] : animal.unlockDesc}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'monsters' && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {REGULAR_MONSTERS.map((m) => {
                const seen = metIds.has(m.id);
                return (
                  <div
                    key={m.id}
                    className={`rounded-2xl border p-2.5 flex flex-col items-center text-center ${
                      seen
                        ? 'border-emerald-400/35 bg-indigo-950/75'
                        : 'border-white/10 bg-slate-950/65 opacity-55'
                    }`}
                  >
                    <div className={seen ? '' : 'brightness-0 opacity-65'}>
                      <MonsterSprite monster={m} className="w-16 h-16" />
                    </div>
                    <div className="mt-1 text-[11px] font-black text-white leading-tight">
                      {seen ? m.name : 'Неизвестный монстр'}
                    </div>
                    <div className="text-[10px] text-indigo-300 mt-0.5">
                      {seen ? `HP ${m.baseHp}` : 'Встретится в шахте'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'bosses' && (
            <div className="grid grid-cols-2 gap-2.5">
              {BOSS_MONSTERS.map((b) => {
                const seen = metIds.has(b.id);
                return (
                  <div
                    key={b.id}
                    className={`rounded-2xl border p-3 flex flex-col items-center text-center ${
                      seen
                        ? 'border-pink-400/45 bg-gradient-to-b from-fuchsia-950/60 to-indigo-950/85'
                        : 'border-white/10 bg-slate-950/65 opacity-60'
                    }`}
                  >
                    <div className={seen ? '' : 'brightness-0 opacity-65'}>
                      <MonsterSprite monster={b} className="w-20 h-20" />
                    </div>
                    <div className="mt-1 text-xs font-black text-amber-200 leading-tight">
                      {seen ? b.name : 'Таинственный Босс'}
                    </div>
                    <div className="mt-0.5 text-[10px] font-semibold text-indigo-200">
                      {seen ? `«${b.taunt}» · HP ${b.baseHp}` : 'Ждёт в конце экспедиции'}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
