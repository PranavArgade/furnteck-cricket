import React from 'react';

const SIZE_MAP = {
  xs: 'h-6 w-6 rounded-md text-[9px]',
  sm: 'h-8 w-8 rounded-lg text-[10px]',
  md: 'h-10 w-10 rounded-xl text-xs',
  lg: 'h-12 w-12 rounded-xl text-sm',
  xl: 'h-14 w-14 rounded-2xl text-sm',
};

export default function TeamLogo({ team, fallbackText = 'TBD', size = 'md', className = '' }) {
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;

  if (team?.logo) {
    return (
      <div
        className={`relative shrink-0 overflow-hidden border border-slate-200 bg-slate-900 shadow-xs ${sizeClass} ${className}`}
      >
        <img
          src={team.logo}
          alt={`${team.name} logo`}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={`flex shrink-0 items-center justify-center font-display font-black text-white shadow-xs ${sizeClass} ${className}`}
      style={{ backgroundColor: team?.color || '#f97316' }}
    >
      {team?.shortName || fallbackText.slice(0, 3).toUpperCase()}
    </div>
  );
}
