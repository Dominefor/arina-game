import React, {useEffect, useRef, useState} from 'react';
import {ChevronRight, Pause, Play, Sparkles} from 'lucide-react';
import {BG_HUB} from '../../assets/backgrounds';
import {audioEngine} from '../../audio/AudioEngine';
import type {ActiveSeasonalTheme} from '../../theme/seasons';
import type {AvatarConfig} from '../../types/game';
import {ArinaAvatar, PetSprite} from '../avatar/ArinaAvatar';
import {
  INTRO_1_ACTS,
  INTRO_1_DURATION_MS,
  clamp01,
  easeInOutCubic,
  easeOutBack,
  easeOutCubic,
  getActAtTime,
  sampleSparkFlightPath,
} from './introTimeline';

interface AwakeningSparkIntroProps {
  avatar: AvatarConfig;
  seasonalTheme?: ActiveSeasonalTheme;
  onNext: () => void;
  onSkip: () => void;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  kind: 'ember' | 'burst' | 'snow' | 'drop';
}

const CONSTELLATIONS: readonly {pts: readonly [number, number][]}[] = [
  {
    pts: [
      [0.14, 0.16],
      [0.24, 0.12],
      [0.32, 0.19],
      [0.22, 0.25],
    ],
  },
  {
    pts: [
      [0.66, 0.14],
      [0.77, 0.1],
      [0.86, 0.17],
      [0.81, 0.26],
      [0.7, 0.22],
    ],
  },
];

const WOODLAND_FRIENDS: readonly {
  id: string;
  petId: 'pet_fawn' | 'pet_bunny' | 'pet_owl' | 'pet_fire_fox';
  baseLeft: number;
  hideDir: -1 | 1;
  bottomPct: number;
  sizeClass: string;
  delay: number;
}[] = [
  {id: 'fawn', petId: 'pet_fawn', baseLeft: 18, hideDir: -1, bottomPct: 24, sizeClass: 'w-12 h-12', delay: 0},
  {id: 'bunny', petId: 'pet_bunny', baseLeft: 32, hideDir: -1, bottomPct: 21, sizeClass: 'w-10 h-10', delay: 0.4},
  {id: 'owl', petId: 'pet_owl', baseLeft: 69, hideDir: 1, bottomPct: 27, sizeClass: 'w-11 h-11', delay: 0.2},
  {id: 'fox', petId: 'pet_fire_fox', baseLeft: 82, hideDir: 1, bottomPct: 22, sizeClass: 'w-12 h-12', delay: 0.6},
];

const BUTTERFLIES = [
  {x: 0.22, y: 0.44, phase: 0.0, color: '#fde68a'},
  {x: 0.74, y: 0.42, phase: 1.7, color: '#f9a8d4'},
  {x: 0.36, y: 0.36, phase: 3.1, color: '#93c5fd'},
  {x: 0.64, y: 0.5, phase: 4.5, color: '#a7f3d0'},
];

const SKY_STARS = Array.from({length: 34}, (_, i) => ({
  x: ((i * 37.3 + 11) % 96 + 2) / 100,
  y: ((i * 23.7 + 7) % 44 + 3) / 100,
  r: 1.0 + (i % 3) * 0.75,
  phase: i * 0.87,
  fadeOrder: i / 34,
}));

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
  const dx = (w - dw) / 2;
  const dy = (h - dh) / 2;
  ctx.drawImage(img, dx, dy, dw, dh);
}

function drawShadowDeerAntlers(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  alpha: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Soft misty silhouette behind antlers
  const aura = ctx.createRadialGradient(0, -10, 4, 0, -10, 92);
  aura.addColorStop(0, 'rgba(125, 211, 252, 0.45)');
  aura.addColorStop(0.55, 'rgba(99, 102, 241, 0.18)');
  aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, 92, 0, Math.PI * 2);
  ctx.fill();

  // Deer head silhouette
  ctx.fillStyle = 'rgba(10, 14, 38, 0.72)';
  ctx.beginPath();
  ctx.moveTo(-22, 46);
  ctx.quadraticCurveTo(-24, 10, -12, -2);
  ctx.quadraticCurveTo(0, -10, 12, -2);
  ctx.quadraticCurveTo(24, 10, 22, 46);
  ctx.closePath();
  ctx.fill();

  // Glowing eyes
  ctx.fillStyle = '#bae6fd';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.ellipse(-6, 4, 2.8, 1.8, -0.15, 0, Math.PI * 2);
  ctx.ellipse(6, 4, 2.8, 1.8, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Majestic glowing antlers (mirrored left & right)
  ctx.strokeStyle = '#e0f2fe';
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.shadowColor = '#38bdf8';
  ctx.shadowBlur = 22;

  for (const dir of [-1, 1] as const) {
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(dir * 8, -4);
    ctx.bezierCurveTo(dir * 26, -24, dir * 48, -32, dir * 68, -62);
    ctx.stroke();

    ctx.lineWidth = 3.0;
    ctx.beginPath();
    ctx.moveTo(dir * 26, -21);
    ctx.quadraticCurveTo(dir * 24, -46, dir * 32, -62);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(dir * 42, -31);
    ctx.quadraticCurveTo(dir * 52, -52, dir * 46, -70);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(dir * 56, -45);
    ctx.quadraticCurveTo(dir * 72, -48, dir * 78, -40);
    ctx.stroke();

    // Soft starlight node on crown tip
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.arc(dir * 68, -62, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

function drawNewYearTree(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  alpha: number,
  timeSec: number
) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.globalAlpha = alpha;

  // Trunk
  ctx.fillStyle = '#78350f';
  ctx.fillRect(-6, -8, 12, 18);

  // Pine tiers
  const tiers = [
    {top: -96, base: -54, half: 22, color: '#15803d'},
    {top: -70, base: -28, half: 32, color: '#166534'},
    {top: -44, base: -4, half: 42, color: '#14532d'},
  ];
  for (const t of tiers) {
    ctx.fillStyle = t.color;
    ctx.beginPath();
    ctx.moveTo(0, t.top);
    ctx.lineTo(t.half, t.base);
    ctx.lineTo(-t.half, t.base);
    ctx.closePath();
    ctx.fill();
  }

  // Twinkling ornaments
  const bulbs = [
    [-12, -62, '#fde047'],
    [10, -58, '#fb7185'],
    [-20, -34, '#38bdf8'],
    [4, -36, '#fde047'],
    [22, -31, '#f472b6'],
    [-28, -11, '#fb7185'],
    [-10, -14, '#fef08a'],
    [14, -12, '#38bdf8'],
    [29, -9, '#fde047'],
  ] as const;
  bulbs.forEach(([bx, by, col], i) => {
    const pulse = 0.65 + 0.35 * Math.sin(timeSec * 4.5 + i * 1.1);
    ctx.fillStyle = col;
    ctx.shadowColor = col;
    ctx.shadowBlur = 10 * pulse;
    ctx.beginPath();
    ctx.arc(bx, by, 3.4, 0, Math.PI * 2);
    ctx.fill();
  });

  // Top star
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? 11 : 4.6;
    const ang = -Math.PI / 2 + (i * Math.PI) / 5;
    const px = Math.cos(ang) * r;
    const py = -102 + Math.sin(ang) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawCampfireCanvas(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  power: number,
  timeSec: number
) {
  // Ground glow
  const glowR = 45 + power * 115;
  const g = ctx.createRadialGradient(cx, cy - 8, 6, cx, cy - 8, glowR);
  g.addColorStop(0, `rgba(253, 224, 71, ${0.42 * power + 0.08})`);
  g.addColorStop(0.5, `rgba(249, 115, 22, ${0.22 * power})`);
  g.addColorStop(1, 'rgba(249, 115, 22, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(cx, cy + 4, glowR, glowR * 0.42, 0, 0, Math.PI * 2);
  ctx.fill();

  // Crossed logs
  ctx.save();
  ctx.translate(cx, cy + 4);
  for (const ang of [-0.2, 0.2]) {
    ctx.save();
    ctx.rotate(ang);
    ctx.fillStyle = '#78350f';
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.roundRect(-28, -5, 56, 10, 5);
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();

  if (power <= 0.04) return;

  const flicker = 1 + Math.sin(timeSec * 14) * 0.07 + Math.cos(timeSec * 9.3) * 0.05;
  const sway = Math.sin(timeSec * 7.5) * 4 * power;
  const fh = (20 + 46 * power) * flicker;
  const fw = 12 + 19 * power;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.shadowColor = '#f97316';
  ctx.shadowBlur = 18 * power;

  // Outer orange
  ctx.fillStyle = '#ea580c';
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.bezierCurveTo(-fw * 1.15, -fh * 0.15, -fw * 0.9, -fh * 0.72, sway, -fh);
  ctx.bezierCurveTo(fw * 0.9, -fh * 0.72, fw * 1.15, -fh * 0.15, 0, 4);
  ctx.fill();

  // Mid amber
  ctx.fillStyle = '#f59e0b';
  ctx.beginPath();
  ctx.moveTo(0, 2);
  ctx.bezierCurveTo(-fw * 0.78, -fh * 0.15, -fw * 0.58, -fh * 0.62, sway * 0.6, -fh * 0.78);
  ctx.bezierCurveTo(fw * 0.58, -fh * 0.62, fw * 0.78, -fh * 0.15, 0, 2);
  ctx.fill();

  // Inner yellow
  ctx.fillStyle = '#fef08a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.bezierCurveTo(-fw * 0.42, -fh * 0.12, -fw * 0.34, -fh * 0.44, sway * 0.3, -fh * 0.5);
  ctx.bezierCurveTo(fw * 0.34, -fh * 0.44, fw * 0.42, -fh * 0.12, 0, 0);
  ctx.fill();

  ctx.restore();
}

export const AwakeningSparkIntro: React.FC<AwakeningSparkIntroProps> = ({
  avatar,
  seasonalTheme = 'default',
  onNext,
  onSkip,
}) => {
  const isNewYear = seasonalTheme === 'new_year';
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);
  const elapsedRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const lastActRef = useRef<number>(-1);
  const particlesRef = useRef<SparkParticle[]>([]);
  const fireworkFiredRef = useRef<boolean[]>([false, false, false, false]);

  const [paused, setPaused] = useState(false);
  const [actIndex, setActIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [localT, setLocalT] = useState(0);

  pausedRef.current = paused;

  useEffect(() => {
    if (!BG_HUB) return;
    const img = new Image();
    img.src = BG_HUB;
    img.onload = () => {
      bgImgRef.current = img;
    };
  }, []);

  const triggerActSound = (nextAct: number) => {
    switch (nextAct) {
      case 0:
        audioEngine.playSfx('introHarp');
        break;
      case 1:
        audioEngine.playSfx('shadowHorn');
        break;
      case 2:
        audioEngine.playSfx('sparkFlight');
        break;
      case 3:
        audioEngine.playSfx('sparkSpiral');
        break;
      case 4:
        audioEngine.playSfx('logoFanfare');
        break;
    }
  };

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

    let rafId = 0;
    let prevTs = performance.now();
    let lastUiSync = 0;

    const spawnBurst = (bx: number, by: number, count: number, palette: readonly string[]) => {
      const list = particlesRef.current;
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
        const speed = 35 + Math.random() * 115;
        list.push({
          x: bx,
          y: by,
          vx: Math.cos(ang) * speed,
          vy: Math.sin(ang) * speed - 18,
          life: 0,
          maxLife: 0.75 + Math.random() * 0.65,
          size: 2.2 + Math.random() * 2.8,
          color: palette[i % palette.length],
          kind: 'burst',
        });
      }
    };

    const tick = (ts: number) => {
      const rawDt = Math.min(0.05, Math.max(0.001, (ts - prevTs) / 1000));
      prevTs = ts;

      if (!pausedRef.current) {
        elapsedRef.current = Math.min(INTRO_1_DURATION_MS, elapsedRef.current + rawDt * 1000);
      }

      const elapsed = elapsedRef.current;
      const timeSec = ts / 1000;
      const {act, localT: lt} = getActAtTime(INTRO_1_ACTS, elapsed);

      if (act.index !== lastActRef.current) {
        lastActRef.current = act.index;
        setActIndex(act.index);
        triggerActSound(act.index);
      }

      if (ts - lastUiSync > 50) {
        lastUiSync = ts;
        setProgress(elapsed / INTRO_1_DURATION_MS);
        setLocalT(lt);
      }

      const w = canvas.clientWidth || window.innerWidth;
      const h = canvas.clientHeight || window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      // 1. Background sky + optional BG_HUB image with golden -> twilight tint
      const duskAmount =
        act.index === 0
          ? 0
          : act.index === 1
          ? easeInOutCubic(lt)
          : 1;

      if (bgImgRef.current) {
        ctx.save();
        ctx.globalAlpha = 0.85;
        drawCoverImage(ctx, bgImgRef.current, w, h);
        ctx.restore();
      } else {
        const fallback = ctx.createLinearGradient(0, 0, 0, h);
        fallback.addColorStop(0, '#1e3a5f');
        fallback.addColorStop(0.55, '#3b2f63');
        fallback.addColorStop(1, '#0f2922');
        ctx.fillStyle = fallback;
        ctx.fillRect(0, 0, w, h);
      }

      // Warm golden morning wash in Act 1 fading into deep indigo twilight in Act 2+
      if (duskAmount < 1) {
        ctx.save();
        ctx.globalAlpha = (1 - duskAmount) * 0.56;
        const warm = ctx.createLinearGradient(0, 0, 0, h);
        warm.addColorStop(0, 'rgba(253, 224, 71, 0.72)');
        warm.addColorStop(0.45, 'rgba(251, 146, 60, 0.36)');
        warm.addColorStop(1, 'rgba(16, 185, 129, 0.14)');
        ctx.fillStyle = warm;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      if (duskAmount > 0) {
        ctx.save();
        ctx.globalAlpha = duskAmount * 0.74;
        const dusk = ctx.createLinearGradient(0, 0, 0, h);
        dusk.addColorStop(0, '#07061c');
        dusk.addColorStop(0.5, '#191246');
        dusk.addColorStop(1, '#091926');
        ctx.fillStyle = dusk;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }

      // Subtle dark scrim at bottom for crystal-clear subtitle legibility
      const bottomScrim = ctx.createLinearGradient(0, h * 0.7, 0, h);
      bottomScrim.addColorStop(0, 'rgba(7, 6, 28, 0)');
      bottomScrim.addColorStop(1, 'rgba(7, 6, 28, 0.78)');
      ctx.fillStyle = bottomScrim;
      ctx.fillRect(0, h * 0.7, w, h * 0.3);

      // 2. Stars (fade out in Act 2, return softly in Act 4 & 5)
      SKY_STARS.forEach((s) => {
        let a = 0;
        if (act.index === 0) {
          a = 0.25 + 0.15 * Math.sin(timeSec * 2 + s.phase);
        } else if (act.index === 1) {
          const vanish = clamp01(lt * 1.4 - s.fadeOrder * 0.6);
          a = (1 - vanish) * 0.7;
        } else if (act.index === 2) {
          a = 0.18 + 0.12 * Math.sin(timeSec * 2.4 + s.phase);
        } else {
          const bloom = act.index === 3 ? easeOutCubic(lt) : 1;
          a = (0.35 + 0.55 * bloom) * (0.7 + 0.3 * Math.sin(timeSec * 2.8 + s.phase));
        }
        if (a <= 0.02) return;
        ctx.fillStyle = `rgba(254, 249, 195, ${a})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      });

      // 3. Act 1: Fluttering Butterflies + Floating Crystals
      if (act.index === 0 || (act.index === 1 && lt < 0.35)) {
        const bfAlpha = act.index === 0 ? 1 : 1 - lt / 0.35;
        ctx.save();
        ctx.globalAlpha = bfAlpha;
        BUTTERFLIES.forEach((b) => {
          const bx = b.x * w + Math.sin(timeSec * 1.8 + b.phase) * 26;
          const by = b.y * h + Math.cos(timeSec * 2.4 + b.phase) * 14;
          const wing = Math.abs(Math.sin(timeSec * 12 + b.phase)) * 7 + 2;
          ctx.fillStyle = b.color;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.ellipse(bx - 4, by, wing, 4.5, -0.4, 0, Math.PI * 2);
          ctx.ellipse(bx + 4, by, wing, 4.5, 0.4, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();

        // Floating shimmering crystals
        for (const [cxp, cyp, col, ph] of [
          [0.14, 0.62, '#6ee7b7', 0],
          [0.86, 0.59, '#c4b5fd', 1.4],
          [0.11, 0.48, '#fde68a', 2.6],
        ] as const) {
          const cy = cyp * h + Math.sin(timeSec * 2.2 + ph) * 8;
          ctx.save();
          ctx.translate(cxp * w, cy);
          ctx.globalAlpha = bfAlpha * 0.9;
          ctx.fillStyle = col;
          ctx.shadowColor = col;
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.moveTo(0, -11);
          ctx.lineTo(7, 0);
          ctx.lineTo(0, 11);
          ctx.lineTo(-7, 0);
          ctx.closePath();
          ctx.fill();
          ctx.restore();
        }
      }

      // 4. Act 2: Rolling indigo cloud, wind streaks, snowflakes & Shadow Deer Antlers!
      if (act.index === 1) {
        const cloudX = -w * 0.5 + easeInOutCubic(lt) * (w * 0.6);
        const cloudGrad = ctx.createRadialGradient(
          cloudX + w * 0.5,
          h * 0.16,
          30,
          cloudX + w * 0.5,
          h * 0.16,
          w * 0.72
        );
        cloudGrad.addColorStop(0, 'rgba(30, 27, 75, 0.78)');
        cloudGrad.addColorStop(0.65, 'rgba(15, 23, 42, 0.42)');
        cloudGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = cloudGrad;
        ctx.fillRect(0, 0, w, h * 0.55);

        // Wind streaks
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.32 * Math.sin(lt * Math.PI)})`;
        ctx.lineWidth = 1.6;
        for (let i = 0; i < 6; i++) {
          const wx = ((timeSec * (180 + i * 25) + i * 110) % (w + 180)) - 90;
          const wy = h * (0.15 + i * 0.09);
          ctx.beginPath();
          ctx.moveTo(wx, wy);
          ctx.lineTo(wx + 65, wy + 10);
          ctx.stroke();
        }

        // Shadow Deer glowing antlers flash (0.32 .. 0.76 of Act 2)
        if (lt >= 0.32 && lt <= 0.78) {
          const sub = (lt - 0.32) / 0.46;
          const alpha = Math.sin(sub * Math.PI) * 0.96;
          drawShadowDeerAntlers(ctx, w * 0.5, h * 0.38, Math.min(w, h) / 360, alpha);
        }
      }

      // 5. Campfire (bright in Act 1, shrinks to embers in Act 2, warms softly behind in Act 3-5)
      const firePower =
        act.index === 0
          ? 0.92 + 0.08 * Math.sin(timeSec * 3.1)
          : act.index === 1
          ? Math.max(0.06, 0.92 * (1 - easeInOutCubic(lt)))
          : act.index === 2
          ? 0.14 + 0.1 * Math.sin(timeSec * 3)
          : act.index === 3
          ? 0.35 + 0.55 * easeOutCubic(lt)
          : 0.95;

      const fireY = act.index === 3 || act.index === 4 ? h * 0.74 : h * 0.67;
      if (act.index <= 2) {
        drawCampfireCanvas(ctx, w * 0.5, fireY, firePower, timeSec);
      } else {
        // Warm rising hearth aura behind Arina / Logo
        const hearth = ctx.createRadialGradient(w * 0.5, h * 0.58, 12, w * 0.5, h * 0.58, w * 0.6);
        hearth.addColorStop(0, `rgba(253, 224, 71, ${0.26 * firePower})`);
        hearth.addColorStop(0.55, `rgba(249, 115, 22, ${0.14 * firePower})`);
        hearth.addColorStop(1, 'rgba(15, 23, 42, 0)');
        ctx.fillStyle = hearth;
        ctx.fillRect(0, 0, w, h);
      }

      // 6. Act 3: Scenic landmarks + Golden Spark wide flight arc!
      if (act.index === 2) {
        // Distant layered mountain silhouettes
        ctx.fillStyle = 'rgba(15, 16, 48, 0.85)';
        ctx.beginPath();
        ctx.moveTo(0, h * 0.62);
        ctx.lineTo(w * 0.18, h * 0.42);
        ctx.lineTo(w * 0.36, h * 0.56);
        ctx.lineTo(w * 0.56, h * 0.38);
        ctx.lineTo(w * 0.78, h * 0.55);
        ctx.lineTo(w, h * 0.41);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        const sparkPos = sampleSparkFlightPath(lt);

        // Landmark A: Owl Tower (left) — attic window flares gold when spark passes!
        const towerX = w * 0.25;
        const towerY = h * 0.48;
        const towerFlare = clamp01(1 - Math.abs(lt - 0.27) * 5.2);
        ctx.save();
        ctx.fillStyle = '#1e1b4b';
        ctx.strokeStyle = '#4c1d95';
        ctx.lineWidth = 2;
        ctx.fillRect(towerX - 18, towerY - 46, 36, 74);
        ctx.strokeRect(towerX - 18, towerY - 46, 36, 74);
        ctx.beginPath();
        ctx.moveTo(towerX - 24, towerY - 46);
        ctx.lineTo(towerX, towerY - 78);
        ctx.lineTo(towerX + 24, towerY - 46);
        ctx.closePath();
        ctx.fillStyle = '#312e81';
        ctx.fill();
        ctx.fillStyle = towerFlare > 0.1 ? '#fef08a' : '#334155';
        ctx.shadowColor = '#fbbf24';
        ctx.shadowBlur = towerFlare * 28;
        ctx.beginPath();
        ctx.arc(towerX, towerY - 26, 7.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // Landmark B: Emerald Crystal Mine Portal (center)
        const portalX = w * 0.52;
        const portalY = h * 0.44;
        const mineFlare = clamp01(1 - Math.abs(lt - 0.52) * 5.0);
        ctx.save();
        ctx.strokeStyle = '#34d399';
        ctx.lineWidth = 4 + mineFlare * 3;
        ctx.shadowColor = '#10b981';
        ctx.shadowBlur = 16 + mineFlare * 24;
        ctx.beginPath();
        ctx.ellipse(portalX, portalY, 22, 30, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = `rgba(16, 185, 129, ${0.28 + mineFlare * 0.48})`;
        ctx.fill();
        ctx.restore();

        // Landmark C: Turquoise Aqua-slide (right)
        const slideX = w * 0.81;
        const slideY = h * 0.42;
        const slideFlare = clamp01(1 - Math.abs(lt - 0.76) * 5.0);
        ctx.save();
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 6 + slideFlare * 2;
        ctx.lineCap = 'round';
        ctx.shadowColor = '#06b6d4';
        ctx.shadowBlur = 14 + slideFlare * 22;
        ctx.beginPath();
        ctx.moveTo(slideX - 22, slideY - 26);
        ctx.quadraticCurveTo(slideX + 18, slideY - 8, slideX - 8, slideY + 14);
        ctx.quadraticCurveTo(slideX - 24, slideY + 26, slideX + 14, slideY + 32);
        ctx.stroke();
        ctx.restore();

        // Golden Spark luminous ribbon trail
        const trailSteps = 34;
        ctx.save();
        ctx.lineCap = 'round';
        for (let i = 1; i <= trailSteps; i++) {
          const prevT = Math.max(0, lt - (i / trailSteps) * 0.24);
          const nextT = Math.max(0, lt - ((i - 1) / trailSteps) * 0.24);
          const pA = sampleSparkFlightPath(prevT);
          const pB = sampleSparkFlightPath(nextT);
          const fade = 1 - i / trailSteps;
          ctx.strokeStyle = `rgba(253, 224, 71, ${fade * 0.85})`;
          ctx.lineWidth = 1.5 + fade * 8.5;
          ctx.beginPath();
          ctx.moveTo(pA.x * w, pA.y * h);
          ctx.lineTo(pB.x * w, pB.y * h);
          ctx.stroke();
        }
        ctx.restore();

        // Glowing spark head
        const sx = sparkPos.x * w;
        const sy = sparkPos.y * h;
        const sg = ctx.createRadialGradient(sx, sy, 2, sx, sy, 32);
        sg.addColorStop(0, '#ffffff');
        sg.addColorStop(0.28, '#fef08a');
        sg.addColorStop(0.6, 'rgba(251, 191, 36, 0.55)');
        sg.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(sx, sy, 32, 0, Math.PI * 2);
        ctx.fill();

        if (!pausedRef.current && Math.random() < 0.6) {
          particlesRef.current.push({
            x: sx + (Math.random() - 0.5) * 8,
            y: sy + (Math.random() - 0.5) * 8,
            vx: (Math.random() - 0.5) * 28,
            vy: -12 + Math.random() * 26,
            life: 0,
            maxLife: 0.45 + Math.random() * 0.35,
            size: 1.8 + Math.random() * 2.4,
            color: '#fef08a',
            kind: 'ember',
          });
        }
      }

      // 7. Act 4: Constellations + Spiraling Light Ribbons around Arina + New Year Tree & Fireworks!
      if (act.index === 3 || act.index === 4) {
        const lineProgress = act.index === 3 ? easeOutCubic(lt) : 1;
        ctx.save();
        ctx.strokeStyle = `rgba(186, 230, 253, ${0.42 * lineProgress})`;
        ctx.lineWidth = 1.4;
        for (const c of CONSTELLATIONS) {
          const maxSeg = Math.max(1, Math.floor((c.pts.length - 1) * lineProgress + 0.99));
          ctx.beginPath();
          for (let i = 0; i <= Math.min(c.pts.length - 1, maxSeg); i++) {
            const [px, py] = c.pts[i];
            if (i === 0) ctx.moveTo(px * w, py * h);
            else ctx.lineTo(px * w, py * h);
          }
          ctx.stroke();
          c.pts.forEach(([px, py]) => {
            ctx.fillStyle = `rgba(254, 249, 195, ${0.9 * lineProgress})`;
            ctx.beginPath();
            ctx.arc(px * w, py * h, 2.8, 0, Math.PI * 2);
            ctx.fill();
          });
        }
        ctx.restore();
      }

      if (act.index === 3) {
        // Spiraling ribbons wrapping around Arina at center
        const cx = w * 0.5;
        const cy = h * 0.5;
        ctx.save();
        for (let strand = 0; strand < 2; strand++) {
          ctx.beginPath();
          const pts = 44;
          for (let i = 0; i <= pts; i++) {
            const f = i / pts;
            const ang = timeSec * 3.8 + f * Math.PI * 3.6 + strand * Math.PI;
            const rx = 58 + (1 - lt) * 44 + Math.sin(f * Math.PI) * 32;
            const py = cy + 68 - f * 155;
            const px = cx + Math.cos(ang) * rx;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.strokeStyle =
            strand === 0
              ? `rgba(253, 224, 71, ${0.75 * easeOutCubic(lt)})`
              : `rgba(251, 191, 36, ${0.58 * easeOutCubic(lt)})`;
          ctx.lineWidth = strand === 0 ? 4.2 : 2.8;
          ctx.shadowColor = '#fbbf24';
          ctx.shadowBlur = 16;
          ctx.stroke();
        }
        ctx.restore();

        if (isNewYear) {
          drawNewYearTree(ctx, w * 0.21, h * 0.65, Math.min(1, w / 360) * 0.9, easeOutCubic(lt), timeSec);
          if (!fireworkFiredRef.current[0] && lt > 0.25) {
            fireworkFiredRef.current[0] = true;
            spawnBurst(w * 0.78, h * 0.24, 24, ['#fde047', '#fb7185', '#fef9c3', '#38bdf8']);
          }
          if (!fireworkFiredRef.current[1] && lt > 0.6) {
            fireworkFiredRef.current[1] = true;
            spawnBurst(w * 0.24, h * 0.22, 22, ['#fde047', '#f59e0b', '#fef08a']);
          }
        }
      }

      // 8. Act 5: Logo celebration firework bursts
      if (act.index === 4) {
        if (!fireworkFiredRef.current[2] && lt > 0.08) {
          fireworkFiredRef.current[2] = true;
          spawnBurst(w * 0.5, h * 0.34, 34, ['#fef08a', '#fbbf24', '#fb923c', '#ffffff']);
        }
        if (!fireworkFiredRef.current[3] && lt > 0.38) {
          fireworkFiredRef.current[3] = true;
          spawnBurst(w * 0.26, h * 0.26, 20, ['#fde047', '#a78bfa', '#fef9c3']);
          spawnBurst(w * 0.75, h * 0.28, 20, ['#34d399', '#fde047', '#38bdf8']);
        }
        if (isNewYear) {
          drawNewYearTree(ctx, w * 0.2, h * 0.68, Math.min(1, w / 360) * 0.85, 0.92, timeSec);
        }
      }

      // Ambient particles: rising embers, snowflakes in Act 2 / New Year
      if (!pausedRef.current) {
        const list = particlesRef.current;
        if (act.index === 0 && list.length < 28 && Math.random() < 0.45) {
          list.push({
            x: w * 0.5 + (Math.random() - 0.5) * 44,
            y: fireY - 12,
            vx: (Math.random() - 0.5) * 18,
            vy: -32 - Math.random() * 48,
            life: 0,
            maxLife: 1.4 + Math.random() * 0.9,
            size: 2.2 + Math.random() * 2,
            color: Math.random() > 0.4 ? '#fde047' : '#fb923c',
            kind: 'ember',
          });
        }
        if ((act.index === 1 || isNewYear) && list.length < 64 && Math.random() < (isNewYear ? 0.42 : 0.6)) {
          list.push({
            x: Math.random() * w,
            y: -6,
            vx: act.index === 1 ? 36 + Math.random() * 26 : (Math.random() - 0.5) * 18,
            vy: act.index === 1 ? 65 + Math.random() * 55 : 28 + Math.random() * 34,
            life: 0,
            maxLife: 5.5,
            size: 1.8 + Math.random() * 2.4,
            color: '#e0f2fe',
            kind: 'snow',
          });
        }

        // Advance & draw
        for (let i = list.length - 1; i >= 0; i--) {
          const p = list[i];
          p.life += rawDt;
          if (p.life >= p.maxLife || p.y > h + 20 || p.x > w + 20 || p.x < -20) {
            list.splice(i, 1);
            continue;
          }
          p.x += p.vx * rawDt;
          p.y += p.vy * rawDt;
          if (p.kind === 'burst') {
            p.vy += 90 * rawDt;
            p.vx *= 0.985;
          }
          const alpha =
            p.kind === 'snow'
              ? 0.72
              : Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = p.kind === 'snow' ? 4 : 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      } else {
        // Still draw existing particles when paused
        for (const p of particlesRef.current) {
          const alpha = p.kind === 'snow' ? 0.72 : Math.max(0, 1 - p.life / p.maxLife);
          ctx.save();
          ctx.globalAlpha = alpha;
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [isNewYear]);

  const jumpToAct = (idx: number) => {
    const target = INTRO_1_ACTS[idx];
    if (!target) return;
    elapsedRef.current = target.startMs;
    lastActRef.current = -1;
    if (idx < 4) {
      fireworkFiredRef.current[2] = false;
      fireworkFiredRef.current[3] = false;
    }
    setActIndex(idx);
    setProgress(target.startMs / INTRO_1_DURATION_MS);
    setLocalT(0);
  };

  const currentAct = INTRO_1_ACTS[actIndex] ?? INTRO_1_ACTS[0];
  const isFinalAct = actIndex === 4;
  const arinaScale = actIndex === 3 ? 0.72 + easeOutBack(Math.min(1, localT * 1.4)) * 0.34 : 0.9;

  return (
    <div
      data-testid="intro-film-1"
      data-act={actIndex + 1}
      className="fixed inset-0 z-[60] flex h-[100dvh] w-full flex-col justify-between overflow-hidden bg-[#090820] select-none"
      role="dialog"
      aria-modal="true"
      aria-label="Вступление: Закат и Пробуждение Искры"
    >
      {/* Fullscreen 60fps Canvas 2D Cartoon Stage */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-hidden="true"
      />

      {/* Synchronized Woodland Friends (Act 1 sway -> Act 2 peek & hide behind trees) */}
      {(actIndex === 0 || actIndex === 1) && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          {WOODLAND_FRIENDS.map((f) => {
            const hideShift = actIndex === 1 ? easeInOutCubic(clamp01((localT - 0.12) / 0.55)) : 0;
            const translateX = f.hideDir * hideShift * 120;
            const opacity = actIndex === 1 ? Math.max(0, 1 - hideShift * 1.15) : 1;
            return (
              <div
                key={f.id}
                style={{
                  left: `${f.baseLeft}%`,
                  bottom: `${f.bottomPct}%`,
                  transform: `translate(-50%, 0) translateX(${translateX}px) scaleX(${actIndex === 1 && localT < 0.3 ? -f.hideDir : 1})`,
                  opacity,
                  transition: 'opacity 180ms linear',
                }}
                className="absolute"
              >
                <div
                  className={actIndex === 0 ? 'animate-bounce' : ''}
                  style={{animationDuration: '3.2s', animationDelay: `${f.delay}s`}}
                >
                  <PetSprite petId={f.petId} className={`${f.sizeClass} drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)]`} />
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Act 4: Real ArinaAvatar zooming in & catching the Golden Spark */}
      {actIndex === 3 && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
          style={{
            transform: `translateY(-2%) scale(${arinaScale})`,
            opacity: easeOutCubic(Math.min(1, localT * 2.1)),
          }}
        >
          <div className="relative flex flex-col items-center">
            <div className="absolute inset-0 -m-8 rounded-full bg-amber-300/28 blur-3xl animate-pulse" />
            <ArinaAvatar
              avatar={avatar}
              showPet
              animated
              className="relative z-10 w-44 h-48 sm:w-52 sm:h-56 drop-shadow-[0_12px_30px_rgba(251,191,36,0.45)]"
            />
            <div
              className="absolute bottom-[36%] left-1/2 -translate-x-1/2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-amber-200 shadow-[0_0_28px_#fde047]"
              style={{
                transform: `translate(-50%, ${(1 - easeOutCubic(localT)) * -42}px) scale(${0.8 + 0.3 * Math.sin(localT * 10)})`,
              }}
            >
              <Sparkles className="w-5 h-5 text-orange-600" />
            </div>
          </div>
        </div>
      )}

      {/* Act 5: Radiant Logo Reveal */}
      {isFinalAct && (
        <div
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-5 text-center"
          style={{
            transform: `translateY(-6%) scale(${0.78 + easeOutBack(Math.min(1, localT * 1.9)) * 0.24})`,
            opacity: easeOutCubic(Math.min(1, localT * 2.4)),
          }}
        >
          <div className="relative">
            <div className="absolute -inset-8 rounded-full bg-amber-400/26 blur-3xl" />
            <h1 className="relative font-display text-[44px] sm:text-5xl font-black tracking-tight leading-[1.02] drop-shadow-[0_10px_28px_rgba(0,0,0,0.75)]">
              <span className="block bg-gradient-to-r from-amber-100 via-yellow-300 to-amber-100 bg-clip-text text-transparent animate-shimmer-title">
                ЛЕС АРИНЫ
              </span>
            </h1>
            <div className="relative mt-3 inline-flex items-center justify-center rounded-2xl border border-amber-200/80 bg-gradient-to-r from-orange-600 via-amber-500 to-orange-600 px-6 py-1.5 shadow-[0_0_32px_rgba(251,191,36,0.68)]">
              <span className="font-display text-xl sm:text-2xl font-black tracking-[0.14em] text-[#1a1135]">
                99 НОЧЕЙ
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Top Overlay Controls: Pause/Play & Skip */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-4 pt-safe mt-2">
        <div className="flex items-center gap-1.5">
          {INTRO_1_ACTS.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-label={`Сцена ${a.index + 1}`}
              onClick={() => jumpToAct(a.index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                a.index === actIndex
                  ? 'w-7 bg-amber-300 shadow-[0_0_8px_rgba(253,224,71,0.8)]'
                  : a.index < actIndex
                  ? 'w-2.5 bg-amber-400/75'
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

      {/* Bottom Subtitle Line + Thin Progress Bar + Final CTA */}
      <div className="relative z-20 mx-auto w-full max-w-md px-4 pb-nav-safe mb-2 space-y-2.5">
        {isFinalAct && (
          <button
            type="button"
            data-testid="intro-film1-next-btn"
            onClick={() => {
              audioEngine.unlockAudio();
              audioEngine.playSfx('portal');
              onNext();
            }}
            className="game-btn flex w-full items-center justify-center gap-2 rounded-3xl border-b-4 border-amber-600 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 py-3.5 px-6 font-display text-lg font-black text-slate-950 shadow-[0_12px_30px_rgba(251,191,36,0.48)] hover:brightness-105 active:translate-y-0.5 transition"
          >
            <span>Дальше</span>
            <ChevronRight className="w-5 h-5 stroke-[3]" />
          </button>
        )}

        <div className="rounded-2xl border border-amber-200/25 bg-[#0c0a24]/78 px-3 py-2 text-center backdrop-blur-md shadow-lg">
          <p
            data-testid="intro-subtitle"
            className="text-[12px] sm:text-[13px] font-bold text-amber-50 leading-snug"
          >
            {currentAct.subtitle}
          </p>
        </div>

        {/* Thin Progress Track */}
        <div className="h-1 w-full overflow-hidden rounded-full bg-white/15">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-200 to-orange-400 transition-[width] duration-75 linear"
            style={{width: `${Math.round(progress * 1000) / 10}%`}}
          />
        </div>
      </div>
    </div>
  );
};
