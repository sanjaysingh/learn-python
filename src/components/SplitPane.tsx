import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface SplitPaneProps {
  direction: 'horizontal' | 'vertical';
  initialRatio?: number;
  minRatio?: number;
  maxRatio?: number;
  first: ReactNode;
  second: ReactNode;
  className?: string;
}

export function SplitPane({
  direction,
  initialRatio = 0.44,
  minRatio = 0.22,
  maxRatio = 0.78,
  first,
  second,
  className = '',
}: SplitPaneProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [ratio, setRatio] = useState(initialRatio);
  const [dragging, setDragging] = useState(false);

  const handlePointerDown = useCallback((e: React.PointerEvent) => {
    e.preventDefault();
    setDragging(true);
  }, []);

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: PointerEvent) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (direction === 'horizontal') {
        const next = (e.clientX - rect.left) / rect.width;
        setRatio(Math.min(maxRatio, Math.max(minRatio, next)));
      } else {
        const next = (e.clientY - rect.top) / rect.height;
        setRatio(Math.min(maxRatio, Math.max(minRatio, next)));
      }
    };

    const handleUp = () => setDragging(false);

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragging, direction, minRatio, maxRatio]);

  const isHorizontal = direction === 'horizontal';

  return (
    <div
      ref={containerRef}
      className={`flex ${isHorizontal ? 'flex-row' : 'flex-col'} h-full w-full overflow-hidden ${className}`}
    >
      <div
        style={
          isHorizontal
            ? { width: `${ratio * 100}%` }
            : { height: `${ratio * 100}%` }
        }
        className="overflow-hidden min-w-0 min-h-0"
      >
        {first}
      </div>

      <div
        role="separator"
        aria-orientation={isHorizontal ? 'vertical' : 'horizontal'}
        onPointerDown={handlePointerDown}
        className={`shrink-0 transition-colors select-none relative group ${
          isHorizontal ? 'w-[5px] cursor-col-resize' : 'h-[5px] cursor-row-resize'
        }`}
        style={{
          backgroundColor: dragging ? 'var(--accent)' : 'var(--border)',
        }}
      >
        <div
          className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity ${
            dragging ? 'opacity-100' : ''
          }`}
          style={{ backgroundColor: 'var(--accent)' }}
        />
      </div>

      <div className="flex-1 overflow-hidden min-w-0 min-h-0">{second}</div>
    </div>
  );
}
