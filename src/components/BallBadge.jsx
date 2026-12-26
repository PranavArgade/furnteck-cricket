import React from 'react';

export default function BallBadge({ ball, size = 'md' }) {
  const sizeClass =
    size === 'sm'
      ? 'min-w-[30px] h-[30px] px-1.5 text-[11px]'
      : 'min-w-[36px] h-[36px] px-2 text-xs';

  const type = ball?.badgeType || 'run';
  let colorClass = 'border-slate-200 bg-white text-slate-800 shadow-2xs';

  if (type === 'wicket') {
    colorClass = 'border-red-600 bg-red-600 text-white shadow-sm shadow-red-500/30';
  } else if (type === 'six') {
    colorClass =
      'border-orange-600 bg-gradient-to-br from-orange-500 to-orange-600 text-white shadow-sm shadow-orange-500/30';
  } else if (type === 'four') {
    colorClass = 'border-sky-300 bg-sky-50 text-sky-700';
  } else if (type === 'extra') {
    colorClass = 'border-amber-300 bg-amber-50 text-amber-800';
  } else if (type === 'dot') {
    colorClass = 'border-slate-200 bg-slate-100 text-slate-500';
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
