import React, {useEffect, useRef, useState} from 'react';
import {Delete, Eye, EyeOff, Lightbulb, Lock, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  getEffectiveParentPasswordHint,
  isParentPasswordNumeric,
  verifyParentPassword,
} from '../../state/parentPassword';
import type {PlayerState} from '../../types/game';

interface ParentPasswordModalProps {
  isOpen: boolean;
  state: Pick<PlayerState, 'parentPassword' | 'parentPasswordHint' | 'parentPasswordNumeric'>;
  title?: string;
  subtitle?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  onSuccess: () => void;
  onCancel: () => void;
}

const KEYPAD_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
] as const;

export const ParentPasswordModal: React.FC<ParentPasswordModalProps> = ({
  isOpen,
  state,
  title = 'Вход для родителей',
  subtitle = 'Введите родительский пароль',
  confirmLabel = 'Войти',
  cancelLabel = 'Отмена',
  onSuccess,
  onCancel,
}) => {
  const numericMode = isParentPasswordNumeric(state);
  const effectiveHint = getEffectiveParentPasswordHint(state);

  const [value, setValue] = useState('');
  const [showPlaintext, setShowPlaintext] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shakeKey, setShakeKey] = useState(0);
  const textInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    setValue('');
    setShowPlaintext(false);
    setShowHint(false);
    setErrorMsg(null);
    setShakeKey(0);
    if (!numericMode) {
      const t = window.setTimeout(() => textInputRef.current?.focus(), 60);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [isOpen, numericMode]);

  const submitCandidate = (candidate: string) => {
    if (!candidate.trim()) return;
    if (verifyParentPassword(candidate, state)) {
      audioEngine.playSfx('equipItem');
      setErrorMsg(null);
      setValue('');
      onSuccess();
    } else {
      audioEngine.playSfx('miss');
      setErrorMsg('Неверный пароль');
      setShowHint(true);
      setShakeKey((k) => k + 1);
      setValue('');
    }
  };

  // Desktop keyboard support in numeric keypad mode (no virtual keyboard popup on iPhone!)
  useEffect(() => {
    if (!isOpen || !numericMode) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCancel();
        return;
      }
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        setErrorMsg(null);
        setValue((prev) => (prev.length >= 12 ? prev : prev + e.key));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        setErrorMsg(null);
        setValue((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        submitCandidate(value);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  const dotCount = Math.max(6, value.length);

  return (
    <div
      data-testid="parent-password-modal"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-[90] flex items-center justify-center bg-black/80 backdrop-blur-sm p-3.5"
    >
      <div className="relative w-full max-w-xs sm:max-w-sm rounded-3xl border border-indigo-300/35 bg-gradient-to-b from-[#231d54] to-[#151236] p-5 shadow-[0_24px_60px_rgba(0,0,0,0.65)] space-y-4">
        <button
          type="button"
          data-testid="parent-gate-close-btn"
          aria-label="Закрыть окно входа"
          onClick={() => {
            audioEngine.playSfx('tap');
            onCancel();
          }}
          className="game-btn absolute right-3.5 top-3.5 flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-indigo-950/80 text-indigo-200 hover:text-white"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header */}
        <div className="text-center space-y-1.5 pt-1">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-amber-300/40 bg-amber-400/15 text-amber-300 shadow-inner">
            <Lock className="w-6 h-6" />
          </div>
          <h2 className="font-display text-lg font-black text-white leading-tight">
            {title}
          </h2>
          <p className="text-xs font-semibold text-indigo-200/85">
            {subtitle}
          </p>
        </div>

        {/* Smart Input Area */}
        {numericMode ? (
          <div className="space-y-3">
            {/* Masked Dots Display (iPhone-safe, no system keyboard) */}
            <div
              key={shakeKey}
              data-testid="parent-pin-dots"
              aria-label={`Введено символов: ${value.length}`}
              className={`flex min-h-[48px] items-center justify-center gap-2.5 rounded-2xl border px-4 py-2.5 bg-[#0f0c26] transition ${
                errorMsg
                  ? 'border-rose-400/70 animate-password-shake'
                  : 'border-indigo-400/30'
              }`}
            >
              {Array.from({length: dotCount}).map((_, idx) => {
                const filled = idx < value.length;
                return (
                  <span
                    key={idx}
                    className={`h-3 w-3 rounded-full transition-all duration-150 ${
                      filled
                        ? 'scale-110 bg-amber-300 shadow-[0_0_8px_rgba(252,211,77,0.75)]'
                        : 'bg-indigo-300/25'
                    }`}
                  />
                );
              })}
            </div>

            {errorMsg && (
              <div
                data-testid="parent-gate-error"
                role="alert"
                className="text-center text-xs font-extrabold text-rose-300"
              >
                {errorMsg}
              </div>
            )}

            {/* Built-in Numeric Keypad 0-9, ⌫, Войти */}
            <div className="grid grid-cols-3 gap-2">
              {KEYPAD_ROWS.flat().map((digit) => (
                <button
                  key={digit}
                  type="button"
                  data-testid={`parent-keypad-${digit}`}
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    setErrorMsg(null);
                    setValue((prev) => (prev.length >= 12 ? prev : prev + digit));
                  }}
                  className="game-btn flex h-12 items-center justify-center rounded-2xl border border-white/12 bg-indigo-950/90 font-mono-nums text-lg font-black text-white shadow hover:bg-indigo-900 active:scale-95 transition"
                >
                  {digit}
                </button>
              ))}

              <button
                type="button"
                data-testid="parent-keypad-backspace"
                aria-label="Стереть цифру"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setErrorMsg(null);
                  setValue((prev) => prev.slice(0, -1));
                }}
                className="game-btn flex h-12 items-center justify-center rounded-2xl border border-white/10 bg-indigo-950/75 text-indigo-200 hover:bg-indigo-900 active:scale-95 transition"
              >
                <Delete className="w-5 h-5" />
              </button>

              <button
                type="button"
                data-testid="parent-keypad-0"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setErrorMsg(null);
                  setValue((prev) => (prev.length >= 12 ? prev : prev + '0'));
                }}
                className="game-btn flex h-12 items-center justify-center rounded-2xl border border-white/12 bg-indigo-950/90 font-mono-nums text-lg font-black text-white shadow hover:bg-indigo-900 active:scale-95 transition"
              >
                0
              </button>

              <button
                type="button"
                data-testid="parent-gate-submit-btn"
                disabled={value.length === 0}
                onClick={() => submitCandidate(value)}
                className="game-btn flex h-12 items-center justify-center rounded-2xl bg-emerald-400 text-xs font-black text-slate-950 shadow-md hover:bg-emerald-300 active:scale-95 disabled:opacity-45 transition"
              >
                {confirmLabel}
              </button>
            </div>
          </div>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              submitCandidate(value);
            }}
            className="space-y-3"
          >
            <div
              key={shakeKey}
              className={`relative flex items-center rounded-2xl border bg-[#0f0c26] transition ${
                errorMsg
                  ? 'border-rose-400/70 animate-password-shake'
                  : 'border-indigo-400/35 focus-within:ring-2 focus-within:ring-amber-300'
              }`}
            >
              <input
                ref={textInputRef}
                data-testid="parent-password-text-input"
                type={showPlaintext ? 'text' : 'password'}
                value={value}
                onChange={(e) => {
                  setValue(e.target.value);
                  setErrorMsg(null);
                }}
                autoComplete="current-password"
                placeholder="Введите пароль"
                className="w-full bg-transparent pl-3.5 pr-10 py-3 text-sm font-bold text-white placeholder:text-indigo-300/45 focus:outline-none"
              />
              <button
                type="button"
                data-testid="parent-password-toggle-visibility"
                aria-label={showPlaintext ? 'Скрыть пароль' : 'Показать пароль'}
                onClick={() => setShowPlaintext((v) => !v)}
                className="game-btn absolute right-2 flex h-8 w-8 items-center justify-center rounded-xl text-indigo-300 hover:text-white"
              >
                {showPlaintext ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {errorMsg && (
              <div
                data-testid="parent-gate-error"
                role="alert"
                className="text-center text-xs font-extrabold text-rose-300"
              >
                {errorMsg}
              </div>
            )}

            <button
              type="submit"
              data-testid="parent-gate-submit-btn"
              disabled={!value.trim()}
              className="game-btn w-full rounded-2xl bg-emerald-400 py-3 text-sm font-black text-slate-950 shadow-md hover:bg-emerald-300 active:scale-[0.98] disabled:opacity-45 transition"
            >
              {confirmLabel}
            </button>
          </form>
        )}

        {/* Calm Hint Disclosure & Cancel */}
        <div className="space-y-2 pt-1 border-t border-white/10">
          {!showHint ? (
            <button
              type="button"
              data-testid="parent-gate-hint-btn"
              onClick={() => {
                audioEngine.playSfx('tap');
                setShowHint(true);
              }}
              className="game-btn w-full inline-flex items-center justify-center gap-1.5 rounded-xl py-1.5 text-xs font-bold text-amber-200/85 hover:text-amber-200 transition"
            >
              <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
              <span>💡 Показать подсказку</span>
            </button>
          ) : (
            <div
              data-testid="parent-gate-hint-box"
              className="rounded-2xl border border-amber-300/30 bg-amber-400/10 px-3 py-2 text-center text-xs font-bold text-amber-100"
            >
              <span className="text-amber-300">Подсказка:</span>{' '}
              {effectiveHint.trim() ? effectiveHint : 'подсказка не задана'}
            </div>
          )}

          <button
            type="button"
            data-testid="parent-gate-cancel-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              onCancel();
            }}
            className="game-btn w-full rounded-xl py-1.5 text-xs font-bold text-indigo-300 hover:text-white transition"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
};
