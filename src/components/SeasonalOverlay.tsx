import { useEffect, useRef } from 'react';
import { CloudRain, Eye, EyeOff, Snowflake, Sparkles, SunMedium } from 'lucide-react';

export type Season = 'snow' | 'summer' | 'rain';
export type SeasonChoice = 'auto' | Season;

export function detectCalendarSeason(): Season {
  if (typeof window === 'undefined') return 'snow';
  const asked = new URLSearchParams(window.location.search).get('season');
  if (asked === 'snow' || asked === 'summer' || asked === 'rain') {
    return asked;
  }
  const month = new Date().getMonth();
  if (month === 11 || month === 0) return 'snow';
  if (month < 5) return 'summer';
  return 'rain';
}

export const SEASON_INFO: Record<
  Season,
  {
    name: string;
    label: string;
    clearLabel: string;
    veilLight: string;
    veilDark: string;
    dot1: string;
    dot2: string;
    particle: string;
    particleSoft: string;
    accentHexDark: string;
    accentHexLight: string;
  }
> = {
  snow: {
    name: 'Winter',
    label: 'Snow',
    clearLabel: 'Hide snow',
    veilLight: 'rgba(218, 232, 252, 0.22)',
    veilDark: 'rgba(176, 206, 245, 0.11)',
    dot1: 'rgba(255, 255, 255, 0.9)',
    dot2: 'rgba(186, 212, 245, 0.72)',
    particle: 'rgba(241, 248, 255, 0.92)',
    particleSoft: 'rgba(147, 197, 253, 0.55)',
    accentHexDark: '#7ab3ff',
    accentHexLight: '#1d4ed8',
  },
  summer: {
    name: 'Summer',
    label: 'Petals',
    clearLabel: 'Hide petals',
    veilLight: 'rgba(254, 235, 180, 0.16)',
    veilDark: 'rgba(245, 194, 88, 0.08)',
    dot1: 'rgba(245, 184, 75, 0.72)',
    dot2: 'rgba(254, 240, 178, 0.8)',
    particle: 'rgba(245, 176, 48, 0.85)',
    particleSoft: 'rgba(253, 224, 128, 0.55)',
    accentHexDark: '#f5b84b',
    accentHexLight: '#b45309',
  },
  rain: {
    name: 'Monsoon',
    label: 'Rain',
    clearLabel: 'Hide rain',
    veilLight: 'rgba(130, 178, 182, 0.16)',
    veilDark: 'rgba(79, 150, 158, 0.11)',
    dot1: 'rgba(204, 242, 242, 0.68)',
    dot2: 'rgba(116, 176, 180, 0.58)',
    particle: 'rgba(128, 208, 208, 0.82)',
    particleSoft: 'rgba(79, 209, 197, 0.35)',
    accentHexDark: '#4fd1c5',
    accentHexLight: '#0f766e',
  },
};

interface SeasonalOverlayProps {
  season: Season;
  choice: SeasonChoice;
  active: boolean;
  isDark: boolean;
  onSelectChoice: (choice: SeasonChoice) => void;
  onToggleActive: () => void;
}

export function SeasonalOverlay({
  season,
  choice,
  active,
  isDark,
  onSelectChoice,
  onToggleActive,
}: SeasonalOverlayProps) {
  const veilRef = useRef<HTMLCanvasElement | null>(null);
  const fallRef = useRef<HTMLCanvasElement | null>(null);

  // Wipeable soft atmospheric frost / mist / warmth veil
  useEffect(() => {
    if (!active) return;
    const canvas = veilRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = SEASON_INFO[season];
    let lastPos: [number, number] | null = null;
    let lastWidth = 0;
    let lastHeight = 0;

    const paintVeil = () => {
      if (window.innerWidth === lastWidth && window.innerHeight === lastHeight) return;
      lastWidth = canvas.width = window.innerWidth;
      lastHeight = canvas.height = window.innerHeight;
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = isDark ? palette.veilDark : palette.veilLight;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const count = Math.floor((canvas.width * canvas.height) / 1800);
      for (let i = 0; i < count; i++) {
        ctx.fillStyle = Math.random() < 0.5 ? palette.dot1 : palette.dot2;
        ctx.beginPath();
        ctx.arc(
          Math.random() * canvas.width,
          Math.random() * canvas.height,
          0.6 + Math.random() * 1.9,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }
      lastPos = null;
    };

    const wipeAt = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const q: [number, number] = [
        (clientX - rect.left) * (canvas.width / rect.width),
        (clientY - rect.top) * (canvas.height / rect.height),
      ];
      ctx.save();
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = '#000';
      ctx.lineCap = 'round';
      ctx.lineWidth = 104;
      ctx.shadowBlur = 28;
      ctx.shadowColor = '#000';
      ctx.beginPath();
      ctx.moveTo(lastPos ? lastPos[0] : q[0], lastPos ? lastPos[1] : q[1]);
      ctx.lineTo(q[0] + 0.1, q[1]);
      ctx.stroke();
      ctx.restore();
      lastPos = q;
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') wipeAt(e.clientX, e.clientY);
    };
    const handleTouchStart = (e: TouchEvent) => {
      lastPos = null;
      const t = e.touches[0];
      if (t) wipeAt(t.clientX, t.clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) wipeAt(t.clientX, t.clientY);
    };
    const handleLeave = () => {
      lastPos = null;
    };

    paintVeil();
    window.addEventListener('resize', paintVeil);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.documentElement.addEventListener('pointerleave', handleLeave);

    return () => {
      window.removeEventListener('resize', paintVeil);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      document.documentElement.removeEventListener('pointerleave', handleLeave);
    };
  }, [season, active, isDark]);

  // Layered depth animation (snowflakes, rotating petals, slanted rain + ripples)
  useEffect(() => {
    if (!active) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const canvas = fallRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = SEASON_INFO[season];
    const isMobile = window.innerWidth < 640;
    const count = isMobile ? 55 : 110;

    // Assign 3 depth planes (0 = far soft bokeh, 1 = mid, 2 = near fast)
    const particles = Array.from({ length: count }, (_, idx) => {
      const depth = idx % 3;
      const rBase = depth === 0 ? 1.1 : depth === 1 ? 2.0 : 3.2;
      return {
        x: Math.random(),
        y: Math.random(),
        r: rBase + Math.random() * 0.9,
        depth,
        speed:
          season === 'rain'
            ? 0.0048 + depth * 0.0038 + Math.random() * 0.0018
            : 0.00038 + depth * 0.00028 + Math.random() * 0.00018,
        drift: 10 + depth * 12,
        phase: Math.random() * Math.PI * 2,
      };
    });

    interface Ripple {
      x: number;
      age: number;
    }
    const ripples: Ripple[] = [];
    let rafId = 0;

    const frame = (t: number) => {
      const w = (canvas.width = canvas.clientWidth);
      const h = (canvas.height = canvas.clientHeight);
      ctx.clearRect(0, 0, w, h);

      for (const p of particles) {
        const nextY = p.y + p.speed;
        if (season === 'rain' && nextY >= 1 && p.depth === 2 && ripples.length < 18) {
          ripples.push({ x: p.x * w, age: 0 });
        }
        p.y = nextY % 1;
        const x =
          p.x * w + (season === 'rain' ? -p.y * 28 : Math.sin(t / 1100 + p.phase) * p.drift);
        const y = p.y * h;

        const alpha = p.depth === 0 ? 0.35 : p.depth === 1 ? 0.68 : 0.92;
        ctx.globalAlpha = alpha;

        if (season === 'rain') {
          ctx.strokeStyle = p.depth === 0 ? palette.particleSoft : palette.particle;
          ctx.lineWidth = p.depth === 0 ? 0.9 : p.depth === 1 ? 1.25 : 1.65;
          const len = 10 + p.r * 5.5;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 3.2, y + len);
          ctx.stroke();
        } else if (season === 'summer') {
          ctx.fillStyle = p.depth === 0 ? palette.particleSoft : palette.particle;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(Math.sin(t / 900 + p.phase) * 0.9 + t / 1800 + p.phase);
          ctx.beginPath();
          ctx.ellipse(0, 0, p.r * 2.1, p.r * 0.95, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        } else {
          ctx.fillStyle = p.depth === 0 ? palette.particleSoft : palette.particle;
          ctx.beginPath();
          ctx.arc(x, y, p.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Subtle monsoon bottom ripples
      if (season === 'rain' && ripples.length > 0) {
        ctx.globalAlpha = 1;
        for (let i = ripples.length - 1; i >= 0; i--) {
          const rp = ripples[i];
          rp.age += 0.032;
          if (rp.age >= 1) {
            ripples.splice(i, 1);
            continue;
          }
          ctx.strokeStyle = palette.particle;
          ctx.globalAlpha = (1 - rp.age) * 0.45;
          ctx.lineWidth = 1.1;
          ctx.beginPath();
          ctx.ellipse(rp.x, h - 8, 4 + rp.age * 24, 1.5 + rp.age * 5, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [season, active, isDark]);

  const meta = SEASON_INFO[season];

  return (
    <>
      {active && (
        <>
          <canvas
            ref={veilRef}
            aria-hidden="true"
            className="fixed inset-0 w-full h-full pointer-events-none z-20"
          />
          <canvas
            ref={fallRef}
            aria-hidden="true"
            className="fixed inset-0 w-full h-full pointer-events-none z-20"
          />
        </>
      )}

      {/* Sleek floating bottom-center seasonal bar */}
      <div className="fixed left-1/2 bottom-4 sm:bottom-6 -translate-x-1/2 z-30 flex items-center gap-0.5 p-1 rounded-full border border-[var(--line-strong)] bg-[var(--surface)]/86 backdrop-blur-md shadow-[0_8px_28px_-10px_rgba(0,0,0,0.22)]">
        <button
          type="button"
          onClick={() => onSelectChoice('auto')}
          title={`Auto-detect by calendar (${SEASON_INFO[detectCalendarSeason()].name})`}
          className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
            active && choice === 'auto'
              ? 'bg-[var(--accent)] text-white dark:text-[#060b16]'
              : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Auto</span>
        </button>

        {(
          [
            { id: 'snow', icon: Snowflake, label: 'Snow' },
            { id: 'summer', icon: SunMedium, label: 'Petals' },
            { id: 'rain', icon: CloudRain, label: 'Rain' },
          ] as const
        ).map(({ id, icon: Icon, label }) => {
          const isSelected = active && choice === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectChoice(id)}
              aria-label={`Preview ${label.toLowerCase()} season`}
              title={label}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-[var(--accent)] text-white dark:text-[#060b16]'
                  : 'text-[var(--ink-soft)] hover:text-[var(--ink)]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span className="hidden md:inline">{label}</span>
            </button>
          );
        })}

        <span className="w-px h-4 bg-[var(--line)] mx-1" aria-hidden="true" />

        <button
          type="button"
          onClick={onToggleActive}
          aria-label={active ? meta.clearLabel : 'Show seasonal effect'}
          title={active ? meta.clearLabel : 'Show seasonal effect'}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] transition-colors cursor-pointer whitespace-nowrap"
        >
          {active ? (
            <>
              <EyeOff className="w-3.5 h-3.5" />
              <span>Clear</span>
            </>
          ) : (
            <>
              <Eye className="w-3.5 h-3.5" />
              <span>Show</span>
            </>
          )}
        </button>
      </div>
    </>
  );
}
