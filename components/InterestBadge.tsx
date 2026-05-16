'use client';

import { Interest } from '@/types';
import { clsx } from 'clsx';

interface InterestBadgeProps {
  interest: Interest;
  size?: 'sm' | 'md' | 'lg';
  selected?: boolean;
  onClick?: () => void;
  showEmoji?: boolean;
}

export default function InterestBadge({
  interest,
  size = 'md',
  selected = false,
  onClick,
  showEmoji = true,
}: InterestBadgeProps) {
  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs gap-1',
    md: 'px-3 py-1 text-sm gap-1.5',
    lg: 'px-4 py-2 text-base gap-2',
  };

  return (
    <button
      onClick={onClick}
      disabled={!onClick}
      className={clsx(
        'inline-flex items-center rounded-full font-medium transition-all duration-200',
        sizeClasses[size],
        selected
          ? `bg-gradient-to-r ${interest.color} text-white shadow-lg scale-105`
          : onClick
          ? `bg-mesh-card border border-mesh-border text-mesh-muted hover:border-mesh-violet hover:text-mesh-text`
          : `bg-gradient-to-r ${interest.color} text-white opacity-90`,
        !onClick && 'cursor-default',
      )}
    >
      {showEmoji && <span>{interest.emoji}</span>}
      <span>{interest.name}</span>
    </button>
  );
}
