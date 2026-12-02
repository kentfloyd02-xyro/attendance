import React, { useRef, useState } from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: Array<string | undefined | null | false>) {
  return twMerge(clsx(inputs));
}

interface SpotlightCardProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactNode;
  className?: string;
  spotlightColor?: string;
}

/**
 * Luxury glassmorphic card with a dual-layer cursor-following radial spotlight:
 * 1. Luminous cursor-tracked border ring (clearly visible in both Light & Dark mode)
 * 2. Smooth contained inner radial sheen
 * Automatically disables pointer tracking on touch devices.
 */
export const SpotlightCard: React.FC<SpotlightCardProps> = ({
  children,
  className,
  spotlightColor,
  onPointerMove,
  onPointerEnter,
  onPointerLeave,
  ...rest
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [opacity, setOpacity] = useState(0);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'touch') return;
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    el.style.setProperty('--spot-x', `${x}px`);
    el.style.setProperty('--spot-y', `${y}px`);
    if (opacity !== 1) setOpacity(1);
    onPointerMove?.(e);
  };

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'touch') {
      setOpacity(1);
    }
    onPointerEnter?.(e);
  };

  const handlePointerLeave = (e: React.PointerEvent<HTMLDivElement>) => {
    setOpacity(0);
    onPointerLeave?.(e);
  };

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      onPointerEnter={handlePointerEnter}
      onPointerLeave={handlePointerLeave}
      className={cn(
        'glass-panel relative overflow-hidden rounded-2xl transition-all duration-300 hover:-translate-y-0.5',
        className
      )}
      {...rest}
    >
      {/* Inner radial spotlight sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity,
          background: spotlightColor
            ? `radial-gradient(340px circle at var(--spot-x, 50%) var(--spot-y, 50%), ${spotlightColor}, transparent 72%)`
            : `radial-gradient(340px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spotlight-inner), var(--spotlight-inner-secondary) 40%, transparent 72%)`,
        }}
      />

      {/* Cursor-following luminous border ring */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-2xl p-[1.5px] transition-opacity duration-300"
        style={{
          opacity,
          background: `radial-gradient(240px circle at var(--spot-x, 50%) var(--spot-y, 50%), var(--spotlight-border), var(--spotlight-border-secondary) 45%, transparent 75%)`,
          WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
          WebkitMaskComposite: 'xor',
          maskComposite: 'exclude',
        }}
      />

      <div className="relative z-10">{children}</div>
    </div>
  );
};
