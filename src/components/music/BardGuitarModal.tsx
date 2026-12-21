import React from 'react';
import {X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import type {AudioSettings} from '../../types/game';
import {BardGuitarPanel} from './BardGuitarPanel';

interface BardGuitarModalProps {
  audioSettings: AudioSettings;
  completedMelodyIds?: string[];
  onCompleteMelody?: (melodyId: string) => {awardedDiamonds: number; isFirstCompletion: boolean};
  onClose: () => void;
}

export const BardGuitarModal: React.FC<BardGuitarModalProps> = ({
  audioSettings,
  completedMelodyIds = [],
  onCompleteMelody,
  onClose,
}) => {
  return (
    <div
      data-testid="bard-guitar-modal"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/84 p-2.5 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Струны Барда — гитарный тренажёр"
    >
      <div className="relative w-full max-w-lg max-h-[94dvh] overflow-y-auto no-scrollbar">
        <button
          type="button"
          onClick={() => {
            audioEngine.playSfx('tap');
            onClose();
          }}
          aria-label="Закрыть гитару"
          className="game-btn absolute right-3 top-3 z-10 rounded-xl bg-black/40 p-1.5 text-indigo-200 hover:bg-white/15"
        >
          <X className="w-5 h-5" />
        </button>
        <BardGuitarPanel
          audioSettings={audioSettings}
          completedMelodyIds={completedMelodyIds}
          onCompleteMelody={onCompleteMelody}
        />
      </div>
    </div>
  );
};
