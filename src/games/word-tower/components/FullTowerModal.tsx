import React, {useEffect, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {ArrowDown, ArrowUp, Sparkles, X} from 'lucide-react';
import {audioEngine} from '../../../audio/AudioEngine';
import {ColoringCanvasSvg} from '../../../components/art/ColoringCanvasSvg';
import {getColoringPageById} from '../../../data/coloringPages';
import type {ArtStudioState} from '../../../types/game';
import {getFloorPalette, getFloorWindowScenes} from '../wordTowerEngine';
import {WiseOwlSvg, renderRoomDecorSvg} from './TowerRoomSvgs';

interface FullTowerModalProps {
  currentFloor: number;
  highestFloor: number;
  decorEnabled: string[];
  artStudio?: ArtStudioState;
  onClose: () => void;
}

interface FloorCardInfo {
  floor: number;
  title: string;
  description: string;
}

export const FullTowerModal: React.FC<FullTowerModalProps> = ({
  currentFloor,
  highestFloor,
  decorEnabled,
  artStudio,
  onClose,
}) => {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const [nearBottom, setNearBottom] = useState(false);
  const [selectedFloor, setSelectedFloor] = useState<FloorCardInfo | null>(null);

  const framedPage = getColoringPageById(artStudio?.framedPageId);
  const framedArtwork = framedPage ? artStudio?.artworks[framedPage.id] : undefined;
  const showMoonVane = decorEnabled.includes('moon_weathervane') || decorEnabled.includes('weathervane_gold');

  // Show all built floors from highest down to Floor 1 (minimum 1 floor preview even if 0 built yet)
  const topFloor = Math.max(1, highestFloor, currentFloor - 1);
  const floorsList: number[] = [];
  for (let f = topFloor; f >= 1; f--) {
    floorsList.push(f);
  }
  const artFloor = Math.min(topFloor, Math.max(1, highestFloor || 1));

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, []);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const maxScroll = Math.max(1, el.scrollHeight - el.clientHeight);
    setNearBottom(el.scrollTop / maxScroll > 0.58);
  };

  const scrollToEdge = () => {
    const el = scrollRef.current;
    if (!el) return;
    audioEngine.playSfx('tap');
    if (nearBottom) {
      el.scrollTo({top: 0, behavior: 'smooth'});
    } else {
      el.scrollTo({top: el.scrollHeight, behavior: 'smooth'});
    }
  };

  const topPalette = getFloorPalette(topFloor);

  const content = (
    <div
      data-testid="wt-full-tower-modal"
      role="dialog"
      aria-modal="true"
      aria-label="Вся башня слов"
      className="fixed inset-0 z-[80] flex h-[100dvh] flex-col overflow-hidden bg-[#0c281b]"
    >
      {/* Top sticky glass bar */}
      <div className="pt-safe sticky top-0 z-30 flex items-center justify-between gap-2 border-b border-white/15 bg-[#120b2e]/85 px-3 py-2.5 backdrop-blur-md">
        <div className="min-w-0">
          <h2 className="font-display text-base font-black text-amber-100 leading-tight">
            Вся Башня Слов
          </h2>
          <p className="text-[11px] font-bold text-violet-200/85 tabular-nums">
            {highestFloor > 0
              ? `Построено этажей: ${highestFloor} · Тапни на любой этаж`
              : 'Этаж 1 ждёт первых кирпичиков!'}
          </p>
        </div>

        <button
          type="button"
          data-testid="wt-full-tower-close-btn"
          onClick={() => {
            audioEngine.playSfx('tap');
            onClose();
          }}
          aria-label="Закрыть просмотр башни"
          className="game-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/20 bg-white/10 text-white hover:bg-white/20"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Continuous vertical full-height scroll viewport */}
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        data-testid="wt-full-tower-scroll"
        className="relative flex-1 overflow-y-auto no-scrollbar bg-[#0c281b]"
      >
        <div
          className="relative flex min-h-full w-full flex-col items-center justify-end pt-8 pb-0"
          style={{
            background:
              'linear-gradient(180deg, #050516 0%, #101442 18%, #2b1d5e 40%, #6b346c 64%, #c06b6a 82%, #1d4a36 93%, #0c281b 100%)',
          }}
        >
          {/* Top-to-bottom sky stars & polar aurora */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-[420px] overflow-hidden" aria-hidden="true">
            <div
              className="animate-wt-aurora-wave absolute -left-10 top-10 h-40 w-[120%] rounded-full opacity-55 blur-2xl"
              style={{
                background:
                  'linear-gradient(90deg, rgba(52,211,153,0) 0%, rgba(52,211,153,0.45) 35%, rgba(167,139,250,0.45) 68%, rgba(56,189,248,0) 100%)',
              }}
            />
            {[
              {l: '12%', t: '24px', s: 4},
              {l: '26%', t: '68px', s: 3},
              {l: '78%', t: '38px', s: 4},
              {l: '86%', t: '92px', s: 3},
              {l: '18%', t: '140px', s: 3},
              {l: '74%', t: '170px', s: 4},
              {l: '34%', t: '220px', s: 2.5},
              {l: '64%', t: '260px', s: 3},
            ].map((st, idx) => (
              <span
                key={idx}
                style={{left: st.l, top: st.t, width: st.s, height: st.s}}
                className="animate-twinkle absolute rounded-full bg-amber-100 shadow-[0_0_8px_#fef3c7]"
              />
            ))}
          </div>

          {/* Tower vertical column */}
          <div className="relative z-10 flex w-full max-w-xs flex-col items-center px-4">
            {/* Roof with Wise Owl */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('owlHoot');
                setSelectedFloor({
                  floor: topFloor + 1,
                  title: 'Крыша Мудрой Совы',
                  description:
                    'Отсюда Мудрая Сова наблюдает за звёздами, облаками и успехами Арины!',
                });
              }}
              className="game-btn relative z-20 flex flex-col items-center -mb-1 focus:outline-none"
            >
              <div className="flex flex-col items-center -mb-1">
                <span className="text-base leading-none drop-shadow-[0_0_10px_rgba(253,224,71,0.95)]" aria-hidden="true">
                  {showMoonVane ? '🌙' : '⭐'}
                </span>
                <div className="h-3 w-0.5 bg-amber-300" />
              </div>

              <svg viewBox="0 0 180 62" className="w-[186px] h-[64px] drop-shadow-2xl" aria-hidden="true">
                <polygon
                  points="90,3 8,58 172,58"
                  fill={topPalette.roofMain}
                  stroke="#2a0a4a"
                  strokeWidth="3"
                  strokeLinejoin="round"
                />
                <polygon points="90,7 28,56 90,56" fill="#ffffff" opacity="0.14" />
                <path
                  d="M54 30 Q90 23 126 30 M32 44 Q90 36 148 44 M16 55 Q90 48 164 55"
                  fill="none"
                  stroke="#fde68a"
                  strokeWidth="1.6"
                  opacity="0.55"
                />
                <circle cx="90" cy="39" r="16" fill="#fef3c7" stroke="#78350f" strokeWidth="2.5" />
              </svg>

              <div className="pointer-events-none absolute top-[35px] left-1/2 -translate-x-1/2">
                <WiseOwlSvg mood="cheer" className="w-7 h-7" />
              </div>
            </button>

            {/* All built floors from topFloor down to Floor 1 */}
            {floorsList.map((fNum) => {
              const pal = getFloorPalette(fNum);
              const scenes = getFloorWindowScenes(fNum, {
                hasFramedArt: Boolean(framedPage),
                framedArtTitle: framedPage?.title,
                artFloor,
              });
              const isSelected = selectedFloor?.floor === fNum;
              // Slight warm taper from base (Floor 1 wider) to upper floors
              const widthPx = Math.min(242, Math.max(176, 178 + Math.max(0, 12 - fNum) * 3));
              const isBuilt = fNum <= highestFloor;

              return (
                <button
                  key={`full-floor-${fNum}`}
                  type="button"
                  data-testid={`wt-full-floor-${fNum}`}
                  onClick={() => {
                    audioEngine.playSfx('tap');
                    setSelectedFloor({
                      floor: fNum,
                      title: `Этаж ${fNum}${isBuilt ? '' : ' (в процессе)'}`,
                      description: scenes.summaryText,
                    });
                  }}
                  className={`game-btn relative -mt-[2px] border-x-2 border-b-2 px-2.5 py-2.5 shadow-md transition ${
                    isSelected ? 'ring-2 ring-amber-300 z-10' : ''
                  }`}
                  style={{
                    width: `${widthPx}px`,
                    background: `linear-gradient(180deg, ${pal.wallTop} 0%, ${pal.wallBottom} 100%)`,
                    borderColor: pal.stroke,
                  }}
                >
                  {/* Masonry texture lines */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-1 right-1 opacity-20"
                    style={{
                      backgroundImage: `repeating-linear-gradient(90deg, ${pal.brickAlt} 0px, ${pal.brickAlt} 16px, transparent 16px, transparent 18px)`,
                    }}
                  />
                  {/* Cornice trim */}
                  <div
                    className="absolute -top-[2px] -left-[3px] -right-[3px] h-[4px] rounded-xs"
                    style={{backgroundColor: pal.trim}}
                  />

                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <div className="h-11 w-12 overflow-hidden rounded-t-full border-[1.5px] border-amber-900/80 bg-amber-100 shadow-inner">
                      {renderRoomDecorSvg(scenes.left)}
                    </div>

                    <div className="flex flex-col items-center gap-1">
                      {scenes.hasArtFrame && framedPage ? (
                        <div className="h-11 w-9 overflow-hidden rounded-t-full border-2 border-amber-300 bg-[#fffdf7] p-0.5 shadow-[0_0_10px_rgba(251,191,36,0.65)]">
                          <ColoringCanvasSvg
                            page={framedPage}
                            artwork={framedArtwork}
                            gradPrefix={`wt-full-art-${fNum}`}
                            className="h-full w-full block object-cover rounded-t-full"
                          />
                        </div>
                      ) : (
                        <span
                          className="rounded-lg bg-black/30 px-2 py-0.5 font-mono-nums text-[10px] font-black text-amber-50 tabular-nums"
                          style={{textShadow: '0 1px 2px rgba(0,0,0,0.65)'}}
                        >
                          Эт. {fNum}
                        </span>
                      )}
                      {scenes.hasArtFrame && (
                        <span className="rounded bg-black/30 px-1.5 text-[8.5px] font-black text-amber-100 tabular-nums">
                          Эт. {fNum}
                        </span>
                      )}
                    </div>

                    <div className="h-11 w-12 overflow-hidden rounded-t-full border-[1.5px] border-amber-900/80 bg-amber-100 shadow-inner">
                      {renderRoomDecorSvg(scenes.right)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Unified Grounding Block: Protruding Stone Plinth, Steps, Multi-Layer Meadow, Shadow, Bushes & Spruce Trees */}
          {(() => {
            const floor1Width = Math.min(242, Math.max(176, 178 + Math.max(0, 12 - 1) * 3));
            const plinthWidth = floor1Width + 30; // +15px overhang on each side (12-16px spec)
            return (
              <div className="relative -mt-[2px] flex w-full flex-col items-center overflow-hidden">
                {/* Back hill & distant spruce silhouettes (behind plinth & steps) */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[190px]" aria-hidden="true">
                  <svg
                    viewBox="0 0 400 190"
                    preserveAspectRatio="xMidYMax slice"
                    className="block h-full w-full"
                  >
                    {/* Distant misty pines */}
                    <polygon points="10,122 24,68 38,122" fill="#123a2c" />
                    <polygon points="34,124 52,58 70,124" fill="#0f3426" />
                    <polygon points="330,124 348,56 366,124" fill="#0f3426" />
                    <polygon points="362,122 378,70 394,122" fill="#123a2c" />
                    {/* Far rolling meadow hill rising smoothly behind plinth base */}
                    <path
                      d="M0,118 Q95,92 200,104 T400,112 L400,190 L0,190 Z"
                      fill="#164b30"
                    />
                    {/* Subtle sunlit crest on back hill */}
                    <path
                      d="M0,118 Q95,92 200,104 T400,112"
                      fill="none"
                      stroke="#2d7a4d"
                      strokeWidth="2.5"
                      opacity="0.45"
                    />
                    {/* Mid meadow layer right at the ground line under the steps */}
                    <path
                      d="M0,132 Q110,118 200,126 T400,124 L400,190 L0,190 Z"
                      fill="#1c613b"
                    />
                  </svg>
                </div>

                {/* Protruding Stone Foundation, Carved Oak Door & Stone Steps (flush under Floor 1) */}
                <div
                  data-testid="wt-full-tower-door"
                  style={{width: `${plinthWidth}px`}}
                  className="relative z-10 flex flex-col items-center rounded-t-[2px] border-x-2 border-t-2 border-[#3c3834] bg-gradient-to-b from-[#b5aea8] via-[#7c7570] to-[#4b4642] pt-2 shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
                >
                  {/* Stone plinth top cap overhang */}
                  <div className="pointer-events-none absolute -top-[2px] -left-[4px] -right-[4px] h-[6px] rounded-xs border border-[#3a3632] bg-gradient-to-b from-[#d6d3d1] to-[#a8a29e]" />

                  {/* Cut-stone masonry texture lines */}
                  <div
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{
                      backgroundImage:
                        'repeating-linear-gradient(0deg, transparent 0px, transparent 15px, #292524 15px, #292524 17px), repeating-linear-gradient(90deg, transparent 0px, transparent 28px, #292524 28px, #292524 30px)',
                    }}
                  />

                  <div className="relative z-10 flex w-full items-end justify-center gap-3.5 px-3 pt-1">
                    {/* Left stone lantern & bush */}
                    <div className="flex flex-col items-center">
                      <span
                        className="text-sm leading-none drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]"
                        aria-hidden="true"
                      >
                        🏮
                      </span>
                      <div className="mt-1 h-4 w-8 rounded-t-full border border-emerald-950 bg-gradient-to-b from-emerald-500 to-emerald-800" />
                    </div>

                    {/* Carved Arched Wooden Door flush onto top step */}
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('tap');
                        setSelectedFloor({
                          floor: 0,
                          title: 'Вход в Башню Слов',
                          description:
                            'Резная дубовая дверь ведёт в уютный зал, откуда начинается подъём на самый верх!',
                        });
                      }}
                      className="game-btn relative flex h-16 w-12 flex-col items-center justify-end rounded-t-full border-x-2 border-t-2 border-[#fde68a] bg-gradient-to-b from-[#92400e] to-[#5c2506] shadow-inner"
                      aria-label="Резная дверь Башни Слов"
                    >
                      <div className="mb-1 h-10 w-[1.5px] bg-[#451a03]/60" />
                      <span className="absolute right-2 top-1/2 h-2 w-2 rounded-full bg-amber-300 shadow-[0_0_6px_#fde047]" />
                    </button>

                    {/* Right flower & bush */}
                    <div className="flex flex-col items-center">
                      <span
                        className="text-sm leading-none drop-shadow-[0_0_8px_rgba(253,224,71,0.9)]"
                        aria-hidden="true"
                      >
                        🌸
                      </span>
                      <div className="mt-1 h-4 w-8 rounded-t-full border border-emerald-950 bg-gradient-to-b from-emerald-400 to-emerald-700" />
                    </div>
                  </div>

                  {/* Stone threshold & 2 descending steps sitting straight into the ground */}
                  <div className="relative z-10 w-full">
                    {/* Thick stone base footing band under bushes & door */}
                    <div className="flex h-[10px] w-full items-stretch justify-center border-t border-[#3a3632] bg-gradient-to-b from-[#6c6560] to-[#44403c]">
                      <div className="h-full w-[92px] border-x border-[#44403c] bg-gradient-to-b from-[#e7e5e4] to-[#c7c2be]" />
                    </div>
                    {/* Lower wide protruding step */}
                    <div className="flex justify-center">
                      <div className="h-[11px] w-[124px] rounded-b-[2px] border-x border-b border-[#3a3632] bg-gradient-to-b from-[#b8b2ac] to-[#78716c] shadow-sm" />
                    </div>
                  </div>
                </div>

                {/* Foreground planting layer (z-20): overlaps lower plinth corners by ~8-10px */}
                <div
                  className="pointer-events-none relative z-20 -mt-[22px] w-full"
                  aria-hidden="true"
                >
                  <svg
                    viewBox="0 0 400 108"
                    preserveAspectRatio="xMidYMin slice"
                    className="block h-[108px] w-full overflow-visible"
                  >
                    {/* Soft ambient occlusion shadow right at the foundation/steps seam */}
                    <ellipse cx="200" cy="24" rx="146" ry="11" fill="#04130c" opacity="0.58" />
                    <ellipse cx="200" cy="26" rx="116" ry="7" fill="#030d08" opacity="0.52" />

                    {/* Foreground lush meadow slope wrapping slightly over plinth bottom edges */}
                    <path
                      d="M0,16 Q70,6 135,20 Q200,30 265,20 Q330,6 400,18 L400,108 L0,108 Z"
                      fill="#165132"
                    />
                    <path
                      d="M0,26 Q110,16 200,28 T400,24 L400,108 L0,108 Z"
                      fill="#0f3e26"
                    />
                    <path
                      d="M0,48 Q120,38 240,48 T400,46 L400,108 L0,108 Z"
                      fill="#0c281b"
                    />

                    {/* Subtle cobblestone path leading away from bottom step */}
                    <ellipse cx="200" cy="34" rx="22" ry="5" fill="#9a938c" opacity="0.5" />
                    <ellipse cx="192" cy="46" rx="15" ry="4" fill="#8b847d" opacity="0.4" />
                    <ellipse cx="212" cy="54" rx="13" ry="3.5" fill="#8b847d" opacity="0.35" />

                    {/* Left layered spruce anchored on the exact ground line */}
                    <g transform="translate(26, 28)">
                      <ellipse cx="18" cy="2" rx="20" ry="5" fill="#04130c" opacity="0.45" />
                      <rect x="14" y="-8" width="8" height="10" rx="2" fill="#451a03" />
                      <polygon points="18,-36 -4,-4 40,-4" fill="#0a4a33" />
                      <polygon points="18,-54 0,-20 36,-20" fill="#0e6042" />
                      <polygon points="18,-68 5,-36 31,-36" fill="#157a54" />
                    </g>
                    {/* Right layered spruce anchored on the exact ground line */}
                    <g transform="translate(338, 28)">
                      <ellipse cx="18" cy="2" rx="20" ry="5" fill="#04130c" opacity="0.45" />
                      <rect x="14" y="-8" width="8" height="10" rx="2" fill="#451a03" />
                      <polygon points="18,-34 -4,-4 40,-4" fill="#0a4a33" />
                      <polygon points="18,-52 0,-20 36,-20" fill="#0e6042" />
                      <polygon points="18,-66 5,-36 31,-36" fill="#157a54" />
                    </g>

                    {/* Overlapping mossy bushes flanking the lower left & right plinth corners */}
                    <g>
                      <circle cx="80" cy="22" r="14" fill="#0e5233" />
                      <circle cx="96" cy="24" r="11" fill="#167047" />
                      <circle cx="68" cy="26" r="10" fill="#11603c" />
                      <circle cx="320" cy="22" r="14" fill="#0e5233" />
                      <circle cx="304" cy="24" r="11" fill="#167047" />
                      <circle cx="332" cy="26" r="10" fill="#11603c" />
                    </g>

                    {/* Crisp grass tufts across the stone/earth seam */}
                    <g stroke="#2fa867" strokeWidth="2.4" strokeLinecap="round" fill="none">
                      <path d="M110,24 Q106,12 103,14 M110,24 Q112,10 116,12" />
                      <path d="M132,26 Q128,15 124,18 M132,26 Q135,14 139,17" />
                      <path d="M268,26 Q264,15 260,18 M268,26 Q271,14 275,17" />
                      <path d="M290,24 Q287,12 283,14 M290,24 Q292,10 296,12" />
                      <path d="M156,30 Q154,22 150,23 M156,30 Q159,21 162,24" />
                      <path d="M244,30 Q241,22 238,23 M244,30 Q247,21 250,24" />
                    </g>

                    {/* Small wildflowers on the meadow */}
                    <circle cx="88" cy="18" r="2.2" fill="#fde68a" />
                    <circle cx="122" cy="24" r="2" fill="#f9a8d4" />
                    <circle cx="278" cy="23" r="2.1" fill="#fde68a" />
                    <circle cx="312" cy="17" r="2.2" fill="#c4b5fd" />
                  </svg>

                  {/* Continuous deep earth extending down into safe-area-inset-bottom */}
                  <div
                    className="w-full bg-[#0c281b]"
                    style={{height: 'env(safe-area-inset-bottom, 0px)'}}
                  />
                </div>
              </div>
            );
          })()}
        </div>
      </div>

      {/* Selected floor floating description card + quick jump button (overlaid strictly over scene) */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 flex flex-col items-center gap-2 px-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))]">
        {selectedFloor && (
          <div
            data-testid="wt-full-floor-info"
            className="pointer-events-auto flex w-full max-w-sm items-start justify-between gap-2.5 rounded-2xl border border-amber-300/60 bg-[#231342]/95 px-3.5 py-2.5 text-left shadow-2xl backdrop-blur-md"
          >
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 text-xs font-black text-amber-300">
                <Sparkles className="h-3.5 w-3.5 shrink-0" />
                <span>{selectedFloor.title}</span>
              </div>
              <p className="mt-0.5 text-xs font-bold text-white/95 leading-snug">
                {selectedFloor.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSelectedFloor(null)}
              aria-label="Скрыть карточку этажа"
              className="game-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-white/10 text-violet-200 hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        )}

        <button
          type="button"
          data-testid="wt-full-tower-jump-btn"
          onClick={scrollToEdge}
          className="game-btn pointer-events-auto inline-flex min-h-[44px] items-center gap-2 rounded-full border-2 border-amber-300/80 bg-[#2b174a]/95 px-4 py-2 text-xs font-black text-amber-100 shadow-2xl backdrop-blur-md hover:bg-[#3a2064]"
        >
          {nearBottom ? (
            <>
              <ArrowUp className="h-4 w-4 text-amber-300" />
              <span>⬆️ К крыше</span>
            </>
          ) : (
            <>
              <ArrowDown className="h-4 w-4 text-amber-300" />
              <span>⬇️ К двери (Эт. 1)</span>
            </>
          )}
        </button>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content;
};
