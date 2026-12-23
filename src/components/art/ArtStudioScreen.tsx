import React, {useMemo, useRef, useState} from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Eraser,
  HelpCircle,
  Lock,
  PaintBucket,
  RotateCw,
  Sparkles,
  Trash2,
  Undo2,
} from 'lucide-react';
import {audioEngine} from '../../audio/AudioEngine';
import {COLORING_PAGES, type ColoringPageDef} from '../../data/coloringPages';
import {
  ART_COMPLETION_REWARD_DIAMONDS,
  ART_STICKERS,
  GRADIENT_ART_COLORS,
  SOLID_ART_COLORS,
  STICKER_CATEGORIES,
  type StickerCategory,
  countFilledRegions,
  getTotalArtSparks,
  isArtColorUnlocked,
  isArtworkComplete,
} from '../../data/coloringPalette';
import type {ArtSticker, ArtStickerKind, PlayerState, SavedArtwork} from '../../types/game';
import {ArtStudioOnboarding} from './ArtStudioOnboarding';
import {ColoringCanvasSvg} from './ColoringCanvasSvg';
import {BardGuitarPanel} from '../music/BardGuitarPanel';
import {GUITAR_MELODIES} from '../../data/guitarMelodies';
import {useWakeLock} from '../../hooks/useWakeLock';

export type CreativeStudioTab = 'album' | 'guitar' | 'gallery';

interface ArtStudioScreenProps {
  state: PlayerState;
  initialTab?: CreativeStudioTab;
  allowAutoIntro?: boolean;
  onMarkIntroSeen?: () => void;
  onSaveArtwork: (
    pageId: string,
    updater: SavedArtwork | ((prev: SavedArtwork) => SavedArtwork),
    completionRewardDiamonds?: number
  ) => void;
  onSetFramedPage: (pageId: string) => void;
  onCompleteMelody?: (melodyId: string) => {awardedDiamonds: number; isFirstCompletion: boolean};
  onBack: () => void;
}

interface FillSparkle {
  id: number;
  x: number;
  y: number;
}

function emptyArtwork(pageId: string): SavedArtwork {
  return {
    pageId,
    regionColors: {},
    stickers: [],
    autoFrame: false,
    rewardClaimed: false,
  };
}

export const ArtStudioScreen: React.FC<ArtStudioScreenProps> = ({
  state,
  initialTab = 'album',
  allowAutoIntro = true,
  onMarkIntroSeen,
  onSaveArtwork,
  onSetFramedPage,
  onCompleteMelody,
  onBack,
}) => {
  useWakeLock(true);
  const [selectedPageId, setSelectedPageId] = useState<string | null>(null);
  const [mode, setMode] = useState<'fill' | 'sticker'>('fill');
  const [selectedColorId, setSelectedColorId] = useState<string>('c_amber');
  const [selectedStickerKind, setSelectedStickerKind] = useState<ArtStickerKind>('star');
  const [stickerCategory, setStickerCategory] = useState<StickerCategory>('sky');
  const [selectedStickerId, setSelectedStickerId] = useState<string | null>(null);
  const [undoStack, setUndoStack] = useState<SavedArtwork[]>([]);
  const [sparkles, setSparkles] = useState<FillSparkle[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const [galleryTab, setGalleryTab] = useState<CreativeStudioTab>(initialTab);
  const [showIntro, setShowIntro] = useState<boolean>(
    () => allowAutoIntro && !state.artStudioIntroSeen
  );

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{id: string; pointerId: number} | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const latestArtMapRef = useRef<Record<string, SavedArtwork>>({});
  const selectedColorRef = useRef<string>('c_amber');
  const sparkleSeqRef = useRef<number>(0);

  const artStudio = state.artStudio ?? {artworks: {}, framedPageId: null, artSparks: 0};
  const totalSparks = getTotalArtSparks(state);

  const activePage: ColoringPageDef | null = useMemo(
    () => (selectedPageId ? COLORING_PAGES.find((p) => p.id === selectedPageId) ?? null : null),
    [selectedPageId]
  );

  const currentArtwork: SavedArtwork | null = activePage
    ? artStudio.artworks[activePage.id] ?? emptyArtwork(activePage.id)
    : null;

  const showToast = (msg: string, ms = 2600) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), ms);
  };

  const getLatestArtwork = (pageId: string): SavedArtwork => {
    return (
      latestArtMapRef.current[pageId] ??
      artStudio.artworks[pageId] ??
      emptyArtwork(pageId)
    );
  };

  const commitArtwork = (
    page: ColoringPageDef,
    buildNext: (prev: SavedArtwork) => SavedArtwork,
    pushUndo = true
  ) => {
    const prev = getLatestArtwork(page.id);
    if (pushUndo) {
      setUndoStack((stack) => [...stack.slice(-19), prev]);
    }

    const rawNext = buildNext(prev);
    const regionIds = page.regions.map((r) => r.id);
    const completeNow = isArtworkComplete(regionIds, rawNext);
    let reward = 0;
    const saved: SavedArtwork = {
      ...rawNext,
      updatedAt: new Date().toISOString().slice(0, 10),
    };
    if (completeNow && !prev.rewardClaimed && !saved.rewardClaimed) {
      saved.rewardClaimed = true;
      reward = ART_COMPLETION_REWARD_DIAMONDS;
      audioEngine.playSfx('victory');
      showToast(`Шедевр готов! Награда +${reward} 💎!`, 3600);
    }

    latestArtMapRef.current[page.id] = saved;
    onSaveArtwork(page.id, () => saved, reward);
  };

  const handleRegionTap = (regionId: string, clientX: number, clientY: number) => {
    if (!activePage) return;
    audioEngine.playSfx('brushFill');

    const spId = ++sparkleSeqRef.current;
    const wrap = svgRef.current?.parentElement?.getBoundingClientRect();
    if (wrap) {
      setSparkles((prev) => [
        ...prev.slice(-6),
        {id: spId, x: clientX - wrap.left, y: clientY - wrap.top},
      ]);
      window.setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => s.id !== spId));
      }, 520);
    }

    const chosenColor = selectedColorRef.current;
    commitArtwork(activePage, (prev) => ({
      ...prev,
      regionColors: {
        ...prev.regionColors,
        [regionId]: chosenColor,
      },
    }));
  };

  const handleAddSticker = (pctX: number, pctY: number) => {
    if (!activePage) return;
    audioEngine.playSfx('pet');
    const newSticker: ArtSticker = {
      id: `st_${Date.now()}_${Math.floor(Math.random() * 999)}`,
      kind: selectedStickerKind,
      x: pctX,
      y: pctY,
      scale: 1,
      rotation: 0,
    };
    setSelectedStickerId(newSticker.id);
    commitArtwork(activePage, (prev) => ({
      ...prev,
      stickers: [...prev.stickers.slice(-49), newSticker],
    }));
  };

  const handleStickerPointerDown = (
    e: React.PointerEvent<SVGGElement>,
    sticker: ArtSticker
  ) => {
    setSelectedStickerId(sticker.id);
    dragRef.current = {id: sticker.id, pointerId: e.pointerId};
    svgRef.current?.setPointerCapture?.(e.pointerId);
  };

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current || !activePage || !svgRef.current) return;
    if (dragRef.current.pointerId !== e.pointerId) return;
    const rect = svgRef.current.getBoundingClientRect();
    const pctX = Math.max(6, Math.min(94, ((e.clientX - rect.left) / rect.width) * 100));
    const pctY = Math.max(6, Math.min(94, ((e.clientY - rect.top) / rect.height) * 100));
    const targetId = dragRef.current.id;
    onSaveArtwork(activePage.id, (prev) => {
      const next = {
        ...prev,
        stickers: prev.stickers.map((s) =>
          s.id === targetId ? {...s, x: pctX, y: pctY} : s
        ),
      };
      latestArtMapRef.current[activePage.id] = next;
      return next;
    });
  };

  const handleSvgPointerUp = () => {
    dragRef.current = null;
  };

  const handleUndo = () => {
    if (!activePage || undoStack.length === 0) return;
    audioEngine.playSfx('tap');
    const prev = undoStack[undoStack.length - 1];
    setUndoStack((stack) => stack.slice(0, -1));
    latestArtMapRef.current[activePage.id] = prev;
    onSaveArtwork(activePage.id, () => prev);
  };

  const handleReset = () => {
    if (!activePage) return;
    audioEngine.playSfx('miss');
    setSelectedStickerId(null);
    commitArtwork(activePage, (prev) => ({
      ...emptyArtwork(activePage.id),
      rewardClaimed: prev.rewardClaimed,
      autoFrame: false,
    }));
  };

  const handleToggleFrame = () => {
    if (!activePage) return;
    audioEngine.playSfx('equipItem');
    commitArtwork(activePage, (prev) => ({
      ...prev,
      autoFrame: !prev.autoFrame,
    }));
  };

  const handleDeleteSelectedSticker = () => {
    if (!activePage || !selectedStickerId) return;
    audioEngine.playSfx('tap');
    const removeId = selectedStickerId;
    commitArtwork(activePage, (prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== removeId),
    }));
    setSelectedStickerId(null);
  };

  const handleScaleSelectedSticker = (delta: number) => {
    if (!activePage || !selectedStickerId) return;
    audioEngine.playSfx('tap');
    const targetId = selectedStickerId;
    commitArtwork(activePage, (prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => {
        if (s.id !== targetId) return s;
        const base = typeof s.scale === 'number' && Number.isFinite(s.scale) ? s.scale : 1;
        const nextScale = Math.max(0.55, Math.min(2.6, Math.round((base + delta) * 100) / 100));
        return {...s, scale: nextScale};
      }),
    }));
  };

  const handleRotateSelectedSticker = (deltaDeg = 30) => {
    if (!activePage || !selectedStickerId) return;
    audioEngine.playSfx('tap');
    const targetId = selectedStickerId;
    commitArtwork(activePage, (prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) => {
        if (s.id !== targetId) return s;
        const base = typeof s.rotation === 'number' && Number.isFinite(s.rotation) ? s.rotation : 0;
        const nextRot = (((Math.round(base + deltaDeg)) % 360) + 360) % 360;
        return {...s, rotation: nextRot};
      }),
    }));
  };

  const handleHangInFrame = () => {
    if (!activePage) return;
    audioEngine.playSfx('victory');
    onSetFramedPage(activePage.id);
    showToast('Готово! Картина повешена в Галерее и в твоей комнате в Башне Слов ✨', 3400);
  };

  const handleExportPng = () => {
    const svgEl = svgRef.current;
    if (!svgEl || !activePage) return;
    audioEngine.playSfx('diamond');
    try {
      const serializer = new XMLSerializer();
      const svgString = serializer.serializeToString(svgEl);
      const blob = new Blob([svgString], {type: 'image/svg+xml;charset=utf-8'});
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        canvas.width = 720;
        canvas.height = 880;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.fillStyle = '#fffdf7';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const pngUrl = canvas.toDataURL('image/png');
          const link = document.createElement('a');
          link.download = `arina-${activePage.id}.png`;
          link.href = pngUrl;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          showToast('Картинка сохранена в PNG! 🎉');
        }
        URL.revokeObjectURL(url);
      };
      img.onerror = () => {
        URL.revokeObjectURL(url);
        showToast('Не удалось сохранить PNG на этом устройстве.');
      };
      img.src = url;
    } catch {
      showToast('Не удалось сохранить картинку.');
    }
  };

  const framedPage = artStudio.framedPageId
    ? COLORING_PAGES.find((p) => p.id === artStudio.framedPageId) ?? null
    : null;

  const startedPages = COLORING_PAGES.filter((p) => {
    const art = artStudio.artworks[p.id];
    return art && (Object.keys(art.regionColors).length > 0 || art.stickers.length > 0);
  });

  // Active coloring easel screen (compact, fits iPhone viewport cleanly without gray scrollbars)
  if (activePage && currentArtwork) {
    const regionIds = activePage.regions.map((r) => r.id);
    const filledCount = countFilledRegions(regionIds, currentArtwork);
    const totalCount = regionIds.length;
    const isFramed = artStudio.framedPageId === activePage.id;
    const selectedSticker = selectedStickerId
      ? currentArtwork.stickers.find((s) => s.id === selectedStickerId) ?? null
      : null;
    const selectedStickerScale = selectedSticker
      ? typeof selectedSticker.scale === 'number' && Number.isFinite(selectedSticker.scale)
        ? selectedSticker.scale
        : 1
      : 1;

    return (
      <div
        data-testid="art-studio-easel"
        className="fixed inset-0 z-50 flex flex-col h-[100dvh] w-full bg-gradient-to-b from-[#1f163f] via-[#191436] to-[#120e28] text-white overflow-hidden"
      >
        {/* Top Easel Header */}
        <div className="pt-safe shrink-0 flex items-center justify-between gap-2 px-3 py-2 border-b border-white/10 bg-[#181235]/95">
          <button
            type="button"
            data-testid="art-back-to-album"
            onClick={() => {
              audioEngine.playSfx('tap');
              setSelectedPageId(null);
              setUndoStack([]);
              setSelectedStickerId(null);
            }}
            aria-label="Назад в альбом"
            className="game-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-950 border border-white/10 text-indigo-100"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          <div className="min-w-0 flex-1 text-center">
            <div className="font-display text-sm font-black text-amber-200 leading-tight">
              {activePage.title}
            </div>
            <div className="text-[10.5px] font-bold text-indigo-200 tabular-nums">
              Закрашено: {filledCount}/{totalCount}
              {currentArtwork.rewardClaimed ? ' · +35 💎 получено' : ` · +${ART_COMPLETION_REWARD_DIAMONDS} 💎 за готовую`}
            </div>
          </div>

          <button
            type="button"
            data-testid="art-export-png-btn"
            onClick={handleExportPng}
            aria-label="Сохранить картинку"
            className="game-btn flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 border border-emerald-300/40 text-emerald-200"
          >
            <Download className="w-4 h-4" />
          </button>
        </div>

        {/* Center Coloring Canvas */}
        <div className="relative flex-1 min-h-0 flex items-center justify-center px-3 py-2 overflow-hidden">
          <div className="relative h-full max-h-[430px] aspect-[360/440] rounded-2xl overflow-hidden shadow-[0_12px_40px_rgba(0,0,0,0.55)] ring-2 ring-amber-200/35 bg-[#fffdf7]">
            <ColoringCanvasSvg
              page={activePage}
              artwork={currentArtwork}
              gradPrefix="easel"
              className="w-full h-full block"
              interactive
              mode={mode}
              selectedStickerId={selectedStickerId}
              svgRef={svgRef}
              onRegionTap={handleRegionTap}
              onCanvasTap={handleAddSticker}
              onStickerPointerDown={handleStickerPointerDown}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={handleSvgPointerUp}
            />
            {sparkles.map((sp) => (
              <span
                key={sp.id}
                style={{left: sp.x, top: sp.y}}
                className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 text-xl animate-ping"
              >
                ✨
              </span>
            ))}
          </div>

          {toast && (
            <div className="pointer-events-none fixed top-[calc(max(env(safe-area-inset-top,0px),12px)+56px)] left-1/2 -translate-x-1/2 z-50 w-[min(92vw,360px)] rounded-2xl border border-amber-300/60 bg-[#14102f]/95 px-3.5 py-2 text-center text-xs font-black text-amber-200 shadow-2xl leading-snug">
              {toast}
            </div>
          )}
        </div>

        {/* Bottom Dock: Mode Switch, Quick Actions & Palette */}
        <div className="pb-nav-safe shrink-0 border-t border-white/10 bg-[#161131]/95 px-2.5 pt-2 pb-2 space-y-2">
          {/* Row 1: Mode Switch + Tool Buttons */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1 rounded-xl bg-indigo-950/90 p-0.5 border border-white/10">
              <button
                type="button"
                data-testid="art-mode-fill"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setMode('fill');
                  setSelectedStickerId(null);
                }}
                className={`game-btn flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-black transition ${
                  mode === 'fill'
                    ? 'bg-amber-400 text-slate-950'
                    : 'text-indigo-200'
                }`}
              >
                <PaintBucket className="w-3.5 h-3.5" />
                <span>Заливка</span>
              </button>
              <button
                type="button"
                data-testid="art-mode-sticker"
                onClick={() => {
                  audioEngine.playSfx('tap');
                  setMode('sticker');
                }}
                className={`game-btn flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-black transition ${
                  mode === 'sticker'
                    ? 'bg-pink-500 text-white'
                    : 'text-indigo-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Стикеры</span>
              </button>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                data-testid="art-undo-btn"
                onClick={handleUndo}
                disabled={undoStack.length === 0}
                aria-label="Отменить"
                className="game-btn flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-950 border border-white/10 text-indigo-100 disabled:opacity-35"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                data-testid="art-autoframe-btn"
                onClick={handleToggleFrame}
                title="Показать/скрыть рамку"
                aria-label="Показать или скрыть рамку"
                className={`game-btn flex h-8 items-center gap-1 rounded-xl border px-2 text-[10.5px] font-black transition ${
                  currentArtwork.autoFrame
                    ? 'border-amber-300 bg-amber-400/25 text-amber-200'
                    : 'border-white/10 bg-indigo-950 text-indigo-200'
                }`}
              >
                <span aria-hidden="true" className="text-sm leading-none">🖼️</span>
                <span className="hidden sm:inline">Рамка</span>
              </button>
              <button
                type="button"
                data-testid="art-reset-btn"
                onClick={handleReset}
                title="Сбросить рисунок"
                aria-label="Сбросить рисунок"
                className="game-btn flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-950 border border-white/10 text-rose-200"
              >
                <Eraser className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Row 2: Color Palette (16 solid in 2 neat rows + 4 gradients in 2x2 grid) OR Sticker Picker */}
          {mode === 'fill' ? (
            <div className="space-y-2">
              <div className="grid grid-cols-8 gap-1.5 rounded-2xl border border-white/10 bg-indigo-950/60 p-1.5">
                {SOLID_ART_COLORS.map((col) => {
                  const selected = selectedColorId === col.id;
                  return (
                    <button
                      key={col.id}
                      type="button"
                      data-testid={`art-color-${col.id}`}
                      title={col.name}
                      aria-label={col.name}
                      onClick={() => {
                        audioEngine.playSfx('tap');
                        selectedColorRef.current = col.id;
                        setSelectedColorId(col.id);
                      }}
                      style={{background: col.hex}}
                      className={`game-btn mx-auto h-7 w-7 sm:h-8 sm:w-8 rounded-full border-2 transition ${
                        selected
                          ? 'scale-110 border-white ring-2 ring-amber-300 shadow-lg'
                          : 'border-black/30 hover:scale-105'
                      }`}
                    />
                  );
                })}
              </div>

              <div className="grid grid-cols-2 gap-1.5">
                {GRADIENT_ART_COLORS.map((grad) => {
                  const unlocked = isArtColorUnlocked(grad, state);
                  const selected = selectedColorId === grad.id;
                  return (
                    <button
                      key={grad.id}
                      type="button"
                      data-testid={`art-grad-${grad.id}`}
                      onClick={() => {
                        if (!unlocked) {
                          audioEngine.playSfx('miss');
                          showToast(
                            `${grad.name}: заверши картину в Мастерской или подними Костёр (${grad.unlockHint}).`,
                            3600
                          );
                          return;
                        }
                        audioEngine.playSfx('diamond');
                        selectedColorRef.current = grad.id;
                        setSelectedColorId(grad.id);
                      }}
                      className={`game-btn relative min-h-[34px] px-2.5 py-1.5 rounded-xl border text-[11px] font-black flex items-center gap-2 text-left transition ${
                        selected
                          ? 'border-amber-300 bg-indigo-900 ring-2 ring-amber-300/70 text-white shadow'
                          : unlocked
                          ? 'border-white/25 bg-indigo-950/90 text-white hover:border-amber-300/60'
                          : 'border-indigo-300/20 bg-indigo-950/75 text-indigo-200/85'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        style={{background: grad.hex}}
                        className={`h-4 w-4 shrink-0 rounded-full border border-white/60 shadow ${
                          unlocked ? '' : 'opacity-65'
                        }`}
                      />
                      <span className="flex-1 leading-tight">{grad.name}</span>
                      {!unlocked && <Lock className="w-3 h-3 text-amber-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                data-testid="art-hang-frame-btn"
                onClick={handleHangInFrame}
                className={`game-btn w-full flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-black transition ${
                  isFramed
                    ? 'bg-[#10b981] text-slate-950'
                    : 'bg-gradient-to-r from-amber-300 to-yellow-400 text-slate-950'
                }`}
              >
                {isFramed ? <Check className="w-3.5 h-3.5" /> : <span aria-hidden="true">🖼️</span>}
                <span>{isFramed ? 'В рамке в Галерее' : 'Повесить в рамку'}</span>
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Category tabs for 20 stickers */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="grid grid-cols-3 gap-1 flex-1 min-w-[220px] rounded-xl border border-white/10 bg-indigo-950/75 p-0.5">
                  {STICKER_CATEGORIES.map((cat) => {
                    const activeCat = stickerCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        data-testid={`art-sticker-cat-${cat.id}`}
                        onClick={() => {
                          audioEngine.playSfx('tap');
                          setStickerCategory(cat.id);
                        }}
                        className={`game-btn flex min-w-0 items-center justify-center gap-1 rounded-lg px-1.5 py-1.5 text-[10.5px] font-black transition ${
                          activeCat
                            ? 'bg-pink-500/80 text-white shadow'
                            : 'text-indigo-200/80 hover:text-white'
                        }`}
                      >
                        <span aria-hidden="true" className="shrink-0">{cat.emoji}</span>
                        <span className="truncate">{cat.label}</span>
                      </button>
                    );
                  })}
                </div>
                {!selectedSticker && (
                  <button
                    type="button"
                    data-testid="art-hang-frame-btn-sticker"
                    onClick={handleHangInFrame}
                    className="game-btn shrink-0 flex h-8 items-center justify-center gap-1 rounded-xl bg-amber-400 px-3 text-[10.5px] font-black text-slate-950 whitespace-nowrap"
                  >
                    <span aria-hidden="true">🖼️</span>
                    <span>В рамку!</span>
                  </button>
                )}
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {ART_STICKERS.filter((s) => s.category === stickerCategory).map((st) => {
                  const active = selectedStickerKind === st.kind;
                  return (
                    <button
                      key={st.kind}
                      type="button"
                      data-testid={`art-sticker-pick-${st.kind}`}
                      onClick={() => {
                        audioEngine.playSfx('tap');
                        setSelectedStickerKind(st.kind);
                      }}
                      className={`game-btn flex flex-col items-center justify-center h-12 rounded-xl border px-1 transition ${
                        active
                          ? 'border-pink-300 bg-pink-500/28 shadow-md ring-1 ring-pink-300/60'
                          : 'border-white/10 bg-indigo-950/85 hover:border-white/25'
                      }`}
                    >
                      <span className="text-lg leading-none">{st.emoji}</span>
                      <span className="text-[8.5px] font-bold text-indigo-100 mt-0.5 leading-none truncate max-w-full">
                        {st.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedSticker && (
                <div
                  data-testid="art-sticker-controls"
                  className="flex items-center justify-between gap-1.5 rounded-2xl border border-amber-300/35 bg-indigo-950/90 px-2 py-1.5"
                >
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      data-testid="art-sticker-scale-down"
                      onClick={() => handleScaleSelectedSticker(-0.15)}
                      disabled={selectedStickerScale <= 0.55}
                      aria-label="Уменьшить стикер"
                      className="game-btn flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-indigo-900 text-lg font-black text-white disabled:opacity-35"
                    >
                      −
                    </button>
                    <span
                      data-testid="art-sticker-scale-label"
                      className="min-w-[44px] text-center text-xs font-black text-amber-200 tabular-nums"
                    >
                      {Math.round(selectedStickerScale * 100)}%
                    </span>
                    <button
                      type="button"
                      data-testid="art-sticker-scale-up"
                      onClick={() => handleScaleSelectedSticker(0.15)}
                      disabled={selectedStickerScale >= 2.6}
                      aria-label="Увеличить стикер"
                      className="game-btn flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-indigo-900 text-lg font-black text-white disabled:opacity-35"
                    >
                      +
                    </button>
                    <button
                      type="button"
                      data-testid="art-sticker-rotate-btn"
                      onClick={() => handleRotateSelectedSticker(30)}
                      title="Повернуть на 30°"
                      aria-label="Повернуть стикер"
                      className="game-btn flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/40 bg-amber-400/20 text-amber-200"
                    >
                      <RotateCw className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    type="button"
                    data-testid="art-delete-sticker-btn"
                    onClick={handleDeleteSelectedSticker}
                    aria-label="Удалить выбранный стикер"
                    className="game-btn shrink-0 flex h-9 items-center gap-1 rounded-xl bg-rose-500/25 border border-rose-400/50 px-2.5 text-[11px] font-black text-rose-200"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Убрать</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Album & Gallery View
  return (
    <div
      data-testid="art-studio-screen"
      className="relative w-full max-w-4xl mx-auto px-3 py-3 pb-28 space-y-3"
    >
      {/* Header Banner */}
      <div className="rounded-3xl border border-amber-300/35 bg-gradient-to-r from-[#2e1e59] via-[#261a4f] to-[#1e2752] p-4 shadow-xl space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('tap');
                onBack();
              }}
              aria-label="Назад"
              className="game-btn mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-950/90 border border-white/10 text-indigo-100"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <h1 className="font-display text-lg sm:text-xl font-black text-amber-200 leading-tight">
                Творческая Мастерская
              </h1>
              <p className="mt-0.5 text-[11px] font-bold text-indigo-200 leading-snug">
                {COLORING_PAGES.length} раскрасок · {GUITAR_MELODIES.length} мелодий на гитаре · твоя галерея
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {totalSparks > 0 && (
              <div className="rounded-xl bg-pink-500/20 border border-pink-300/40 px-2 py-1 text-[11px] font-black text-pink-200 tabular-nums">
                ✨ {totalSparks}
              </div>
            )}
            <button
              type="button"
              data-testid="art-intro-open-btn"
              title="История"
              aria-label="История Творческой Мастерской"
              onClick={() => {
                audioEngine.playSfx('pageFlip');
                setShowIntro(true);
              }}
              className="game-btn flex h-9 w-9 items-center justify-center rounded-xl border border-amber-300/35 bg-indigo-950/90 text-amber-200 hover:bg-indigo-900"
            >
              <HelpCircle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 3 Equal Studio Tabs */}
        <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Разделы Мастерской">
          <button
            type="button"
            role="tab"
            aria-selected={galleryTab === 'album'}
            data-testid="art-tab-album"
            onClick={() => {
              audioEngine.playSfx('tap');
              setGalleryTab('album');
            }}
            className={`game-btn flex min-w-0 flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-2xl py-2 px-2 text-[11px] sm:text-xs font-black transition ${
              galleryTab === 'album'
                ? 'bg-amber-400 text-slate-950 shadow'
                : 'bg-indigo-950/80 text-indigo-200'
            }`}
          >
            <span>🎨 Рисунки</span>
            <span className="rounded-lg bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">
              {COLORING_PAGES.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={galleryTab === 'guitar'}
            data-testid="art-tab-guitar"
            onClick={() => {
              audioEngine.playSfx('tap');
              setGalleryTab('guitar');
            }}
            className={`game-btn flex min-w-0 flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-2xl py-2 px-2 text-[11px] sm:text-xs font-black transition ${
              galleryTab === 'guitar'
                ? 'bg-gradient-to-r from-amber-300 to-orange-400 text-slate-950 shadow'
                : 'bg-indigo-950/80 text-indigo-200'
            }`}
          >
            <span>🎸 Гитара</span>
            <span className="rounded-lg bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">
              {(state.completedGuitarMelodies ?? []).length}/{GUITAR_MELODIES.length}
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={galleryTab === 'gallery'}
            data-testid="art-tab-gallery"
            onClick={() => {
              audioEngine.playSfx('tap');
              setGalleryTab('gallery');
            }}
            className={`game-btn flex min-w-0 flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-2xl py-2 px-2 text-[11px] sm:text-xs font-black transition ${
              galleryTab === 'gallery'
                ? 'bg-pink-500 text-white shadow'
                : 'bg-indigo-950/80 text-indigo-200'
            }`}
          >
            <span>🖼️ Галерея</span>
            <span className="rounded-lg bg-black/15 px-1.5 py-0.5 text-[10px] tabular-nums">
              {startedPages.length}
            </span>
          </button>
        </div>
      </div>

      {toast && (
        <div className="rounded-2xl border border-amber-300/50 bg-[#19143a]/95 px-3 py-2 text-center text-xs font-black text-amber-200">
          {toast}
        </div>
      )}

      {galleryTab === 'album' ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {COLORING_PAGES.map((page) => {
            const unlocked = page.isUnlocked(state);
            const saved = artStudio.artworks[page.id];
            const filled = countFilledRegions(
              page.regions.map((r) => r.id),
              saved
            );
            const total = page.regions.length;
            const isFramed = artStudio.framedPageId === page.id;

            return (
              <button
                key={page.id}
                type="button"
                data-testid={`art-page-card-${page.id}`}
                onClick={() => {
                  if (!unlocked) {
                    audioEngine.playSfx('miss');
                    showToast(`${page.title}: ${page.unlockHint}`);
                    return;
                  }
                  audioEngine.playSfx('pageFlip');
                  setSelectedPageId(page.id);
                  setUndoStack([]);
                  setSelectedStickerId(null);
                }}
                className={`game-btn relative flex flex-col overflow-hidden rounded-2xl border text-left transition active:scale-[0.98] ${
                  unlocked
                    ? isFramed
                      ? 'border-amber-300 bg-indigo-950/90 shadow-[0_0_18px_rgba(251,191,36,0.28)]'
                      : 'border-indigo-400/30 bg-[#1c1742]/95 hover:border-amber-300/60'
                    : 'border-white/10 bg-[#120f2b]/90 opacity-70'
                }`}
              >
                <div className="relative w-full aspect-[360/440] bg-[#fffdf7] overflow-hidden">
                  <div
                    className="w-full h-full"
                    style={unlocked ? undefined : {filter: 'blur(8px)', opacity: 0.45}}
                  >
                    <ColoringCanvasSvg
                      page={page}
                      artwork={saved}
                      gradPrefix={`thumb-${page.id}`}
                      className="w-full h-full block"
                    />
                  </div>
                  {!unlocked && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-indigo-950/55 backdrop-blur-md p-2.5 text-center">
                      <div className="relative mb-1.5 flex h-11 w-11 items-center justify-center rounded-2xl border border-amber-300/50 bg-indigo-950/80 shadow-lg">
                        <Lock className="w-5 h-5 text-amber-300" />
                        <span aria-hidden="true" className="absolute -top-1.5 -right-1.5 text-xs">✨</span>
                      </div>
                      <span className="text-[10.5px] font-black text-amber-100 leading-snug">
                        {page.unlockHint}
                      </span>
                    </div>
                  )}
                  {isFramed && (
                    <span className="absolute top-1.5 right-1.5 rounded-lg bg-amber-400 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950 shadow">
                      🖼️ В рамке
                    </span>
                  )}
                  {saved?.rewardClaimed && (
                    <span className="absolute top-1.5 left-1.5 rounded-lg bg-emerald-400 px-1.5 py-0.5 text-[9.5px] font-black text-slate-950 shadow">
                      Готово
                    </span>
                  )}
                </div>

                <div className="p-2.5 space-y-1 flex-1 flex flex-col justify-between">
                  <div className="text-xs font-black text-white leading-tight line-clamp-2 min-h-[2.4em]">
                    {page.title}
                  </div>
                  <div className="flex items-start justify-between gap-1 text-[10px] font-bold text-indigo-200 tabular-nums leading-snug">
                    <span>{unlocked ? `${filled}/${total} обл.` : page.unlockHint}</span>
                    {unlocked && !saved?.rewardClaimed && (
                      <span className="text-amber-300 shrink-0">+{ART_COMPLETION_REWARD_DIAMONDS} 💎</span>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      ) : galleryTab === 'guitar' ? (
        <BardGuitarPanel
          audioSettings={state.audio}
          completedMelodyIds={state.completedGuitarMelodies ?? []}
          onCompleteMelody={onCompleteMelody}
        />
      ) : (
        <div className="space-y-3">
          {framedPage ? (
            <div className="rounded-3xl border-2 border-amber-300/65 bg-gradient-to-b from-[#332258] to-[#1a143a] p-4 flex flex-col sm:flex-row items-center gap-4 shadow-xl">
              <div className="w-40 aspect-[360/440] shrink-0 rounded-xl overflow-hidden border-4 border-amber-300 shadow-2xl bg-[#fffdf7]">
                <ColoringCanvasSvg
                  page={framedPage}
                  artwork={artStudio.artworks[framedPage.id]}
                  gradPrefix="gallery-main"
                  className="w-full h-full block"
                />
              </div>
              <div className="text-center sm:text-left space-y-2">
                <span className="inline-flex items-center gap-1 rounded-xl bg-amber-400/20 border border-amber-300/40 px-2.5 py-1 text-[10px] font-black text-amber-200">
                  🖼️ Висит в рамке в Башне Слов
                </span>
                <h2 className="font-display text-xl font-black text-white">
                  {framedPage.title}
                </h2>
                <p className="text-xs text-indigo-200">
                  {framedPage.subtitle}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('pageFlip');
                    setSelectedPageId(framedPage.id);
                  }}
                  className="game-btn rounded-2xl bg-amber-400 px-4 py-2 text-xs font-black text-slate-950"
                >
                  Докрасить шедевр
                </button>
              </div>
            </div>
          ) : (
            <div className="rounded-3xl border border-indigo-400/25 bg-[#1b1640]/90 p-5 text-center space-y-2">
              <div className="text-3xl">🖼️</div>
              <div className="text-sm font-black text-white">
                Пока ни одна картина не повешена в рамку
              </div>
              <p className="text-xs text-indigo-200">
                Раскрась любую картинку и нажми «В рамку!» — она появится здесь и на стене в Комнатах Башни Слов!
              </p>
            </div>
          )}

          {startedPages.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {startedPages.map((p) => {
                const art = artStudio.artworks[p.id];
                const framed = artStudio.framedPageId === p.id;
                return (
                  <div
                    key={p.id}
                    className="rounded-2xl border border-indigo-400/25 bg-[#1b1640] p-2 space-y-2"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('pageFlip');
                        setSelectedPageId(p.id);
                      }}
                      className="block w-full aspect-[360/440] rounded-xl overflow-hidden bg-[#fffdf7] border border-amber-200/30"
                    >
                      <ColoringCanvasSvg
                        page={p}
                        artwork={art}
                        gradPrefix={`gal-${p.id}`}
                        className="w-full h-full block"
                      />
                    </button>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="text-[11px] font-black text-white leading-tight line-clamp-2 min-h-[2.4em]">
                        {p.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('victory');
                          onSetFramedPage(p.id);
                          showToast('Готово! Картина повешена в Галерее и в твоей комнате в Башне Слов ✨', 3400);
                        }}
                        className={`game-btn shrink-0 rounded-lg px-2 py-1 text-[9.5px] font-black ${
                          framed
                            ? 'bg-emerald-400 text-slate-950'
                            : 'bg-amber-400/20 text-amber-200 border border-amber-300/35'
                        }`}
                      >
                        {framed ? 'В рамке' : 'Повесить'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {showIntro && (
        <ArtStudioOnboarding
          onComplete={() => {
            setShowIntro(false);
            onMarkIntroSeen?.();
          }}
          onSkip={() => {
            setShowIntro(false);
            onMarkIntroSeen?.();
          }}
        />
      )}
    </div>
  );
};
