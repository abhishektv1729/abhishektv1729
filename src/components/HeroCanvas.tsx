import { useEffect, useMemo, useRef, useState } from 'react';
import type { Season } from './SeasonalOverlay';

type Mode = 'kgamma' | 'contour' | 'lattice';

const CANVAS_THEMES: Record<
  Season,
  {
    primary: string;
    primaryRgb: string;
    secondary: string;
    secondaryRgb: string;
    border: string;
    surfaceTint: string;
    buttonText: string;
  }
> = {
  snow: {
    primary: '#7ab3ff',
    primaryRgb: '122, 179, 255',
    secondary: '#e08d45',
    secondaryRgb: '224, 141, 69',
    border: 'rgba(122, 179, 255, 0.22)',
    surfaceTint: 'rgba(7, 17, 34, 0.72)',
    buttonText: '#071122',
  },
  summer: {
    primary: '#f5b84b',
    primaryRgb: '245, 184, 75',
    secondary: '#fb923c',
    secondaryRgb: '251, 146, 60',
    border: 'rgba(245, 184, 75, 0.24)',
    surfaceTint: 'rgba(20, 15, 9, 0.76)',
    buttonText: '#140f09',
  },
  rain: {
    primary: '#4fd1c5',
    primaryRgb: '79, 209, 197',
    secondary: '#e0964d',
    secondaryRgb: '224, 150, 77',
    border: 'rgba(79, 209, 197, 0.22)',
    surfaceTint: 'rgba(6, 20, 23, 0.74)',
    buttonText: '#061417',
  },
};

function gamma(z: number): number {
  const g = 7;
  const p = [
    0.99999999999980993,
    676.5203681218851,
    -1259.1392167224028,
    771.32342877765313,
    -176.61502916214059,
    12.507343278686905,
    -0.13857109526572012,
    9.9843695780195716e-6,
    1.5056327351493116e-7,
  ];
  if (z < 0.5) {
    return Math.PI / (Math.sin(Math.PI * z) * gamma(1 - z));
  }
  const zm = z - 1;
  let x = p[0];
  for (let i = 1; i < g + 2; i++) {
    x += p[i] / (zm + i);
  }
  const t = zm + g + 0.5;
  return Math.sqrt(2 * Math.PI) * Math.pow(t, zm + 0.5) * Math.exp(-t) * x;
}

function gammaK(x: number, k: number): number {
  return Math.pow(k, x / k - 1) * gamma(x / k);
}

function KGammaPlot({ k, season }: { k: number; season: Season }) {
  const palette = CANVAS_THEMES[season];
  const width = 460;
  const height = 270;
  const padL = 44;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const xMin = 0.25;
  const xMax = 4.25;
  const yMin = 0;
  const yMax = 8;

  const sx = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
  const sy = (y: number) =>
    padT + plotH - ((Math.min(y, yMax) - yMin) / (yMax - yMin)) * plotH;

  const { classicalPath, deformedPath, markerPts } = useMemo(() => {
    const steps = 120;
    const cPts: string[] = [];
    const dPts: string[] = [];
    for (let i = 0; i <= steps; i++) {
      const x = xMin + (i / steps) * (xMax - xMin);
      const cy = gamma(x);
      const dy = gammaK(x, k);
      cPts.push(`${i === 0 ? 'M' : 'L'}${sx(x).toFixed(2)},${sy(cy).toFixed(2)}`);
      dPts.push(`${i === 0 ? 'M' : 'L'}${sx(x).toFixed(2)},${sy(dy).toFixed(2)}`);
    }
    const markers = [1, 2, 3, 4]
      .map((x) => ({ x, y: gammaK(x, k) }))
      .filter((pt) => pt.y <= yMax);
    return {
      classicalPath: cPts.join(' '),
      deformedPath: dPts.join(' '),
      markerPts: markers,
    };
  }, [k]);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full"
      role="img"
      aria-label="Plot comparing classical Gamma(x) and k-Gamma(x)"
    >
      {[0, 2, 4, 6, 8].map((yVal) => (
        <g key={yVal}>
          <line
            x1={padL}
            y1={sy(yVal)}
            x2={width - padR}
            y2={sy(yVal)}
            stroke={`rgba(${palette.primaryRgb}, 0.13)`}
            strokeWidth={1}
          />
          <text
            x={padL - 8}
            y={sy(yVal) + 4}
            textAnchor="end"
            fill="rgba(235, 240, 248, 0.62)"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            {yVal}
          </text>
        </g>
      ))}
      {[1, 2, 3, 4].map((xVal) => (
        <g key={xVal}>
          <line
            x1={sx(xVal)}
            y1={padT}
            x2={sx(xVal)}
            y2={height - padB}
            stroke={`rgba(${palette.primaryRgb}, 0.08)`}
            strokeWidth={1}
          />
          <text
            x={sx(xVal)}
            y={height - 12}
            textAnchor="middle"
            fill="rgba(235, 240, 248, 0.62)"
            fontSize="11"
            fontFamily="IBM Plex Mono, monospace"
          >
            {xVal}
          </text>
        </g>
      ))}
      <line
        x1={padL}
        y1={padT}
        x2={padL}
        y2={height - padB}
        stroke={`rgba(${palette.primaryRgb}, 0.34)`}
      />
      <line
        x1={padL}
        y1={height - padB}
        x2={width - padR}
        y2={height - padB}
        stroke={`rgba(${palette.primaryRgb}, 0.34)`}
      />

      <path
        d={classicalPath}
        fill="none"
        stroke="rgba(235, 240, 248, 0.42)"
        strokeWidth={1.6}
        strokeDasharray="5 5"
      />
      <path
        d={deformedPath}
        fill="none"
        stroke={palette.primary}
        strokeWidth={2.6}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {markerPts.map((pt) => (
        <circle
          key={pt.x}
          cx={sx(pt.x)}
          cy={sy(pt.y)}
          r={4.2}
          fill={palette.secondary}
          stroke="#0c1524"
          strokeWidth={1.5}
        />
      ))}
      <g transform={`translate(${padL + 12}, ${padT + 14})`}>
        <line x1={0} y1={0} x2={20} y2={0} stroke={palette.primary} strokeWidth={2.5} />
        <text x={28} y={4} fill="#f1f5f9" fontSize="11" fontFamily="IBM Plex Mono, monospace">
          Γₖ(x), k = {k.toFixed(2)}
        </text>
        <line
          x1={0}
          y1={18}
          x2={20}
          y2={18}
          stroke="rgba(235, 240, 248, 0.46)"
          strokeWidth={1.6}
          strokeDasharray="4 4"
        />
        <text
          x={28}
          y={22}
          fill="rgba(235, 240, 248, 0.72)"
          fontSize="11"
          fontFamily="IBM Plex Mono, monospace"
        >
          Γ(x), k = 1.00
        </text>
      </g>
    </svg>
  );
}

function ContourDiagram({ season }: { season: Season }) {
  const palette = CANVAS_THEMES[season];
  const width = 460;
  const height = 270;
  const originX = 115;
  const originY = height / 2;
  const unit = 64;
  const contourX = originX - 24;
  const poles = [0, 1, 2, 3, 4];
  const markerId = `arrow-${season}`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-full"
      role="img"
      aria-label="Mellin-Barnes contour diagram in the complex plane"
    >
      <defs>
        <marker
          id={markerId}
          viewBox="0 0 10 10"
          refX="7"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 0 1 L 8 5 L 0 9 z" fill={palette.primary} />
        </marker>
      </defs>
      <line
        x1={28}
        y1={originY}
        x2={width - 24}
        y2={originY}
        stroke={`rgba(${palette.primaryRgb}, 0.28)`}
      />
      <line
        x1={originX}
        y1={24}
        x2={originX}
        y2={height - 24}
        stroke={`rgba(${palette.primaryRgb}, 0.28)`}
      />
      <text
        x={width - 28}
        y={originY - 10}
        textAnchor="end"
        fill="rgba(235, 240, 248, 0.65)"
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        Re(s)
      </text>
      <text
        x={originX + 10}
        y={34}
        fill="rgba(235, 240, 248, 0.65)"
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        Im(s)
      </text>

      <path
        d={`M ${contourX} ${originY - 102} A 102 102 0 0 1 ${contourX} ${originY + 102}`}
        fill={`rgba(${palette.primaryRgb}, 0.06)`}
        stroke={`rgba(${palette.primaryRgb}, 0.36)`}
        strokeWidth={1.4}
        strokeDasharray="5 5"
      />
      <line
        x1={contourX}
        y1={originY + 102}
        x2={contourX}
        y2={originY - 102}
        stroke={palette.primary}
        strokeWidth={2.4}
      />
      <line
        x1={contourX}
        y1={originY + 40}
        x2={contourX}
        y2={originY - 40}
        stroke={palette.primary}
        strokeWidth={2.4}
        markerEnd={`url(#${markerId})`}
      />
      <text
        x={contourX - 10}
        y={originY - 82}
        textAnchor="end"
        fill={palette.primary}
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        c + i∞
      </text>
      <text
        x={contourX - 10}
        y={originY + 90}
        textAnchor="end"
        fill={palette.primary}
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        c − i∞
      </text>

      {poles.map((n) => {
        const px = originX + n * unit;
        if (px > width - 36) return null;
        return (
          <g key={n}>
            <circle
              cx={px}
              cy={originY}
              r={10}
              fill="none"
              stroke={`rgba(${palette.secondaryRgb}, 0.45)`}
              strokeWidth={1.3}
              strokeDasharray="3 2"
            />
            <circle cx={px} cy={originY} r={4} fill={palette.secondary} />
            <text
              x={px}
              y={originY + 26}
              textAnchor="middle"
              fill="rgba(241, 245, 249, 0.85)"
              fontSize="11"
              fontFamily="IBM Plex Mono, monospace"
            >
              {n}
            </text>
          </g>
        );
      })}
      <text
        x={originX + 12}
        y={height - 20}
        fill={palette.secondary}
        fontSize="11"
        fontFamily="IBM Plex Mono, monospace"
      >
        Poles of Γ(−s) at s = n ∈ ℕ₀
      </text>
      <circle cx={contourX} cy={originY} r={4.5} fill={palette.primary}>
        <animate
          attributeName="cy"
          values={`${originY + 92};${originY - 92};${originY + 92}`}
          dur="7s"
          repeatCount="indefinite"
        />
      </circle>
    </svg>
  );
}

function LatticeCanvas({ season }: { season: Season }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = CANVAS_THEMES[season];
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const points = Array.from({ length: 38 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00045,
      vy: (Math.random() - 0.5) * 0.00045,
    }));

    let rafId = 0;
    const pointer = { x: -1, y: -1 };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) / rect.width;
      pointer.y = (e.clientY - rect.top) / rect.height;
    };
    const handleLeave = () => {
      pointer.x = -1;
      pointer.y = -1;
    };

    canvas.addEventListener('pointermove', handleMove);
    canvas.addEventListener('pointerleave', handleLeave);

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      points.forEach((p) => {
        if (!reduced) {
          p.x = (p.x + p.vx + 1) % 1;
          p.y = (p.y + p.vy + 1) % 1;
        }
      });

      for (let i = 0; i < points.length; i++) {
        const a = points[i];
        const ax = a.x * w;
        const ay = a.y * h;

        for (let j = i + 1; j < points.length; j++) {
          const b = points[j];
          const bx = b.x * w;
          const by = b.y * h;
          const dist = Math.hypot(ax - bx, ay - by);
          if (dist < 110) {
            ctx.strokeStyle = `rgba(${palette.primaryRgb}, ${(1 - dist / 110) * 0.36})`;
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }

        if (pointer.x >= 0) {
          const px = pointer.x * w;
          const py = pointer.y * h;
          const pdist = Math.hypot(ax - px, ay - py);
          if (pdist < 130) {
            ctx.strokeStyle = `rgba(${palette.secondaryRgb}, ${(1 - pdist / 130) * 0.6})`;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(px, py);
            ctx.stroke();
          }
        }

        ctx.fillStyle = i % 7 === 0 ? palette.secondary : palette.primary;
        ctx.beginPath();
        ctx.arc(ax, ay, i % 7 === 0 ? 2.6 : 2, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!reduced) {
        rafId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', handleMove);
      canvas.removeEventListener('pointerleave', handleLeave);
    };
  }, [season]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block cursor-crosshair"
      aria-hidden="true"
    />
  );
}

export function HeroCanvas({ season }: { season: Season }) {
  const [mode, setMode] = useState<Mode>('kgamma');
  const [k, setK] = useState(1.45);
  const palette = CANVAS_THEMES[season];

  const modes: Array<{ id: Mode; label: string }> = [
    { id: 'kgamma', label: 'k-Gamma' },
    { id: 'contour', label: 'Contour' },
    { id: 'lattice', label: 'Lattice' },
  ];

  return (
    <div
      className="blueprint-grid rounded-3xl flex flex-col justify-between overflow-hidden h-full min-h-[360px] shadow-[0_24px_60px_-28px_rgba(7,15,30,0.48)]"
      style={{ border: `1px solid ${palette.border}` }}
    >
      <div
        className="flex items-center justify-between gap-3 px-4 py-3"
        style={{ borderBottom: `1px solid ${palette.border}` }}
      >
        <div
          className="flex items-center gap-1 p-1 rounded-xl"
          style={{ backgroundColor: palette.surfaceTint }}
        >
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMode(m.id)}
              className="px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              style={
                mode === m.id
                  ? { backgroundColor: palette.primary, color: palette.buttonText }
                  : { color: 'rgba(226, 234, 246, 0.72)' }
              }
            >
              {m.label}
            </button>
          ))}
        </div>
        <span className="text-[11px] font-mono text-white/60 hidden sm:inline whitespace-nowrap">
          {mode === 'kgamma' && 'Γₖ(x) = k^(x/k−1) Γ(x/k)'}
          {mode === 'contour' && 'Mellin–Barnes'}
          {mode === 'lattice' && 'Node field'}
        </span>
      </div>

      <div className="flex-1 min-h-[250px] flex items-center justify-center p-3">
        {mode === 'kgamma' && <KGammaPlot k={k} season={season} />}
        {mode === 'contour' && <ContourDiagram season={season} />}
        {mode === 'lattice' && <LatticeCanvas season={season} />}
      </div>

      <div
        className="px-5 py-3.5 flex items-center justify-between gap-4 min-h-[52px]"
        style={{
          borderTop: `1px solid ${palette.border}`,
          backgroundColor: palette.surfaceTint,
        }}
      >
        {mode === 'kgamma' ? (
          <>
            <label
              htmlFor="hero-k-slider"
              className="text-xs font-mono text-white/80 whitespace-nowrap shrink-0"
            >
              Parameter k ={' '}
              <span className="tabular-nums" style={{ color: palette.secondary }}>
                {k.toFixed(2)}
              </span>
            </label>
            <input
              id="hero-k-slider"
              type="range"
              min="0.5"
              max="2.5"
              step="0.05"
              value={k}
              onChange={(e) => setK(parseFloat(e.target.value))}
              className="precision-slider flex-1 max-w-[200px]"
            />
          </>
        ) : mode === 'contour' ? (
          <p className="text-xs text-white/75">
            Closing right around the simple poles of Γ(−s) recovers the series term by term.
          </p>
        ) : (
          <p className="text-xs text-white/75">
            Move pointer across the field to connect nearby nodes with live signal traces.
          </p>
        )}
      </div>
    </div>
  );
}
