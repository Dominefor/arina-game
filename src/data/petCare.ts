export type PetTreatReward =
  | {kind: 'diamonds'; amount: 5; label: string; emoji: string}
  | {kind: 'wood'; amount: 1; label: string; emoji: string}
  | {kind: 'artSparks'; amount: 1; label: string; emoji: string};

export function rollPetTreatReward(rng: () => number = Math.random): PetTreatReward {
  const r = rng();
  if (r < 0.45) {
    return {
      kind: 'diamonds',
      amount: 5,
      label: '+5 💎 алмазов',
      emoji: '💎',
    };
  }
  if (r < 0.78) {
    return {
      kind: 'wood',
      amount: 1,
      label: '+1 🪵 полено для Костра',
      emoji: '🪵',
    };
  }
  return {
    kind: 'artSparks',
    amount: 1,
    label: '+1 ✨ блестящая краска',
    emoji: '✨',
  };
}
