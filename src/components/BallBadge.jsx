import React from 'react';

export default function BallBadge({ ball, size = 'md' }) {
  const sizeClass =
    size === 'sm'
      ? 'min-w-[30px] h-[30px] px-1.5 text-[11px]'
      : 'min-w-[36px] h-[36px] px-2 text-xs';

  const type = ball?.badgeType || 'run';
  let colorClass = 'border-white/15 bg-white/10 text-slate-100';

  if (type === 'wicket') {
    colorClass = 'border-red-400/70 bg-red-500 text-white shadow-md shadow-red-500/30';
  } else if (type === 'six') {
    colorClass =
      'border-yellow-300 bg-gradient-to-br from-yellow-300 to-amber-500 text-[#0a1628] shadow-md shadow-yellow-500/30';
  } else if (type === 'four') {
    colorClass = 'border-sky-400/70 bg-sky-500/25 text-sky-200';
  } else if (type === 'extra') {
    colorClass = 'border-amber-400/50 bg-amber-500/20 text-amber-200';
  } else if (type === 'dot') {
    colorClass = 'border-white/10 bg-slate-800/80 text-slate-400';
  }

  return (
    <span
      className={`inline-flex shrink-0 items-center justify-center rounded-full border font-display font-bold ${sizeClass} ${colorClass}`}
      title={`${ball.overDisplay ? `Over ${ball.overDisplay}: ` : ''}${ball.label}`}
    >
      {ball.label}
    </span>
  );
}
