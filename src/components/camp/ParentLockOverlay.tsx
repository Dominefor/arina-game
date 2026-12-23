import React, {useState} from 'react';
import {Clock, Lock} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {formatParentLockUntilRu} from '../../state/parentLock';
import type {PlayerState} from '../../types/game';
import {ParentPasswordModal} from '../parent/ParentPasswordModal';

interface ParentLockOverlayProps {
  state: PlayerState;
  nowMs?: number;
  onOpenParentDailyTab: () => void;
}

const STARS = [
  {l: '9%', t: '8%', s: 'h-1.5 w-1.5', d: '0s'},
  {l: '23%', t: '14%', s: 'h-1 w-1', d: '0.7s'},
  {l: '78%', t: '10%', s: 'h-1.5 w-1.5', d: '0.3s'},
  {l: '90%', t: '18%', s: 'h-1 w-1', d: '1.1s'},
  {l: '14%', t: '30%', s: 'h-1 w-1', d: '1.5s'},
  {l: '84%', t: '34%', s: 'h-1.5 w-1.5', d: '0.9s'},
  {l: '7%', t: '66%', s: 'h-1 w-1', d: '0.5s'},
  {l: '93%', t: '71%', s: 'h-1 w-1', d: '1.3s'},
];

const CampfireFriendsNightScene: React.FC = () => (
  <div className="relative mx-auto w-full max-w-[300px] select-none" aria-hidden="true">
    <svg viewBox="0 0 320 154" className="w-full h-auto overflow-visible">
      <defs>
        <radialGradient id="pl-fire-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.52" />
          <stop offset="48%" stopColor="#f97316" stopOpacity="0.2" />
          <stop offset="100%" stopColor="#1e1b4b" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pl-flame-outer" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#ea580c" />
          <stop offset="55%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="pl-flame-inner" x1="0" y1="1" x2="0" y2="0">
          <stop offset="0%" stopColor="#f59e0b" />
          <stop offset="100%" stopColor="#fef9c3" />
        </linearGradient>
        <linearGradient id="pl-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#26214d" />
          <stop offset="100%" stopColor="#121029" />
        </linearGradient>
        <radialGradient id="pl-moon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#fef3c7" stopOpacity="0.35" />
          <stop offset="100%" stopColor="#fef3c7" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Soft crescent moon */}
      <circle cx="256" cy="34" r="30" fill="url(#pl-moon-glow)" />
      <path
        d="M259 18a15 15 0 1 0 11 25 12 12 0 1 1-11-25Z"
        fill="#fef3c7"
        opacity="0.9"
      />

      {/* Distant sleepy pine silhouettes */}
      <g fill="#121433" opacity="0.72">
        <polygon points="36,120 52,72 68,120" />
        <polygon points="56,122 69,84 82,122" />
        <polygon points="236,122 250,82 264,122" />
        <polygon points="254,120 272,68 290,120" />
      </g>

      {/* Ground meadow mound */}
      <ellipse cx="160" cy="134" rx="146" ry="22" fill="url(#pl-ground)" />
      <ellipse cx="160" cy="127" rx="92" ry="11" fill="#322857" opacity="0.45" />

      {/* Warm breathing firelight halo */}
      <circle
        cx="160"
        cy="104"
        r="58"
        fill="url(#pl-fire-glow)"
        className="animate-pulse"
        style={{animationDuration: '3.8s'}}
      />

      {/* Stones ring */}
      <g fill="#4c4b6e" stroke="#2c2a4a" strokeWidth="1.2">
        <ellipse cx="137" cy="126" rx="8" ry="4.5" />
        <ellipse cx="150" cy="129" rx="7.5" ry="4" />
        <ellipse cx="164" cy="130" rx="8" ry="4.2" />
        <ellipse cx="177" cy="128" rx="7.5" ry="4" />
        <ellipse cx="184" cy="124" rx="6.5" ry="3.8" />
      </g>

      {/* Crossed logs */}
      <g strokeLinecap="round">
        <line x1="142" y1="125" x2="178" y2="115" stroke="#5c3a21" strokeWidth="7" />
        <line x1="142" y1="115" x2="178" y2="125" stroke="#784a27" strokeWidth="7" />
      </g>

      {/* Slowly glowing gentle campfire flame */}
      <g
        style={{transformOrigin: '160px 122px', animationDuration: '3.2s'}}
        className="animate-pulse"
      >
        <path
          d="M160 80c9 14 17 22 14 34-2 8-8 12-14 12s-12-4-14-12c-3-12 5-20 14-34Z"
          fill="url(#pl-flame-outer)"
        />
        <path
          d="M160 95c5 9 9 14 7 22-1 4-4 7-7 7s-6-3-7-7c-2-8 2-13 7-22Z"
          fill="url(#pl-flame-inner)"
        />
      </g>

      {/* Quiet floating embers */}
      <circle cx="152" cy="70" r="1.8" fill="#fcd34d" opacity="0.75" className="animate-twinkle" />
      <circle
        cx="168"
        cy="62"
        r="1.4"
        fill="#fdba74"
        opacity="0.7"
        className="animate-twinkle"
        style={{animationDelay: '1.1s'}}
      />
      <circle
        cx="159"
        cy="50"
        r="1.2"
        fill="#fef08a"
        opacity="0.65"
        className="animate-twinkle"
        style={{animationDelay: '1.9s'}}
      />

      {/* Quiet Owl sitting on the left */}
      <g transform="translate(80, 62)">
        {/* Shadow */}
        <ellipse cx="26" cy="64" rx="19" ry="4.5" fill="#0d0b21" opacity="0.55" />
        {/* Little perch log */}
        <rect x="8" y="57" width="36" height="8" rx="4" fill="#5e3d28" />
        {/* Body */}
        <ellipse cx="26" cy="40" rx="18" ry="20" fill="#7c639e" />
        {/* Warm belly */}
        <ellipse cx="28" cy="44" rx="12" ry="13" fill="#e9dff5" />
        {/* Belly feather dashes */}
        <path
          d="M23 41q2 2 4 0M29 41q2 2 4 0M26 48q2 2 4 0"
          fill="none"
          stroke="#b8a5cf"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        {/* Ear tufts */}
        <path d="M13 24l-3-9 9 6Z" fill="#634b85" />
        <path d="M39 24l3-9-9 6Z" fill="#634b85" />
        {/* Tucked cozy wing */}
        <path d="M10 34c-4 10-1 20 7 22-1-8 0-15 2-20Z" fill="#634b85" />
        {/* Firelight edge highlight */}
        <path d="M39 29c5 8 5 18 0 25" fill="none" stroke="#fdba74" strokeWidth="1.6" strokeLinecap="round" opacity="0.55" />
        {/* Face discs */}
        <circle cx="22" cy="30" r="7" fill="#f5eefc" />
        <circle cx="34" cy="30" r="7" fill="#f5eefc" />
        {/* Calm sleepy eyes (gentle closed smile curves) */}
        <path d="M19 30q3 3 6 0" fill="none" stroke="#2c2042" strokeWidth="2" strokeLinecap="round" />
        <path d="M31 30q3 3 6 0" fill="none" stroke="#2c2042" strokeWidth="2" strokeLinecap="round" />
        {/* Tiny warm beak */}
        <path d="M26 32l4 0-2 4Z" fill="#f59e0b" />
        {/* Little feet */}
        <path d="M21 58v3M24 58v3M30 58v3M33 58v3" stroke="#f59e0b" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* Quiet Fawn sitting curled up on the right */}
      <g transform="translate(186, 62)">
        {/* Shadow */}
        <ellipse cx="32" cy="64" rx="26" ry="5" fill="#0d0b21" opacity="0.55" />
        {/* Body curled peacefully */}
        <ellipse cx="34" cy="49" rx="22" ry="14" fill="#c8844c" />
        {/* Soft back spots */}
        <circle cx="32" cy="44" r="2.2" fill="#fde6c4" opacity="0.85" />
        <circle cx="41" cy="42" r="2.5" fill="#fde6c4" opacity="0.85" />
        <circle cx="48" cy="48" r="2" fill="#fde6c4" opacity="0.85" />
        {/* Tucked front leg */}
        <ellipse cx="22" cy="59" rx="10" ry="4" fill="#a86836" />
        {/* Fluffy tail */}
        <ellipse cx="56" cy="48" rx="4.5" ry="3.5" fill="#fde6c4" />
        {/* Neck */}
        <path d="M18 46c-2-10 0-18 4-22l12 4c-2 9 0 16-2 20Z" fill="#c8844c" />
        {/* Warm chest tuft */}
        <ellipse cx="22" cy="44" rx="6" ry="9" fill="#f7dec0" />
        {/* Small gentle antlers */}
        <path
          d="M20 16c-3-6-8-9-11-9M25 14c1-6 4-9 8-10M20 11l2-4"
          fill="none"
          stroke="#7b5233"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* Ears */}
        <ellipse cx="31" cy="18" rx="7" ry="4" transform="rotate(-24 31 18)" fill="#b97740" />
        <ellipse cx="14" cy="20" rx="6.5" ry="3.6" transform="rotate(24 14 20)" fill="#b97740" />
        {/* Head */}
        <ellipse cx="22" cy="26" rx="13" ry="11" fill="#d49158" />
        {/* Soft cheek highlight from fire */}
        <ellipse cx="16" cy="28" rx="5.5" ry="4" fill="#fed7aa" opacity="0.32" />
        {/* Calm sleepy eye */}
        <path d="M15 26q3 3 6 0" fill="none" stroke="#2f1c12" strokeWidth="2" strokeLinecap="round" />
        {/* Nose & soft muzzle */}
        <ellipse cx="12" cy="30" rx="5" ry="4" fill="#f5dcc1" />
        <circle cx="10.5" cy="29" r="2.2" fill="#2f1c12" />
        {/* Little blush */}
        <ellipse cx="20" cy="31" rx="2.6" ry="1.4" fill="#f9a8d4" opacity="0.45" />
      </g>
    </svg>
  </div>
);

export const ParentLockOverlay: React.FC<ParentLockOverlayProps> = ({
  state,
  nowMs = Date.now(),
  onOpenParentDailyTab,
}) => {
  const [gateOpen, setGateOpen] = useState(false);

  const autoUnlockLabel = formatParentLockUntilRu(state.parentLockUntil, nowMs);

  return (
    <div
      data-testid="parent-lock-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Перерыв • Лес отдыхает"
      className="fixed inset-0 z-[120] flex h-[100dvh] flex-col justify-between overflow-y-auto no-scrollbar bg-gradient-to-b from-[#0a0c24] via-[#17153b] to-[#241736] pt-safe pb-nav-safe px-4 py-5"
    >
      {/* Gentle twinkling stars */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {STARS.map((s, idx) => (
          <span
            key={idx}
            style={{left: s.l, top: s.t, animationDelay: s.d}}
            className={`animate-twinkle absolute rounded-full bg-amber-100/90 shadow-[0_0_8px_rgba(253,230,138,0.65)] ${s.s}`}
          />
        ))}
      </div>

      {/* Main calm card */}
      <div className="relative mx-auto my-auto w-full max-w-md space-y-4 text-center py-2">
        <CampfireFriendsNightScene />

        <div className="space-y-2.5 px-1">
          <h1 className="font-display text-2xl sm:text-[26px] font-black text-amber-50 leading-tight text-balance">
            Перерыв • Лес отдыхает
          </h1>
          <p className="text-[13.5px] sm:text-sm font-semibold text-indigo-100/90 leading-relaxed">
            Сейчас делаем перерыв от экрана. Весь твой прогресс в безопасности, вернёмся позже!
          </p>
        </div>

        {/* Optional auto-unlock notice */}
        {autoUnlockLabel && (
          <div
            data-testid="parent-lock-until-label"
            className="inline-flex items-center gap-1.5 rounded-full border border-indigo-300/25 bg-indigo-950/65 px-3.5 py-1.5 text-xs font-bold text-indigo-100/90"
          >
            <Clock className="w-3.5 h-3.5 text-amber-300 shrink-0" />
            <span>Откроется автоматически: {autoUnlockLabel}</span>
          </div>
        )}
      </div>

      {/* Subtle bottom parent button */}
      <div className="relative pt-3 pb-1 flex justify-center">
        <button
          type="button"
          data-testid="parent-lock-gate-btn"
          onClick={() => {
            audioEngine.playSfx('tap');
            setGateOpen(true);
          }}
          className="game-btn inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-indigo-200/85 hover:bg-white/10 hover:text-white transition"
        >
          <Lock className="w-3.5 h-3.5 text-amber-300/90" />
          <span>Для родителей</span>
        </button>
      </div>

      <ParentPasswordModal
        isOpen={gateOpen}
        state={state}
        title="Вход для родителей"
        subtitle="Введите пароль, чтобы открыть «Дела и Время» и управлять паузой"
        cancelLabel="Закрыть"
        onSuccess={() => {
          setGateOpen(false);
          onOpenParentDailyTab();
        }}
        onCancel={() => setGateOpen(false)}
      />
    </div>
  );
};
