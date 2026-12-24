import katex from 'katex';
import { useMemo } from 'react';

interface MathTextProps {
  text: string;
  className?: string;
}

/**
 * Safely renders prose containing inline KaTeX delimiters \(...\)
 */
export function MathText({ text, className }: MathTextProps) {
  const parts = useMemo(() => {
    const regex = /\\\(([\s\S]*?)\\\)/g;
    const segments: Array<{ kind: 'text' | 'math'; value: string }> = [];
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        segments.push({ kind: 'text', value: text.slice(lastIndex, match.index) });
      }
      segments.push({ kind: 'math', value: match[1] });
      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      segments.push({ kind: 'text', value: text.slice(lastIndex) });
    }
    return segments;
  }, [text]);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.kind === 'text') {
          return <span key={idx}>{part.value}</span>;
        }
        const html = katex.renderToString(part.value, {
          displayMode: false,
          throwOnError: false,
          strict: false,
        });
        return (
          <span
            key={idx}
            className="inline-block align-baseline mx-[0.06em]"
            dangerouslySetInnerHTML={{ __html: html }}
          />
        );
      })}
    </span>
  );
}

interface MathBlockProps {
  tex: string;
  className?: string;
}

/**
 * Renders a crisp, horizontally scrollable display equation using bundled KaTeX
 */
export function MathBlock({ tex, className = '' }: MathBlockProps) {
  const html = useMemo(
    () =>
      katex.renderToString(tex, {
        displayMode: true,
        throwOnError: false,
        strict: false,
      }),
    [tex]
  );

  return (
    <div
      className={`overflow-x-auto overflow-y-hidden py-1 text-[var(--ink)] ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
