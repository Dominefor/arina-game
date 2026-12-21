import React, {useEffect, useMemo, useRef, useState} from 'react';
import {Download, X} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {
  countCompletedArtworks,
  evaluateAchievements,
  getTotalMedalsCount,
} from '../../data/achievements';
import {SAVED_ANIMALS_INFO, computeUnlockedFriends} from '../../data/campfireProgress';
import {URAL_GEMS} from '../../data/uralGems';
import {getItemById} from '../../data/wardrobeCatalog';
import {getLocalDateKey} from '../../quests/questGenerator';
import type {PlayerState} from '../../types/game';

interface AchievementPostcardModalProps {
  state: PlayerState;
  onClose: () => void;
}

const PET_EMOJI_MAP: Record<string, string> = {
  pet_fox: '🦊',
  pet_owl: '🦉',
  pet_cat: '🐱',
  pet_bunny: '🐰',
  pet_dragon: '🐉',
  pet_deer: '🦌',
  pet_hedgehog: '🦔',
  pet_wolf: '🐺',
};

function getPetEmoji(petId: string, petName?: string): string {
  if (PET_EMOJI_MAP[petId]) return PET_EMOJI_MAP[petId];
  const lower = `${petId} ${petName ?? ''}`.toLowerCase();
  if (lower.includes('fox') || lower.includes('лис')) return '🦊';
  if (lower.includes('owl') || lower.includes('сов')) return '🦉';
  if (lower.includes('cat') || lower.includes('кот')) return '🐱';
  if (lower.includes('bunny') || lower.includes('rabbit') || lower.includes('зай') || lower.includes('крол')) return '🐰';
  if (lower.includes('deer') || lower.includes('fawn') || lower.includes('олен')) return '🦌';
  if (lower.includes('dragon') || lower.includes('драк')) return '🐉';
  if (lower.includes('bird') || lower.includes('птиц')) return '🐦';
  if (lower.includes('bear') || lower.includes('медв')) return '🐻';
  if (lower.includes('wolf') || lower.includes('волк')) return '🐺';
  if (lower.includes('hedge') || lower.includes('ёж')) return '🦔';
  return '🐾';
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const lines: string[] = [];
  let line = words[0];
  for (let i = 1; i < words.length; i += 1) {
    const candidate = `${line} ${words[i]}`;
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate;
    } else {
      lines.push(line);
      line = words[i];
    }
  }
  lines.push(line);
  return lines.slice(0, 3);
}

export const AchievementPostcardModal: React.FC<AchievementPostcardModalProps> = ({
  state,
  onClose,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloaded, setDownloaded] = useState(false);

  const summary = useMemo(() => {
    const friendsCount = computeUnlockedFriends(
      Math.max(1, state.campfireLevel ?? 1),
      state.nightsSurvived,
      state.savedAnimals
    ).length;
    const medalsUnlocked = evaluateAchievements(state).filter((a) => a.unlocked).length;
    const gemsFound = state.uralGems?.discoveredIds?.length ?? 0;
    const towerFloor = Math.max(0, state.wordTower?.highestFloor ?? 0);
    const artworksDone = countCompletedArtworks(state);
    const pet = getItemById(state.avatar.pet);
    const petEmoji = getPetEmoji(state.avatar.pet, pet?.name);
    const oath =
      state.heroOath?.trim() || 'Храню тепло Костра и свет звёздной поляны!';
    const dateKey = getLocalDateKey();
    const [y, m, d] = dateKey.split('-');
    const prettyDate = y && m && d ? `${d}.${m}.${y}` : dateKey;

    return {
      nights: state.nightsSurvived,
      friendsCount,
      friendsTotal: SAVED_ANIMALS_INFO.length,
      medalsUnlocked,
      medalsTotal: getTotalMedalsCount(),
      gemsFound,
      gemsTotal: URAL_GEMS.length,
      towerFloor,
      artworksDone,
      petName: pet?.name ?? 'Лесной дружок',
      petEmoji,
      oath,
      dateKey,
      prettyDate,
    };
  }, [state]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = 720;
    const H = 1040;
    canvas.width = W;
    canvas.height = H;

    // Warm starry night forest gradient
    const bg = ctx.createLinearGradient(0, 0, 0, H);
    bg.addColorStop(0, '#120d2e');
    bg.addColorStop(0.42, '#241a54');
    bg.addColorStop(0.75, '#192a47');
    bg.addColorStop(1, '#102421');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, W, H);

    // Warm golden glow near campfire bottom + top stars
    const glowTop = ctx.createRadialGradient(W / 2, 230, 20, W / 2, 230, 340);
    glowTop.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
    glowTop.addColorStop(0.6, 'rgba(139, 92, 246, 0.14)');
    glowTop.addColorStop(1, 'rgba(18, 13, 46, 0)');
    ctx.fillStyle = glowTop;
    ctx.fillRect(0, 0, W, H);

    const glowCamp = ctx.createRadialGradient(W / 2, 860, 15, W / 2, 860, 280);
    glowCamp.addColorStop(0, 'rgba(245, 158, 11, 0.28)');
    glowCamp.addColorStop(1, 'rgba(16, 36, 33, 0)');
    ctx.fillStyle = glowCamp;
    ctx.fillRect(0, 0, W, H);

    // Decorative stars
    const starCoords = [
      [85, 92, 2.5], [148, 146, 1.8], [210, 74, 3], [512, 84, 2.8], [580, 142, 2],
      [632, 98, 2.5], [116, 260, 2], [608, 272, 2.2], [96, 440, 1.8], [625, 470, 2],
      [130, 880, 2.2], [595, 895, 2], [360, 66, 2.5], [435, 118, 1.5], [278, 128, 1.5],
    ];
    for (const [sx, sy, sr] of starCoords) {
      ctx.beginPath();
      ctx.arc(sx, sy, sr, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(254, 243, 199, 0.85)';
      ctx.fill();
    }

    // Subtle pine silhouettes along bottom edge
    ctx.fillStyle = 'rgba(7, 20, 19, 0.55)';
    const trees = [56, 124, 190, 536, 604, 668];
    for (const tx of trees) {
      ctx.beginPath();
      ctx.moveTo(tx, 875);
      ctx.lineTo(tx - 48, 995);
      ctx.lineTo(tx + 48, 995);
      ctx.closePath();
      ctx.fill();
    }

    // Ornate double golden frame
    drawRoundedRect(ctx, 26, 26, W - 52, H - 52, 36);
    ctx.lineWidth = 5;
    const goldGrad = ctx.createLinearGradient(0, 0, W, H);
    goldGrad.addColorStop(0, '#fde68a');
    goldGrad.addColorStop(0.5, '#f59e0b');
    goldGrad.addColorStop(1, '#fcd34d');
    ctx.strokeStyle = goldGrad;
    ctx.stroke();

    drawRoundedRect(ctx, 40, 40, W - 80, H - 80, 28);
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(253, 230, 138, 0.4)';
    ctx.stroke();

    // Header badge
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 21px "Nunito", system-ui, sans-serif';
    ctx.fillText('✨  ЛЕС АРИНЫ: 99 НОЧЕЙ  ✨', W / 2, 92);

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 44px "Nunito", system-ui, sans-serif';
    ctx.fillText('Открытка Хранительницы', W / 2, 148);

    // Emblem medallion (stylized hero silhouette + pet emoji)
    ctx.save();
    ctx.beginPath();
    ctx.arc(W / 2, 265, 84, 0, Math.PI * 2);
    const medGrad = ctx.createRadialGradient(W / 2, 240, 12, W / 2, 265, 86);
    medGrad.addColorStop(0, '#fef3c7');
    medGrad.addColorStop(0.55, '#6366f1');
    medGrad.addColorStop(1, '#312e81');
    ctx.fillStyle = medGrad;
    ctx.fill();
    ctx.lineWidth = 5;
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    // Stylized Arina guardian silhouette inside medallion
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.arc(W / 2 - 14, 246, 20, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(W / 2 - 44, 314);
    ctx.quadraticCurveTo(W / 2 - 14, 266, W / 2 + 16, 314);
    ctx.closePath();
    ctx.fillStyle = '#fbbf24';
    ctx.fill();
    // Little crown on silhouette
    ctx.beginPath();
    ctx.moveTo(W / 2 - 28, 226);
    ctx.lineTo(W / 2 - 22, 210);
    ctx.lineTo(W / 2 - 14, 222);
    ctx.lineTo(W / 2 - 6, 210);
    ctx.lineTo(W / 2, 226);
    ctx.closePath();
    ctx.fillStyle = '#fef08a';
    ctx.fill();

    // Pet companion badge
    ctx.beginPath();
    ctx.arc(W / 2 + 44, 294, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#1e1b4b';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = '#fde68a';
    ctx.stroke();
    ctx.font = '32px system-ui, "Apple Color Emoji", sans-serif';
    ctx.fillText(summary.petEmoji, W / 2 + 44, 305);
    ctx.restore();

    // Hero name
    ctx.fillStyle = '#fef3c7';
    ctx.font = '900 50px "Nunito", system-ui, sans-serif';
    ctx.fillText('Арина', W / 2, 408);

    // Oath box
    drawRoundedRect(ctx, 76, 434, W - 152, 92, 22);
    ctx.fillStyle = 'rgba(15, 13, 40, 0.65)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
    ctx.stroke();

    ctx.fillStyle = '#e0e7ff';
    ctx.font = 'italic 700 22px "Nunito", system-ui, sans-serif';
    const oathLines = wrapText(ctx, `«${summary.oath}»`, W - 200);
    const startY = oathLines.length === 1 ? 488 : oathLines.length === 2 ? 474 : 464;
    oathLines.forEach((line, idx) => {
      ctx.fillText(line, W / 2, startY + idx * 28);
    });

    // 2x3 Stats Grid
    const cards = [
      {emoji: '🔥', label: 'Ночь в лесу', value: `${summary.nights} / 99`, accent: '#fbbf24'},
      {emoji: '🐾', label: 'Лесные друзья', value: `${summary.friendsCount} / ${summary.friendsTotal}`, accent: '#f472b6'},
      {emoji: '🏅', label: 'Медали', value: `${summary.medalsUnlocked} / ${summary.medalsTotal}`, accent: '#facc15'},
      {emoji: '💎', label: 'Самоцветы Урала', value: `${summary.gemsFound} / ${summary.gemsTotal}`, accent: '#38bdf8'},
      {emoji: '🏰', label: 'Этаж Башни Слов', value: `${summary.towerFloor}`, accent: '#a78bfa'},
      {emoji: '🎨', label: 'Готовые картины', value: `${summary.artworksDone}`, accent: '#34d399'},
    ];

    const colGap = 22;
    const rowGap = 20;
    const cardW = (W - 152 - colGap) / 2;
    const cardH = 104;
    const gridTop = 556;

    cards.forEach((card, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const cx = 76 + col * (cardW + colGap);
      const cy = gridTop + row * (cardH + rowGap);

      drawRoundedRect(ctx, cx, cy, cardW, cardH, 22);
      ctx.fillStyle = 'rgba(20, 17, 52, 0.78)';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.stroke();

      ctx.textAlign = 'left';
      ctx.font = '30px system-ui, "Apple Color Emoji", sans-serif';
      ctx.fillText(card.emoji, cx + 22, cy + 56);

      ctx.fillStyle = '#c7d2fe';
      ctx.font = '700 17px "Nunito", system-ui, sans-serif';
      ctx.fillText(card.label, cx + 68, cy + 38);

      ctx.fillStyle = card.accent;
      ctx.font = '900 32px "Nunito", system-ui, sans-serif';
      ctx.fillText(card.value, cx + 68, cy + 78);
    });

    // Pet companion note + date footer
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 20px "Nunito", system-ui, sans-serif';
    ctx.fillText(`${summary.petEmoji} Рядом: ${summary.petName}`, W / 2, 938);

    ctx.fillStyle = 'rgba(224, 231, 255, 0.8)';
    ctx.font = '700 18px "Nunito", system-ui, sans-serif';
    ctx.fillText(`Сохранено: ${summary.prettyDate}`, W / 2, 974);
  }, [summary]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    audioEngine.playSfx('gemFind');
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `arina-achievements-${summary.dateKey}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setDownloaded(true);
      window.setTimeout(() => setDownloaded(false), 2600);
    } catch {
      // Ignore download errors in restricted iframes
    }
  };

  return (
    <div
      data-testid="achievement-postcard-modal"
      className="fixed inset-0 z-[75] flex items-center justify-center bg-black/84 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Открытка достижений Арины"
    >
      <div className="w-full max-w-sm max-h-[92dvh] flex flex-col rounded-3xl border border-amber-300/50 bg-[#19153d] p-4 shadow-2xl space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="font-display text-lg font-black text-amber-200 leading-tight">
              📸 Открытка Хранительницы
            </h3>
            <p className="text-[11px] font-bold text-indigo-200">
              Памятный постер достижений Арины
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('tap');
              onClose();
            }}
            aria-label="Закрыть открытку"
            className="game-btn rounded-xl p-1.5 text-indigo-200 hover:bg-white/10"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 min-h-0 flex items-center justify-center overflow-hidden rounded-2xl border border-white/10 bg-black/30 p-2">
          <canvas
            ref={canvasRef}
            className="max-h-[60dvh] w-auto rounded-xl shadow-2xl"
          />
        </div>

        <button
          type="button"
          data-testid="postcard-download-btn"
          onClick={handleDownload}
          className="game-btn flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-amber-300 to-yellow-400 py-3 text-sm font-black text-slate-950 shadow-lg hover:brightness-105"
        >
          <Download className="w-4 h-4" />
          <span>{downloaded ? 'Сохранено! ✓' : '💾 Сохранить на iPhone'}</span>
        </button>
      </div>
    </div>
  );
};
