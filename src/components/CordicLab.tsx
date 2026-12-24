import { useEffect, useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Pause, Play, RotateCcw, StepForward } from 'lucide-react';

interface IterationRow {
  i: number;
  dir: 1 | -1;
  alphaDeg: number;
  x: number;
  y: number;
  zDeg: number;
  angleDeg: number;
}

const ANGLE_PRESETS = [-60, -37, 0, 30, 37, 45, 60];

export function CordicLab() {
  const [targetDeg, setTargetDeg] = useState(37);
  const [steps, setSteps] = useState(8);
  const [playing, setPlaying] = useState(false);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setSteps((prev) => {
        if (prev >= 16) {
          setPlaying(false);
          return 16;
        }
        return prev + 1;
      });
    }, 340);
    return () => window.clearInterval(id);
  }, [playing]);

  const sim = useMemo(() => {
    let gainInv = 1;
    for (let i = 0; i < steps; i++) {
      gainInv /= Math.hypot(1, Math.pow(2, -i));
    }

    let x = gainInv;
    let y = 0;
    let z = (targetDeg * Math.PI) / 180;
    const rows: IterationRow[] = [];

    for (let i = 0; i < steps; i++) {
      const dir: 1 | -1 = z >= 0 ? 1 : -1;
      const shift = Math.pow(2, -i);
      const nextX = x - dir * y * shift;
      const nextY = y + dir * x * shift;
      const alphaRad = Math.atan(shift);
      x = nextX;
      y = nextY;
      z -= dir * alphaRad;

      rows.push({
        i,
        dir,
        alphaDeg: (alphaRad * 180) / Math.PI,
        x,
        y,
        zDeg: (z * 180) / Math.PI,
        angleDeg: (Math.atan2(y, x) * 180) / Math.PI,
      });
    }

    const exactRad = (targetDeg * Math.PI) / 180;
    const exactCos = Math.cos(exactRad);
    const exactSin = Math.sin(exactRad);

    return {
      rows,
      cos: x,
      sin: y,
      exactCos,
      exactSin,
      cosErr: Math.abs(x - exactCos),
      sinErr: Math.abs(y - exactSin),
      gain: 1 / gainInv,
      gainInv,
    };
  }, [targetDeg, steps]);

  const togglePlay = () => {
    if (playing) {
      setPlaying(false);
    } else {
      if (steps >= 16) setSteps(1);
      setPlaying(true);
    }
  };

  const radius = 104;
  const exactRad = (targetDeg * Math.PI) / 180;
  const ex = radius * Math.cos(exactRad);
  const ey = -radius * Math.sin(exactRad);

  const finalRow = sim.rows[sim.rows.length - 1];
  const fx = finalRow ? (finalRow.x / Math.hypot(finalRow.x, finalRow.y)) * radius : radius;
  const fy = finalRow ? (-finalRow.y / Math.hypot(finalRow.x, finalRow.y)) * radius : 0;

  return (
    <div className="rounded-2xl border border-[var(--line)] bg-[var(--surface)] overflow-hidden">
      <div className="grid lg:grid-cols-12">
        {/* Interactive Diagram */}
        <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between bg-[var(--surface-subtle)]/45 border-b lg:border-b-0 lg:border-r border-[var(--line)]">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-lg font-semibold text-[var(--ink)]">
                CORDIC rotation simulator
              </h3>
              <p className="text-sm text-[var(--ink-soft)] mt-0.5">
                Each step rotates by ±arctan(2⁻ⁱ) using only shifts and additions.
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={togglePlay}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-[var(--accent)] text-white dark:text-[#070d19] hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
              >
                {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                {playing ? 'Pause' : 'Animate'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setSteps((s) => (s < 16 ? s + 1 : 1));
                }}
                aria-label="Step forward one iteration"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                title="Step iteration"
              >
                <StepForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setPlaying(false);
                  setTargetDeg(37);
                  setSteps(8);
                }}
                aria-label="Reset simulator"
                className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[var(--line-strong)] bg-[var(--surface)] text-[var(--ink)] hover:border-[var(--accent)] transition-colors cursor-pointer"
                title="Reset"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="flex items-center justify-center py-2">
            <svg
              viewBox="-26 -128 170 256"
              className="w-full max-w-[340px] max-h-[290px]"
              role="img"
              aria-label={`Unit circle showing ${steps} CORDIC iterations approaching ${targetDeg} degrees`}
            >
              {/* Unit semicircle */}
              <path
                d={`M 0 ${-radius} A ${radius} ${radius} 0 0 1 0 ${radius}`}
                fill="none"
                stroke="var(--line-strong)"
                strokeWidth="1.25"
              />
              {/* Reference axes */}
              <line x1="-14" y1="0" x2={radius + 18} y2="0" stroke="var(--line-strong)" strokeWidth="1" />
              <line x1="0" y1={-radius - 14} x2="0" y2={radius + 14} stroke="var(--line-strong)" strokeWidth="1" />

              {/* Cos and Sin projections */}
              <line
                x1={fx}
                y1={0}
                x2={fx}
                y2={fy}
                stroke="var(--copper)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                opacity="0.85"
              />
              <line
                x1={0}
                y1={fy}
                x2={fx}
                y2={fy}
                stroke="var(--copper)"
                strokeWidth="1.2"
                strokeDasharray="3 3"
                opacity="0.85"
              />

              {/* Exact target angle dashed line */}
              <line
                x1="0"
                y1="0"
                x2={ex}
                y2={ey}
                stroke="var(--ink-soft)"
                strokeWidth="1.4"
                strokeDasharray="4 4"
              />
              <circle cx={ex} cy={ey} r="3" fill="none" stroke="var(--ink-soft)" strokeWidth="1.4" />

              {/* Intermediate iteration trails */}
              {sim.rows.map((r, idx) => {
                const len = Math.hypot(r.x, r.y);
                const vx = (r.x / len) * radius;
                const vy = (-r.y / len) * radius;
                const isLast = idx === sim.rows.length - 1;
                return (
                  <g key={r.i}>
                    <line
                      x1="0"
                      y1="0"
                      x2={vx}
                      y2={vy}
                      stroke={isLast ? 'var(--accent)' : 'var(--accent)'}
                      strokeWidth={isLast ? 2.6 : 1.1}
                      strokeOpacity={isLast ? 1 : 0.16 + 0.44 * ((idx + 1) / sim.rows.length)}
                      strokeLinecap="round"
                    />
                    {isLast && (
                      <circle
                        cx={vx}
                        cy={vy}
                        r="4.2"
                        fill="var(--accent)"
                        stroke="var(--surface)"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                );
              })}

              {/* Labels */}
              <text x={radius + 22} y="4" fontSize="9.5" fill="var(--ink-soft)" fontFamily="IBM Plex Mono, monospace">
                cos
              </text>
              <text x="5" y={-radius - 6} fontSize="9.5" fill="var(--ink-soft)" fontFamily="IBM Plex Mono, monospace">
                sin
              </text>
              <circle cx="0" cy="0" r="2.5" fill="var(--ink)" />
            </svg>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-[var(--ink-soft)] mt-2">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0.5 bg-[var(--accent)] inline-block" />
              CORDIC vector (step {steps})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0 border-t border-dashed border-[var(--ink-soft)] inline-block" />
              Exact angle ({targetDeg}°)
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-3.5 h-0 border-t border-dashed border-[var(--copper)] inline-block" />
              cos / sin projections
            </span>
          </div>
        </div>

        {/* Controls and live readouts */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-5">
            {/* Target Angle */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="cordic-angle" className="text-sm font-medium text-[var(--ink)]">
                  Target angle
                </label>
                <span className="text-sm font-mono font-medium text-[var(--accent)] tabular-nums">
                  {targetDeg}°
                </span>
              </div>
              <input
                id="cordic-angle"
                type="range"
                min="-90"
                max="90"
                value={targetDeg}
                onChange={(e) => {
                  setPlaying(false);
                  setTargetDeg(Number(e.target.value));
                }}
                className="precision-slider w-full"
              />
              <div className="flex flex-wrap gap-1.5 mt-3">
                {ANGLE_PRESETS.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setPlaying(false);
                      setTargetDeg(preset);
                    }}
                    className={`px-2 py-1 rounded text-xs font-mono tabular-nums border transition-colors cursor-pointer ${
                      targetDeg === preset
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)] font-medium'
                        : 'border-[var(--line)] text-[var(--ink-soft)] hover:text-[var(--ink)] hover:border-[var(--line-strong)]'
                    }`}
                  >
                    {preset}°
                  </button>
                ))}
              </div>
            </div>

            {/* Steps */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="cordic-steps" className="text-sm font-medium text-[var(--ink)]">
                  Iterations
                </label>
                <span className="text-sm font-mono font-medium text-[var(--accent)] tabular-nums">
                  {steps} / 16
                </span>
              </div>
              <input
                id="cordic-steps"
                type="range"
                min="1"
                max="16"
                value={steps}
                onChange={(e) => {
                  setPlaying(false);
                  setSteps(Number(e.target.value));
                }}
                className="precision-slider w-full"
              />
            </div>
          </div>

          {/* Live tabular output comparison */}
          <div className="border-t border-[var(--line)] pt-5 space-y-3" role="status" aria-live="polite">
            <div className="grid grid-cols-3 text-xs text-[var(--ink-soft)] pb-1 border-b border-[var(--line)]">
              <span>Function</span>
              <span className="text-right">CORDIC</span>
              <span className="text-right">Exact</span>
            </div>
            <div className="grid grid-cols-3 items-baseline text-sm">
              <span className="font-mono text-[var(--ink-soft)]">cos({targetDeg}°)</span>
              <span className="text-right font-mono font-medium text-[var(--ink)] tabular-nums">
                {sim.cos.toFixed(6)}
              </span>
              <span className="text-right font-mono text-[var(--ink-soft)] tabular-nums">
                {sim.exactCos.toFixed(6)}
              </span>
            </div>
            <div className="grid grid-cols-3 items-baseline text-sm">
              <span className="font-mono text-[var(--ink-soft)]">sin({targetDeg}°)</span>
              <span className="text-right font-mono font-medium text-[var(--ink)] tabular-nums">
                {sim.sin.toFixed(6)}
              </span>
              <span className="text-right font-mono text-[var(--ink-soft)] tabular-nums">
                {sim.exactSin.toFixed(6)}
              </span>
            </div>

            <div className="pt-3 border-t border-[var(--line)] grid grid-cols-2 gap-3 text-xs">
              <div>
                <div className="text-[var(--ink-soft)]">Max absolute error</div>
                <div className="font-mono font-medium text-[var(--copper)] tabular-nums mt-0.5">
                  {Math.max(sim.cosErr, sim.sinErr).toExponential(2)}
                </div>
              </div>
              <div>
                <div className="text-[var(--ink-soft)]">Gain factor Kₙ</div>
                <div className="font-mono font-medium text-[var(--ink)] tabular-nums mt-0.5">
                  {sim.gain.toFixed(5)} (1/Kₙ {sim.gainInv.toFixed(5)})
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible shift-add iteration table */}
      <div className="border-t border-[var(--line)]">
        <button
          type="button"
          onClick={() => setShowTable((prev) => !prev)}
          className="w-full px-6 py-3 flex items-center justify-between text-xs font-medium text-[var(--ink-soft)] hover:text-[var(--ink)] hover:bg-[var(--surface-subtle)]/50 transition-colors cursor-pointer"
        >
          <span>Inspect stage-by-stage iteration trace ({steps} rows)</span>
          {showTable ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>

        {showTable && (
          <div className="overflow-x-auto border-t border-[var(--line)] bg-[var(--surface-subtle)]/30">
            <table className="w-full text-xs font-mono tabular-nums text-left min-w-[540px]">
              <thead className="text-[var(--ink-soft)] border-b border-[var(--line)]">
                <tr>
                  <th className="py-2.5 px-4 font-medium">i</th>
                  <th className="py-2.5 px-4 font-medium">dᵢ</th>
                  <th className="py-2.5 px-4 font-medium">arctan(2⁻ⁱ)</th>
                  <th className="py-2.5 px-4 font-medium text-right">Residual zᵢ</th>
                  <th className="py-2.5 px-4 font-medium text-right">xᵢ</th>
                  <th className="py-2.5 px-4 font-medium text-right">yᵢ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--line)]">
                {sim.rows.map((r) => (
                  <tr key={r.i} className="hover:bg-[var(--surface-subtle)]/60">
                    <td className="py-2 px-4 text-[var(--ink-soft)]">{r.i}</td>
                    <td className="py-2 px-4 text-[var(--copper)] font-medium">
                      {r.dir > 0 ? '+1' : '−1'}
                    </td>
                    <td className="py-2 px-4 text-[var(--ink)]">{r.alphaDeg.toFixed(4)}°</td>
                    <td className="py-2 px-4 text-right text-[var(--ink-soft)]">
                      {r.zDeg >= 0 ? '+' : ''}
                      {r.zDeg.toFixed(4)}°
                    </td>
                    <td className="py-2 px-4 text-right text-[var(--ink)]">{r.x.toFixed(5)}</td>
                    <td className="py-2 px-4 text-right text-[var(--ink)]">{r.y.toFixed(5)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
