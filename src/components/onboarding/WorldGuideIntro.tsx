import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  ArrowDown,
  Check,
  ChevronRight,
  Flame,
  Gem,
  Pause,
  Play,
  Sparkles,
} from 'lucide-react';
import {BG_HUB} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import type {AvatarConfig} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../avatar/ArinaAvatar';
import {HeroOathPickerModal} from './HeroOathPickerModal';
import {
  INTRO_2_ACTS,
  INTRO_2_DURATION_MS,
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  getActAtTime,
  getDressUpLookIndex,
  sampleQuadBezier,
} from './introTimeline';
import {
  FEATURED_OATH_IDS,
  HERO_OATHS,
  formatHeroOathValue,
} from './prologueData';

interface WorldGuideIntroProps {
  avatar: AvatarConfig;
  initialOath?: string;
  isReplay: boolean;
  canClaimGift: boolean;
  onComplete: (claimGift: boolean, heroOath?: string) => void;
  onSkip: () => void;
}

interface BurstDot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
}

const STYLE_SHOWCASE_LOOKS = [
  {
    outfit: 'outfit_star_dress',
    backItem: 'back_fairy_wings',
    headAccessory: 'head_star_tiara',
    pet: 'pet_unicorn',
    label: 'Звёздная принцесса',
    tint: '#c084fc',
  },
  {
    outfit: 'outfit_fairy_gown',
    backItem: 'back_butterfly',
    headAccessory: 'head_crystal_crown',
    pet: 'pet_fire_fox',
    label: 'Лесная фея',
    tint: '#34d399',
  },
  {
    outfit: 'outfit_unicorn',
    backItem: 'back_rainbow_ribbon',
    headAccessory: 'head_unicorn_horn',
    pet: 'pet_star_cat',
    label: 'Пижама-единорог',
    tint: '#f472b6',
  },
] as const;

function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  w: number,
  h: number
) {
  const iw = img.naturalWidth || 1;
  const ih = img.naturalHeight || 1;
  const scale = Math.max(w / iw, h / ih);
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

function drawCuteSlime(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  squash: number,
  alpha: number
) {
  if (alpha <= 0.02 || scale <= 0.02) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale * (1 + squash * 0.25), scale * (1 - squash * 0.22));
  ctx.globalAlpha = alpha;

  // Glow
  ctx.shadowColor = '#34d399';
  ctx.shadowBlur = 18;
  ctx.fillStyle = '#10b981';
  ctx.strokeStyle = '#a7f3d0';
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.moveTo(-34, 18);
  ctx.bezierCurveTo(-38, -22, -14, -34, 0, -34);
  ctx.bezierCurveTo(14, -34, 38, -22, 34, 18);
  ctx.quadraticCurveTo(0, 26, -34, 18);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Gloss highlight
  ctx.shadowBlur = 0;
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.beginPath();
  ctx.ellipse(-12, -16, 8, 5, -0.5, 0, Math.PI * 2);
  ctx.fill();

  // Cute eyes & smile
  ctx.fillStyle = '#064e3b';
  ctx.beginPath();
  ctx.arc(-11, -2, 4.2, 0, Math.PI * 2);
  ctx.arc(11, -2, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ecfdf5';
  ctx.beginPath();
  ctx.arc(-12.2, -3.4, 1.5, 0, Math.PI * 2);
  ctx.arc(9.8, -3.4, 1.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = '#064e3b';
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(0, 4, 6.5, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();

  ctx.restore();
}

function drawCampfireLarge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  power: number,
  timeSec: number
) {
  const glowR = 52 + power * 150;
  const g = ctx.createRadialGradient(cx, cy - 10, 8, cx, cy - 10, glowR);
  g.addColorStop(0, `rgba(253, 224, 71, ${0.46 * power})`);
  g.addColorStop(0.5, `rgba(249, 115, 22, ${0.24 * power})`);
  g.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 8, glowR, glowR * 0.45, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.save();
  ctx.translate(cx, cy + 6);
  for (const ang of [-0.2, 0.2]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-32, -6, 64, 12, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  const flicker = 1 + Math.sin(timeSec * 15) * 0.08;
  const sway = Math.sin(timeSec * 8) * 5;
  const fh = (26 + 58 * power) * flicker;
  const fw = 15 + 22 * power;

  ctx.save();
  ctx.translate(cx, cy + 2);
  ctx.shadowColor = '#f97316';
  ctx.shadowBlur = 22 * power;

  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(-fw * 1.15, -fh * 0.16, -fw * 0.88, -fh * 0.72, sway, -fh);
  ctx.bezierCurveTo(fw * 0.88, -fh * 0.72, fw * 1.15, -fh * 0.16, 0, 4);
  ctx.fill();

  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.bezierCurveTo(-fw * 0.76, -fh * 0.14, -fw * 0.56, -fh * 0.62, sway * 0.55, -fh * 0.76);
  ctx.bezierCurveTo(fw * 0.56, -fh * 0.62, fw * 0.76, -fh * 0.14, 0, 2);
  ctx.fill();

  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-fw * 0.42, -fh * 0.12, -fw * 0.34, -fh * 0.45, sway * 0.3, -fh * 0.52);
  ctx.bezierCurveTo(fw * 0.34, -fh * 0.45, fw * 0.42, -fh * 0.12, 0, 0);
  ctx.fill();

  ctx.restore();
}

export const WorldGuideIntro: React.FC<WorldGuideIntroProps> = ({
  avatar,
  initialOath,
  isReplay,
  canClaimGift,
  onComplete,
  onSkip,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const elapsedRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const lastActRef = useRef<number>(-1);
  const sfxFlagsRef = useRef({slimePop: false, woodFlare: false, look1: false, look2: false, mineBell: false});
  const burstRef = useRef<BurstDot[]>([]);

  const [paused, setPaused] = useState(false);
  const [actIndex, setActIndex] = useState(0);
  const [localT, setLocalT] = useState(0);
  const [progress, setProgress] = useState(0);
  const [selectedOath, setSelectedOath] = useState<string>(
    initialOath || formatHeroOathValue(HERO_OATHS[0])
  );
  const [oathPickerOpen, setOathPickerOpen] = useState(false);

  pausedRef.current = paused || oathPickerOpen;

  const featuredOaths = useMemo(
    () =>
      FEATURED_OATH_IDS.map((id) => HERO_OATHS.find((o) => o.id === id)).filter(
        (o): o is (typeof HERO_OATHS)[number] => Boolean(o)
      ),
    []
  );

  useEffect(() => {
    if (!BG_HUB) return;
    const img = new Image();
    img.src = BG_HUB;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const spawnBurst = (bx: number, by: number, count: number, palette: readonly string[]) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.3;
        const speed = 45 + Math.random() * 115;
        burstRef.current.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 20,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          size: 2.5 + Math.random() * 3,
          color: palette[i % palette.length],
        });
      }
    };

    let rafId = 0;
    let prevTs = performance.now();
    let lastUiSync = 0;

    const tick = (ts: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
      prevTs = ts;

      if (!pausedRef.current) {
        elapsedRef.current = Math.min(INTRO_2_DURATION_MS, elapsedRef.current + rawDt * 1000);
      }

      const elapsed = elapsedRef.current;
      const timeSec = ts / 1000;
      const {act, localT: lt} = getActAtTime(INTRO_2_ACTS, elapsed);

      if (act.index !== lastActRef.current) {
        lastActRef.current = act.index;
        setActIndex(act.index);
        if (act.index === 0) {
          audioEngine.playSfx('pageFlip');
        } else if (act.index === 2) {
          audioEngine.playSfx('diamond', 2);
        } else if (act.index === 3) {
          audioEngine.playSfx('portal');
        }
      }

      if (ts - lastUiSync > 50) {
        lastUiSync = ts;
        setLocalT(lt);
        setProgress(elapsed / INTRO_2_DURATION_MS);
      }

      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // Soft night-cozy forest backdrop
      if (bgImgRef.current) {
        ctx.save();
        ctx.globalAlpha = 0.68;
        drawCoverImage(ctx, bgImgRef.current, w, h);
        ctx.restore();
      } else {
        const bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, '#130e36');
        bg.addColorStop(1, '#0b2229');
        ctx.fillStyle = bg;
        ctx.fillRect(0, 0, w, h);
      }

      const veil = ctx.createLinearGradient(0, 0, 0, h);
      veil.addColorStop(0, 'rgba(13, 10, 38, 0.72)');
      veil.addColorStop(0.55, 'rgba(20, 16, 56, 0.56)');
      veil.addColorStop(1, 'rgba(7, 6, 28, 0.84)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, w, h);

      // === SCENE 1: 2 + 3 = 5 -> Beam -> Slime pops into diamonds & wood! ===
      if (act.index === 0) {
        const beamProgress = clamp01((lt - 0.36) / 0.22);
        const popProgress = clamp01((lt - 0.56) / 0.44);

        const slimeX = w * 0.69;
        const slimeY = h * 0.47;
        const cardCenterX = w * 0.31;
        const cardCenterY = h * 0.47;

        // Beam flying from "5" to Slime
        if (lt >= 0.36 && lt < 0.66) {
          const tip = sampleQuadBezier(
            {x: cardCenterX + 20, y: cardCenterY},
            {x: w * 0.5, y: h * 0.34},
            {x: slimeX, y: slimeY},
            easeOutCubic(beamProgress)
          );
          ctx.save();
          ctx.strokeStyle = '#fef08a';
          ctx.lineWidth = 6;
          ctx.lineCap = 'round';
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 22;
          ctx.beginPath();
          ctx.moveTo(cardCenterX + 20, cardCenterY);
          ctx.quadraticCurveTo(w * 0.5, h * 0.34, tip.x, tip.y);
          ctx.stroke();
          ctx.restore();
        }

        // Slime bounces & pops at 0.56
        if (popProgress <= 0.01) {
          const idleSquash = Math.sin(timeSec * 5.2) * 0.22;
          drawCuteSlime(ctx, slimeX, slimeY, Math.min(1.05, w / 360), idleSquash, 1);
        } else {
          if (!sfxFlagsRef.current.slimePop) {
            sfxFlagsRef.current.slimePop = true;
            audioEngine.playSfx('slimePop');
            spawnBurst(slimeX, slimeY, 22, ['#34d399', '#fde047', '#38bdf8', '#a7f3d0']);
          }
          if (popProgress < 0.16) {
            drawCuteSlime(ctx, slimeX, slimeY, 1.25 - popProgress * 4, 0.8, 1 - popProgress / 0.16);
          }

          // Flying loot emojis
          const lootItems = [
            {icon: '💎', dx: -48, dy: -82},
            {icon: '💎', dx: 18, dy: -98},
            {icon: '🪵', dx: -16, dy: -56},
            {icon: '🪵', dx: 52, dy: -66},
          ];
          lootItems.forEach((l, i) => {
            const p = easeOutCubic(clamp01((popProgress - i * 0.05) / 0.82));
            const lx = slimeX + l.dx * p;
            const ly = slimeY + l.dy * p + Math.sin(timeSec * 6 + i) * 4;
            ctx.save();
            ctx.font = `${Math.round(24 + p * 8)}px sans-serif`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.globalAlpha = 1 - Math.max(0, (p - 0.82) / 0.18);
            ctx.fillText(l.icon, lx, ly);
            ctx.restore();
          });
        }
      }

      // === SCENE 2: Wood arcs into Campfire -> Flame flares -> Fawn pops out! ===
      if (act.index === 1) {
        const fireX = w * 0.5;
        const fireY = h * 0.55;
        const woodFlight = clamp01(lt / 0.42);
        const flare = clamp01((lt - 0.36) / 0.64);

        if (lt >= 0.38 && !sfxFlagsRef.current.woodFlare) {
          sfxFlagsRef.current.woodFlare = true;
          audioEngine.playSfx('campfireWood');
          spawnBurst(fireX, fireY - 22, 24, ['#fde047', '#fb923c', '#f59e0b', '#fef9c3']);
        }

        // Expanding warm light ring
        if (flare > 0) {
          const ringR = 45 + easeOutCubic(flare) * Math.min(w, h) * 0.48;
          ctx.save();
          ctx.strokeStyle = `rgba(253, 224, 71, ${(1 - flare) * 0.72})`;
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(fireX, fireY + 8, ringR, ringR * 0.48, 0, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        drawCampfireLarge(ctx, fireX, fireY, 0.32 + easeOutBack(flare) * 0.72, timeSec);

        // Two logs arcing into fire
        if (woodFlight < 1) {
          [0, 1].forEach((i) => {
            const p = easeInOutCubic(clamp01((woodFlight - i * 0.14) / 0.86));
            const pos = sampleQuadBezier(
              {x: w * (i === 0 ? 0.16 : 0.84), y: h * 0.36},
              {x: w * (i === 0 ? 0.28 : 0.72), y: h * 0.22},
              {x: fireX, y: fireY - 8},
              p
            );
            ctx.save();
            ctx.translate(pos.x, pos.y);
            ctx.rotate(p * Math.PI * (i === 0 ? 1.8 : -1.8));
            ctx.font = '32px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('🪵', 0, 0);
            ctx.restore();
          });
        }
      }

      // === SCENE 3: Diamonds fly into Style House -> Swirling dress-up vortex! ===
      if (act.index === 2) {
        const cx = w * 0.5;
        const cy = h * 0.47;
        const lookIdx = getDressUpLookIndex(lt);

        if (lookIdx === 1 && !sfxFlagsRef.current.look1) {
          sfxFlagsRef.current.look1 = true;
          audioEngine.playSfx('equipItem');
          spawnBurst(cx, cy, 18, ['#34d399', '#fde047', '#a7f3d0']);
        }
        if (lookIdx === 2 && !sfxFlagsRef.current.look2) {
          sfxFlagsRef.current.look2 = true;
          audioEngine.playSfx('equipItem');
          spawnBurst(cx, cy, 18, ['#f472b6', '#c084fc', '#fde047']);
        }

        // Flying diamonds into swirl
        if (lt < 0.35) {
          const p = easeInOutCubic(lt / 0.35);
          [0, 1, 2].forEach((i) => {
            const ang = (i * Math.PI * 2) / 3 + p * Math.PI;
            const r = (1 - p) * 140 + 40;
            ctx.save();
            ctx.font = '24px sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.globalAlpha = 1 - p * 0.45;
            ctx.fillText('💎', cx + Math.cos(ang) * r, cy + Math.sin(ang) * r * 0.6);
            ctx.restore();
          });
        }

        // Swirling ribbon rings around Arina
        ctx.save();
        const col = STYLE_SHOWCASE_LOOKS[lookIdx].tint;
        for (let r = 0; r < 2; r++) {
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) {
            const f = i / 40;
            const ang = timeSec * 5.2 + f * Math.PI * 3.1 + r * Math.PI;
            const rx = 68 + Math.sin(f * Math.PI) * 32;
            const px = cx + Math.cos(ang) * rx;
            const py = cy + 68 - f * 150;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.65;
          ctx.lineWidth = r === 0 ? 4 : 2.5;
          ctx.shadowColor = col;
          ctx.shadowBlur = 16;
          ctx.stroke();
        }
        ctx.restore();
      }

      // === SCENE 4: Three Worlds radiant trails + Highlight Crystal Mine ===
      if (act.index === 3) {
        const cx = w * 0.5;
        const cy = h * 0.49;
        const reveal = easeOutCubic(Math.min(1, lt * 1.55));
        const focusMine = clamp01((lt - 0.42) / 0.35);

        if (focusMine > 0.2 && !sfxFlagsRef.current.mineBell) {
          sfxFlagsRef.current.mineBell = true;
          audioEngine.playSfx('ruleBell');
        }

        const trails = [
          {
            tx: w * 0.21,
            ty: h * 0.29,
            ctrlX: w * 0.28,
            ctrlY: h * 0.44,
            color: '#34d399',
            dim: 1, // Mine stays bright!
          },
          {
            tx: w * 0.5,
            ty: h * 0.21,
            ctrlX: w * 0.5,
            ctrlY: h * 0.35,
            color: '#c084fc',
            dim: 1 - focusMine * 0.55,
          },
          {
            tx: w * 0.79,
            ty: h * 0.29,
            ctrlX: w * 0.72,
            ctrlY: h * 0.44,
            color: '#22d3ee',
            dim: 1 - focusMine * 0.55,
          },
        ];

        for (const tr of trails) {
          const endPt = sampleQuadBezier(
            {x: cx, y: cy},
            {x: tr.ctrlX, y: tr.ctrlY},
            {x: tr.tx, y: tr.ty},
            reveal
          );
          ctx.save();
          ctx.strokeStyle = tr.color;
          ctx.globalAlpha = 0.85 * tr.dim;
          ctx.lineWidth = tr === trails[0] ? 5 + focusMine * 2.5 : 4;
          ctx.lineCap = 'round';
          ctx.shadowColor = tr.color;
          ctx.shadowBlur = tr === trails[0] ? 22 : 12;
          ctx.beginPath();
          ctx.moveTo(cx, cy);
          ctx.quadraticCurveTo(tr.ctrlX, tr.ctrlY, endPt.x, endPt.y);
          ctx.stroke();
          ctx.restore();
        }

        drawCampfireLarge(ctx, cx, cy + 8, 0.78, timeSec);
      }

      // Draw & advance burst particles
      const dots = burstRef.current;
      for (let i = dots.length - 1; i >= 0; i--) {
        const p = dots[i];
        if (!pausedRef.current) {
          p.life += rawDt;
          if (p.life >= p.maxLife) {
            dots.splice(i, 1);
            continue;
          }
          p.x += p.vx * rawDt;
          p.y += p.vy * rawDt;
          p.vy += 120 * rawDt;
        }
        ctx.save();
        ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  const currentAct = INTRO_2_ACTS[actIndex] ?? INTRO_2_ACTS[0];
  const isFinalAct = actIndex === 3;
  const lookIdx = getDressUpLookIndex(localT);
  const activeLook = STYLE_SHOWCASE_LOOKS[lookIdx];

  const showcasedAvatar: AvatarConfig = useMemo(
    () => ({
      ...avatar,
      outfit: activeLook.outfit,
      backItem: activeLook.backItem,
      headAccessory: activeLook.headAccessory,
      pet: activeLook.pet,
    }),
    [avatar, activeLook]
  );

  const jumpToAct = (idx: number) => {
    const target = INTRO_2_ACTS[idx];
    if (!target) return;
    elapsedRef.current = target.startMs;
    lastActRef.current = -1;
    sfxFlagsRef.current = {
      slimePop: false,
      woodFlare: false,
      look1: false,
      look2: false,
      mineBell: false,
    };
    setActIndex(idx);
    setLocalT(0);
    setProgress(target.startMs / INTRO_2_DURATION_MS);
  };

  const handleFinish = () => {
    const willGift = !isReplay && canClaimGift;
    if (willGift) audioEngine.playSfx('diamond');
    audioEngine.playSfx('portal');
    onComplete(willGift, selectedOath);
  };

  const pickedAnswer = actIndex === 0 && localT >= 0.34;
  const fawnOut = actIndex === 1 && localT >= 0.48;
  const mineFocused = actIndex === 3 && localT >= 0.42;

  return (
    <div
      data-testid="intro-film-2"
      data-act={actIndex + 1}
      className="fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#0c0926] select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Как устроен твой мир"
    >
      {/* Fullscreen 60fps Canvas 2D */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Scene 1 Overlay: Mini Riddle Card (2 + 3 = ?) */}
      {actIndex === 0 && (
        <div className="pointer-events-none absolute inset-x-0 top-[34%] flex justify-start pl-5 sm:pl-10">
          <div className="w-[172px] rounded-3xl border-2 border-amber-300/60 bg-[#1a1540]/92 p-3 shadow-[0_12px_28px_rgba(0,0,0,0.5)] backdrop-blur-md">
            <div className="text-center font-display text-2xl font-black text-white">
              2 + 3 = <span className={pickedAnswer ? 'text-emerald-300' : 'text-amber-300'}>{pickedAnswer ? '5' : '?'}</span>
            </div>
            <div className="mt-2.5 grid grid-cols-3 gap-1.5">
              {[4, 5, 6].map((num) => {
                const isFive = num === 5;
                const lit = pickedAnswer && isFive;
                return (
                  <div
                    key={num}
                    className={`relative rounded-xl py-1.5 text-center font-display text-sm font-black transition-transform duration-200 ${
                      lit
                        ? 'scale-110 bg-emerald-400 text-slate-950 shadow-[0_0_18px_rgba(52,211,153,0.9)]'
                        : 'bg-indigo-900/90 text-indigo-100 border border-white/10'
                    }`}
                  >
                    {num}
                    {isFive && localT > 0.14 && localT < 0.45 && (
                      <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-amber-300 text-slate-950 shadow-[0_0_14px_#fde047] animate-pulse">
                        <Sparkles className="w-3 h-3" />
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Scene 2 Overlay: Fawn leaps happily out with a glowing heart! */}
      {actIndex === 1 && fawnOut && (
        <div
          className="pointer-events-none absolute left-[64%] top-[43%] -translate-x-1/2 flex flex-col items-center"
          style={{
            transform: `translate(-50%, ${(1 - easeOutBack(clamp01((localT - 0.48) / 0.35))) * 32}px) scale(${easeOutBack(clamp01((localT - 0.48) / 0.3))})`,
          }}
        >
          <div className="mb-1 rounded-full bg-rose-500/95 px-2 py-0.5 text-xs font-black text-white shadow-[0_0_16px_rgba(244,63,94,0.75)] animate-bounce">
            ❤️
          </div>
          <PetSprite petId="pet_fawn" className="w-20 h-20 drop-shadow-[0_8px_18px_rgba(251,191,36,0.4)]" />
          <span className="mt-0.5 rounded-xl bg-black/55 px-2 py-0.5 text-[10px] font-black text-amber-200 whitespace-nowrap">
            Оленёнок Огонёк!
          </span>
        </div>
      )}

      {/* Scene 3 Overlay: Arina changing 3 gorgeous outfits + pet! */}
      {actIndex === 2 && (
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center -translate-y-6">
          <div className="relative">
            <div
              className="absolute -inset-6 rounded-full blur-2xl opacity-55 transition-colors duration-300"
              style={{backgroundColor: activeLook.tint}}
            />
            <ArinaAvatar
              avatar={showcasedAvatar}
              showPet
              animated
              className="relative z-10 w-44 h-48 sm:w-52 sm:h-56 drop-shadow-[0_12px_28px_rgba(0,0,0,0.45)]"
            />
          </div>
          <div className="mt-1 rounded-2xl border border-amber-200/45 bg-[#120e30]/86 px-3.5 py-1 text-xs font-black text-amber-100 backdrop-blur-md">
            ✨ {activeLook.label}
          </div>
        </div>
      )}

      {/* Scene 4 Overlay: Three Worlds nodes + Golden Arrow on Crystal Mine */}
      {actIndex === 3 && (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {/* Crystal Mine (Left, Highlighted!) */}
          <div
            className="absolute left-[21%] top-[27%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform duration-300"
            style={{transform: `translate(-50%, -50%) scale(${mineFocused ? 1.12 : 0.96})`}}
          >
            {mineFocused && (
              <div className="mb-1 text-amber-300 drop-shadow-[0_0_12px_rgba(253,224,71,0.9)] animate-bounce">
                <ArrowDown className="w-6 h-6 stroke-[3]" />
              </div>
            )}
            <div
              className={`flex h-16 w-16 items-center justify-center rounded-3xl border-2 text-3xl backdrop-blur-md ${
                mineFocused
                  ? 'border-emerald-300 bg-emerald-500/35 shadow-[0_0_28px_rgba(52,211,153,0.95)]'
                  : 'border-emerald-300/60 bg-emerald-950/80'
              }`}
            >
              💎
            </div>
            <span className="mt-1 rounded-xl bg-black/70 px-2 py-0.5 text-[10px] font-black text-emerald-200 whitespace-nowrap">
              Шахты
            </span>
          </div>

          {/* Word Tower (Top Center) */}
          <div
            className="absolute left-[50%] top-[19%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-opacity duration-300"
            style={{opacity: mineFocused ? 0.58 : 1}}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl border-2 border-violet-300/70 bg-violet-950/80 text-2xl backdrop-blur-md">
              🏰
            </div>
            <span className="mt-1 rounded-xl bg-black/70 px-2 py-0.5 text-[10px] font-black text-violet-200 whitespace-nowrap">
              Башня Слов
            </span>
          </div>

          {/* Adventure Park (Right) */}
          <div
            className="absolute left-[79%] top-[27%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-opacity duration-300"
            style={{opacity: mineFocused ? 0.58 : 1}}
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-3xl border-2 border-cyan-300/70 bg-cyan-950/80 text-2xl backdrop-blur-md">
              🎢
            </div>
            <span className="mt-1 rounded-xl bg-black/70 px-2 py-0.5 text-[10px] font-black text-cyan-200 whitespace-nowrap">
              Парк
            </span>
          </div>
        </div>
      )}

      {/* Top Controls */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-safe mt-2">
        <div className="flex items-center gap-1.5">
          {INTRO_2_ACTS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-label={`Сцена ${a.index + 1}`}
              onClick={() => jumpToAct(a.index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                a.index === actIndex
                  ? 'w-7 bg-emerald-300 shadow-[0_0_8px_rgba(52,211,153,0.85)]'
                  : a.index < actIndex
                  ? 'w-2.5 bg-emerald-400/75'
                  : 'w-2.5 bg-white/30'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="intro-pause-btn"
            aria-label={paused ? 'Продолжить' : 'Пауза'}
            onClick={() => {
              audioEngine.playSfx('tap');
              setPaused((p) => !p);
            }}
            className="game-btn flex h-9 w-9 items-center justify-center rounded-xl border border-white/20 bg-black/45 text-amber-100 backdrop-blur-md hover:bg-black/65"
          >
            {paused ? <Play className="w-4 h-4 fill-current" /> : <Pause className="w-4 h-4" />}
          </button>

          <button
            type="button"
            data-testid="intro-skip-btn"
            onClick={() => {
              audioEngine.playSfx('tap');
              onSkip();
            }}
            className="game-btn inline-flex h-9 items-center gap-1 rounded-xl border border-white/20 bg-black/45 px-3 text-xs font-extrabold text-amber-50 backdrop-blur-md hover:bg-black/65"
          >
            <span>Пропустить</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Bottom Area: Final Compact Oath Card + Welcome Gift + CTA + 1-line Subtitle + Progress */}
      <div className="relative z-20 mx-auto w-full max-w-md px-4 pb-nav-safe mb-2 space-y-2">
        {isFinalAct && (
          <div className="space-y-2">
            {!isReplay && (
              <div className="rounded-2xl border border-amber-300/35 bg-[#120e30]/88 p-2.5 backdrop-blur-md space-y-1.5 shadow-lg">
                <div className="flex items-center justify-between gap-2 px-0.5">
                  <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">
                    Выбери девиз
                  </span>
                  <button
                    type="button"
                    data-testid="intro-all-oaths-btn"
                    onClick={() => {
                      audioEngine.playSfx('tap');
                      setOathPickerOpen(true);
                    }}
                    className="text-[10px] font-extrabold text-indigo-200 hover:text-amber-200 underline underline-offset-2"
                  >
                    Все 15 →
                  </button>
                </div>
                <div className="grid grid-cols-1 gap-1" role="radiogroup" aria-label="Стартовый девиз">
                  {featuredOaths.map((oath) => {
                    const formatted = formatHeroOathValue(oath);
                    const selected = selectedOath === formatted;
                    return (
                      <button
                        key={oath.id}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        data-testid={`intro-oath-${oath.id}`}
                        onClick={() => {
                          audioEngine.playSfx('diamond', 2);
                          setSelectedOath(formatted);
                        }}
                        className={`game-btn flex items-center justify-between gap-2 rounded-xl border px-2.5 py-1.5 text-left transition ${
                          selected
                            ? `${oath.accent} shadow`
                            : 'border-white/10 bg-indigo-950/80 text-indigo-100'
                        }`}
                      >
                        <span className="text-[11px] font-extrabold text-white leading-tight truncate">
                          {oath.emoji} «{oath.text}»
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0 text-amber-300 stroke-[3]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {!isReplay && canClaimGift && (
              <div className="flex justify-center">
                <div className="inline-flex items-center gap-2.5 rounded-xl border border-amber-300/45 bg-amber-400/18 px-3 py-1 text-[11px] font-black text-amber-200 backdrop-blur-sm">
                  <span className="inline-flex items-center gap-1">
                    <Gem className="w-3.5 h-3.5 text-amber-300" /> +30 💎
                  </span>
                  <span className="opacity-50">·</span>
                  <span className="inline-flex items-center gap-1 text-orange-200">
                    <Flame className="w-3.5 h-3.5 text-orange-300" /> +1 🪵
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              data-testid="intro-film2-finish-btn"
              onClick={handleFinish}
              className="game-btn flex w-full items-center justify-center gap-2 rounded-3xl border-b-4 border-emerald-600 bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-400 py-3.5 px-6 font-display text-lg font-black text-slate-950 shadow-[0_12px_30px_rgba(52,211,153,0.45)] hover:brightness-105 active:translate-y-0.5 transition"
            >
              <span>{isReplay ? 'Вернуться в Лагерь!' : 'В первый поход!'}</span>
              <ChevronRight className="w-5 h-5 stroke-[3]" />
            </button>
          </div>
        )}

        <div className="rounded-2xl border border-amber-200/25 bg-[#0c0a24]/80 px-3 py-2 text-center backdrop-blur-md shadow-lg">
          <p
            data-testid="intro-subtitle"
            className="text-[12px] sm:text-[13px] font-bold text-amber-50 leading-snug"
          >
            {currentAct.subtitle}
          </p>
        </div>

        <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-emerald-300 via-teal-200 to-amber-300 transition-[width] duration-75 linear"
            style={{width: `${Math.round(progress * 1000) / 10}%`}}
          />
        </div>
      </div>

      {oathPickerOpen && (
        <HeroOathPickerModal
          currentOath={selectedOath}
          onSelect={(val) => setSelectedOath(val)}
          onClose={() => setOathPickerOpen(false)}
        />
      )}
    </div>
  );
};
