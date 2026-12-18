import React, {useEffect, useState} from 'react';
import {Download, PlusSquare, Share, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{outcome: 'accepted' | 'dismissed'; platform: string}>;
}

export function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as unknown as {standalone?: boolean}).standalone === true
  );
}

export const PWAInstallBanner: React.FC = () => {
  const [standalone, setStandalone] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    setStandalone(isRunningStandalone());
    try {
      if (sessionStorage.getItem('arina_pwa_banner_dismissed') === '1') {
        setDismissed(true);
      }
    } catch {
      // Ignore
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => {
      setStandalone(true);
      setDeferredPrompt(null);
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  if (standalone || dismissed) {
    return null;
  }

  const handleDismiss = () => {
    audioEngine.playSfx('tap');
    setDismissed(true);
    try {
      sessionStorage.setItem('arina_pwa_banner_dismissed', '1');
    } catch {
      // Ignore
    }
  };

  const handleAction = async () => {
    audioEngine.playSfx('tap');
    if (deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        setStandalone(true);
        setDeferredPrompt(null);
      }
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <div className="mx-3 mt-1 mb-1 flex items-center justify-between gap-2 rounded-2xl border border-indigo-400/30 bg-indigo-950/85 px-3 py-2 text-xs text-indigo-100 shadow-lg">
        <div className="flex items-center gap-2 min-w-0">
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
          <span className="truncate font-semibold">
            Добавь игру на экран «Домой» для полного экрана и напоминалок
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className="game-btn rounded-xl bg-amber-400 px-2.5 py-1.5 text-xs font-extrabold text-slate-950 hover:bg-amber-300 active:scale-95 transition whitespace-nowrap"
          >
            {deferredPrompt ? 'Установить' : 'Как установить'}
          </button>
          <button
            type="button"
            onClick={handleDismiss}
            aria-label="Скрыть подсказку установки"
            className="game-btn rounded-lg p-1 text-indigo-300 hover:bg-white/10 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {showGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Как установить на экран Домой"
        >
          <div className="w-full max-w-sm rounded-3xl border border-indigo-400/30 bg-[#1a1740] p-5 text-slate-100 shadow-2xl">
            <div className="flex items-center justify-between mb-3">
              <h2 className="font-display text-lg font-extrabold text-amber-300">
                Установка на iPhone
              </h2>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Закрыть инструкцию"
                className="game-btn rounded-xl p-2 bg-white/10 hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-sm text-indigo-100">
              <div className="flex items-start gap-3 rounded-2xl bg-indigo-900/50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-500/20 text-sky-300">
                  <Share className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-white">1. Нажми «Поделиться»</div>
                  <div className="text-xs text-indigo-200 mt-0.5">
                    В нижней панели браузера Safari нажми квадрат со стрелкой вверх.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-indigo-900/50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300">
                  <PlusSquare className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-white">2. Выбери «На экран «Домой»</div>
                  <div className="text-xs text-indigo-200 mt-0.5">
                    Прокрути меню немного вниз и нажми «Добавить» в правом верхнем углу.
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3 rounded-2xl bg-indigo-900/50 p-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-amber-500/20 text-amber-300">
                  <Download className="w-4 h-4" />
                </div>
                <div>
                  <div className="font-bold text-white">3. Запускай с иконки!</div>
                  <div className="text-xs text-indigo-200 mt-0.5">
                    Игра откроется без рамок Safari, будет работать офлайн и сможет присылать пуши-напоминалки.
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="game-btn mt-4 w-full rounded-2xl bg-amber-400 py-3 font-extrabold text-slate-950 hover:bg-amber-300 active:scale-[0.98] transition"
            >
              Понятно, спасибо!
            </button>
          </div>
        </div>
      )}
    </>
  );
};
