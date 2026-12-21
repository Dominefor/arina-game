import React from 'react';

function pluralRu(n: number, one: string, few: string, many: string): string {
  const abs = Math.abs(n) % 100;
  const last = abs % 10;
  if (abs > 10 && abs < 20) return many;
  if (last > 1 && last < 5) return few;
  if (last === 1) return one;
  return many;
}

interface DivisionBasketsHintProps {
  dividend: number;
  divisor: number;
  quotient: number;
}

/**
 * Cozy animated basket scheme for division mistakes (divisor <= 8),
 * falling back to a crisp numeric breakdown for larger divisors so it fits iPhone cleanly.
 */
export const DivisionBasketsHint: React.FC<DivisionBasketsHintProps> = ({
  dividend,
  divisor,
  quotient,
}) => {
  const crystalWord = pluralRu(dividend, 'кристалл', 'кристалла', 'кристаллов');
  const basketWord = pluralRu(divisor, 'корзинку', 'корзинки', 'корзинок');

  if (divisor > 8) {
    const partA = Math.min(5, divisor);
    const partB = divisor - partA;
    return (
      <div
        data-testid="division-compact-breakdown"
        className="mt-3 rounded-2xl border border-sky-300/35 bg-indigo-950/75 p-3 text-center space-y-1.5"
      >
        <div className="font-mono-nums text-base font-black text-amber-200">
          {dividend} ÷ {divisor} = <span className="text-emerald-300">{quotient}</span>
        </div>
        {partB > 0 && (
          <div className="text-[11px] font-bold text-indigo-100/90 tabular-nums">
            {partA}×{quotient} ({partA * quotient}) + {partB}×{quotient} ({partB * quotient}) = {dividend}
          </div>
        )}
        <p className="text-[11px] font-bold text-sky-100 leading-snug">
          Разделили <strong>{dividend}</strong> {crystalWord} поровну в <strong>{divisor}</strong> {basketWord} → в каждой по <strong>{quotient}</strong>!
        </p>
      </div>
    );
  }

  const gridColsClass =
    divisor <= 2
      ? 'grid-cols-2'
      : divisor <= 4
      ? 'grid-cols-2 sm:grid-cols-4'
      : divisor === 5 || divisor === 6
      ? 'grid-cols-3'
      : 'grid-cols-4';

  const visibleCrystals = Math.min(quotient, 10);

  return (
    <div
      data-testid="division-baskets-hint"
      className="mt-3 rounded-2xl border border-sky-300/35 bg-indigo-950/75 p-3 space-y-2.5"
    >
      <div className={`grid ${gridColsClass} gap-2 justify-items-center`}>
        {Array.from({length: divisor}).map((_, bIdx) => (
          <div
            key={bIdx}
            className="flex w-full flex-col items-center rounded-xl border border-amber-300/40 bg-gradient-to-b from-amber-950/50 to-[#2b1d12]/90 px-1.5 pt-2 pb-1.5"
          >
            {/* Crystals laid softly into basket */}
            <div className="flex min-h-[26px] flex-wrap items-center justify-center gap-0.5 mb-1">
              {Array.from({length: visibleCrystals}).map((__, cIdx) => (
                <span
                  key={cIdx}
                  style={{
                    animationDelay: `${Math.min(1.4, (cIdx * divisor + bIdx) * 0.045)}s`,
                  }}
                  className="animate-basket-crystal-in inline-block h-2.5 w-2.5 rounded-[2px] bg-gradient-to-br from-cyan-200 to-sky-400 shadow-[0_0_5px_rgba(56,189,248,0.6)]"
                />
              ))}
              {quotient > visibleCrystals && (
                <span className="text-[9px] font-black text-amber-200">+{quotient - visibleCrystals}</span>
              )}
            </div>
            {/* Cozy basket rim */}
            <div className="flex h-4 w-full items-center justify-center rounded-b-lg border-t-2 border-amber-300/70 bg-amber-700/65 text-[10px] font-black text-amber-100 tabular-nums">
              {quotient}
            </div>
          </div>
        ))}
      </div>

      <p className="text-[11.5px] font-bold text-indigo-100 leading-snug">
        Разделили <strong className="text-cyan-200">{dividend}</strong> {crystalWord} поровну в{' '}
        <strong className="text-amber-200">{divisor}</strong> {basketWord} → в каждой по{' '}
        <strong className="text-emerald-300">{quotient}</strong>!
      </p>
    </div>
  );
};

interface MultiplicationGridHintProps {
  rows: number;
  cols: number;
}

/**
 * Crisp crystal grid for multiplication mistakes with a subtle amber split after column 5 (e.g. 6×5 + 6×2).
 */
export const MultiplicationGridHint: React.FC<MultiplicationGridHintProps> = ({rows, cols}) => {
  const showSplit = cols > 5;
  const total = rows * cols;
  return (
    <div
      data-testid="multiplication-grid-hint"
      className="mt-3 flex flex-col items-center gap-1.5 rounded-2xl border border-emerald-300/30 bg-indigo-950/75 p-3 overflow-x-auto"
    >
      <div className="flex flex-col gap-1">
        {Array.from({length: rows}).map((_, r) => (
          <div key={r} className="flex items-center gap-1">
            {Array.from({length: cols}).map((__, c) => (
              <React.Fragment key={c}>
                {showSplit && c === 5 && (
                  <span className="mx-0.5 h-3.5 w-[2px] rounded-full bg-amber-300/70" aria-hidden="true" />
                )}
                <span
                  className={`h-3.5 w-3.5 shrink-0 rounded-[4px] border border-white/25 ${
                    c < 5
                      ? 'bg-gradient-to-br from-emerald-300 to-teal-500'
                      : 'bg-gradient-to-br from-amber-200 to-amber-400'
                  }`}
                />
              </React.Fragment>
            ))}
          </div>
        ))}
      </div>
      <div className="text-[11px] font-bold text-indigo-100 tabular-nums text-center">
        {rows} × {cols} = <strong className="text-emerald-300">{total}</strong>
        {showSplit && (
          <span className="block text-amber-200 mt-0.5">
            {rows}×5 ({rows * 5}) + {rows}×{cols - 5} ({rows * (cols - 5)})
          </span>
        )}
      </div>
    </div>
  );
};
