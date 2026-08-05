import React from 'react';
import { cn } from '@/lib/utils';

const COLORS = {
  energy: 'bg-cyan-500',
  hunger: 'bg-amber-500',
  happiness: 'bg-pink-500',
  health: 'bg-green-500',
  social: 'bg-purple-500',
};

export default function NeedBar({ label, value, icon: Icon }) {
  const v = Math.round(value ?? 0);
  const color = COLORS[label.toLowerCase()] || 'bg-slate-500';
  return (
    <div className="flex items-center gap-2">
      {Icon && <Icon className="w-4 h-4 text-gray-400 shrink-0" />}
      <div className="flex-1">
        <div className="flex justify-between text-[11px] text-gray-400 mb-0.5">
          <span className="capitalize">{label}</span>
          <span>{v}</span>
        </div>
        <div className="h-2 rounded-full bg-slate-700/60 overflow-hidden">
          <div className={cn('h-full rounded-full transition-all duration-500', color)} style={{ width: `${v}%` }} />
        </div>
      </div>
    </div>
  );
}