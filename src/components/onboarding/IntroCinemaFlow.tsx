import React, {useEffect, useState} from 'react';
import {audioEngine} from '../../audio/AudioEngine';
import type {ActiveSeasonalTheme} from '../../theme/seasons';
import type {AvatarConfig} from '../../types/game';
import {AwakeningSparkIntro} from './AwakeningSparkIntro';
import {WorldGuideIntro} from './WorldGuideIntro';

interface IntroCinemaFlowProps {
  avatar: AvatarConfig;
  initialOath?: string;
  isReplay: boolean;
  canClaimGift: boolean;
  seasonalTheme?: ActiveSeasonalTheme;
  onComplete: (claimGift: boolean, heroOath?: string) => void;
  onSkip: () => void;
}

export const IntroCinemaFlow: React.FC<IntroCinemaFlowProps> = ({
  avatar,
  initialOath,
  isReplay,
  canClaimGift,
  seasonalTheme = 'default',
  onComplete,
  onSkip,
}) => {
  const [stage, setStage] = useState<'film1' | 'film2'>('film1');

  useEffect(() => {
    audioEngine.unlockAudio();
  }, []);

  if (stage === 'film1') {
    return (
      <AwakeningSparkIntro
        avatar={avatar}
        seasonalTheme={seasonalTheme}
        onNext={() => setStage('film2')}
        onSkip={onSkip}
      />
    );
  }

  return (
    <WorldGuideIntro
      avatar={avatar}
      initialOath={initialOath}
      isReplay={isReplay}
      canClaimGift={canClaimGift}
      onComplete={onComplete}
      onSkip={onSkip}
    />
  );
};
