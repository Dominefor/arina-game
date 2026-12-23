import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
}

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {hasError: false};

  static getDerivedStateFromError(): ErrorBoundaryState {
    return {hasError: true};
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    // Keep silent in UI; log only for diagnostics
    if (typeof console !== 'undefined' && console.error) {
      console.error('[ErrorBoundary]', error, info.componentStack);
    }
  }

  private handleReturnToCamp = () => {
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete('screen');
      url.searchParams.delete('tab');
      url.searchParams.delete('autostart');
      window.location.replace(url.toString());
    } catch {
      window.location.reload();
    }
  };

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div
        data-testid="error-boundary-fallback"
        className="fixed inset-0 z-[200] flex items-center justify-center bg-gradient-to-b from-[#090814] via-[#13112c] to-[#1e1645] p-5 text-slate-50"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {[
            {l: '14%', t: '12%'},
            {l: '82%', t: '16%'},
            {l: '24%', t: '78%'},
            {l: '76%', t: '82%'},
            {l: '52%', t: '8%'},
          ].map((s, idx) => (
            <span
              key={idx}
              style={{left: s.l, top: s.t}}
              className="animate-twinkle absolute h-1.5 w-1.5 rounded-full bg-amber-200 shadow-[0_0_8px_#fde68a]"
            />
          ))}
        </div>

        <div className="relative w-full max-w-sm rounded-3xl border border-amber-300/35 bg-[#1b1642]/95 p-6 text-center shadow-[0_20px_54px_rgba(0,0,0,0.6)] space-y-4">
          <div className="mx-auto flex h-18 w-18 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/15 text-4xl">
            🦉
          </div>
          <div className="space-y-2">
            <h1 className="font-display text-xl font-black text-white leading-snug">
              Ой, сова запуталась в свитке!
            </h1>
            <p className="text-sm font-semibold text-indigo-100/90 leading-relaxed">
              Не волнуйся — весь твой прогресс сохранён!
            </p>
          </div>
          <button
            type="button"
            onClick={this.handleReturnToCamp}
            className="game-btn w-full rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-3.5 text-sm font-black text-slate-950 shadow-lg hover:brightness-105"
          >
            Вернуться в Лагерь
          </button>
          <button
            type="button"
            onClick={this.handleReload}
            className="text-xs font-bold text-indigo-300 underline decoration-indigo-400/50 underline-offset-4 hover:text-amber-200"
          >
            Перезагрузить
          </button>
        </div>
      </div>
    );
  }
}
