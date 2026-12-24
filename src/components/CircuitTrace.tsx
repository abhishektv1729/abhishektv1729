import { useEffect, useState } from 'react';

interface TraceSection {
  id: string;
  label: string;
  symbolPath: string;
}

const TRACE_SECTIONS: TraceSection[] = [
  {
    id: 'about',
    label: 'Capacitor — About',
    symbolPath: 'M2 12h7M9 5v14M15 5v14M15 12h7',
  },
  {
    id: 'research',
    label: 'Resistor — Research',
    symbolPath: 'M1 12h4l2-5 3 10 3-10 3 10 2-5h5',
  },
  {
    id: 'projects',
    label: 'IC Chip — Projects',
    symbolPath: 'M7 5h10v14H7zM2 8h5M2 16h5M17 8h5M17 16h5',
  },
  {
    id: 'cordic',
    label: 'Diode — CORDIC Lab',
    symbolPath: 'M2 12h6M8 6v12l8-6zM16 6v12M16 12h6',
  },
  {
    id: 'skills',
    label: 'Inductor — Skills',
    symbolPath: 'M2 14h2a3 3 0 0 1 6 0a3 3 0 0 1 6 0a3 3 0 0 1 4 0h2',
  },
  {
    id: 'notes',
    label: 'LED — Notes',
    symbolPath: 'M2 15h6M8 9v12l8-6zM16 9v12M16 15h6M13 8l5-5M15 3h3v3',
  },
  {
    id: 'contact',
    label: 'Ground — Contact',
    symbolPath: 'M12 3v9M4 12h16M7 16h10M10 20h4',
  },
];

interface CircuitTraceProps {
  containerRef: React.RefObject<HTMLElement | null>;
}

/**
 * Progressive copper PCB trace rail that illuminates schematic symbols
 * as the reader scrolls through each section of the portfolio.
 */
export function CircuitTrace({ containerRef }: CircuitTraceProps) {
  const [reachPx, setReachPx] = useState(0);
  const [nodeYs, setNodeYs] = useState<number[]>([]);

  useEffect(() => {
    const update = () => {
      const main = containerRef.current;
      if (!main) return;

      const mainRect = main.getBoundingClientRect();
      const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 8;
      const reach = atBottom
        ? main.offsetHeight
        : Math.max(0, Math.min(main.offsetHeight, window.innerHeight * 0.62 - mainRect.top));

      setReachPx(reach);

      const ys = TRACE_SECTIONS.map((s) => {
        const el = document.getElementById(s.id);
        if (!el) return -1;
        const r = el.getBoundingClientRect();
        return r.top - mainRect.top + 18;
      });
      setNodeYs(ys);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    const observer = new ResizeObserver(update);
    if (containerRef.current) observer.observe(containerRef.current);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      observer.disconnect();
    };
  }, [containerRef]);

  return (
    <div
      className="hidden md:block absolute left-3 lg:left-5 top-0 bottom-0 w-[2px] bg-[var(--line)] pointer-events-none select-none"
      aria-hidden="true"
    >
      {/* Active copper trace fill */}
      <div
        className="w-full transition-[height] duration-75 ease-out"
        style={{
          height: `${reachPx}px`,
          backgroundColor: 'var(--copper)',
          boxShadow: '0 0 10px var(--copper-glow)',
        }}
      />

      {/* Schematic component nodes aligned to each section */}
      {TRACE_SECTIONS.map((sec, idx) => {
        const y = nodeYs[idx];
        if (y === undefined || y < 0) return null;
        const isOn = reachPx >= y;

        return (
          <div
            key={sec.id}
            style={{ top: `${y - 14}px` }}
            className={`absolute -left-[13px] w-7 h-7 rounded-md border flex items-center justify-center transition-colors duration-200 ${
              isOn
                ? 'bg-[var(--surface)] border-[var(--copper)] text-[var(--copper)] shadow-[0_0_12px_var(--copper-glow)]'
                : 'bg-[var(--bg)] border-[var(--line-strong)] text-[var(--ink-soft)]'
            }`}
            title={sec.label}
          >
            <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-current" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
              <path d={sec.symbolPath} />
            </svg>
          </div>
        );
      })}
    </div>
  );
}
