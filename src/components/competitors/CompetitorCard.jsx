import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { STAGE_META } from '@/lib/competitorEngine';

function DnaBar({ label, value, tone }) {
  const v = Math.round(value || 0);
  return (
    <div>
      <div className="flex justify-between text-[10px] text-gray-400 mb-0.5"><span>{label}</span><span className={tone}>{v}</span></div>
      <div className="h-1.5 bg-slate-900 rounded-full overflow-hidden"><div className={`h-full ${tone.replace('text-', 'bg-')} rounded-full`} style={{ width: `${Math.min(100, v)}%` }} /></div>
    </div>
  );
}

const STRATEGY_LABEL = {
  expansion: 'Expansion', innovation: 'Innovation', price_competition: 'Price War', premium: 'Premium', partnership: 'Partnership',
};
const CEO_LABEL = {
  aggressive_innovator: 'Aggressive Innovator', conservative: 'Conservative', expansionist: 'Expansionist', specialist: 'Specialist', cooperative: 'Cooperative',
};

export default function CompetitorCard({ competitor }) {
  const c = competitor;
  const stage = STAGE_META[c.lifecycle_stage] || STAGE_META.startup;
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-sm font-bold text-white truncate">{c.name}</p>
            <p className="text-xs text-gray-400">{c.industry} · {c.hq_district}</p>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full border border-purple-500/20 bg-slate-800/50 ${stage.color}`}>{stage.label}</span>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[10px]">
          <span className="px-2 py-0.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300">{STRATEGY_LABEL[c.strategy]}</span>
          <span className="px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300">{CEO_LABEL[c.ceo_style]}</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-700/40 text-gray-400">{(c.employees || 0).toLocaleString()} emp</span>
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-2">
          <DnaBar label="Market Share" value={c.market_share} tone="text-cyan-400" />
          <DnaBar label="Growth Rate" value={c.growth_rate} tone="text-emerald-400" />
          <DnaBar label="Innovation" value={c.innovation_ability} tone="text-purple-400" />
          <DnaBar label="Quality" value={c.quality_rating} tone="text-amber-400" />
          <DnaBar label="Efficiency" value={c.efficiency} tone="text-emerald-400" />
          <DnaBar label="Tech Level" value={c.tech_level} tone="text-cyan-400" />
        </div>

        <div className="flex justify-between text-[10px] text-gray-500 border-t border-purple-500/10 pt-2">
          <span>Revenue <span className="text-gray-300">${((c.revenue || 0) / 1000000).toFixed(1)}M</span></span>
          <span>Cash <span className="text-gray-300">${((c.cash || 0) / 1000000).toFixed(1)}M</span></span>
          <span>Reputation <span className="text-gray-300">{Math.round(c.reputation || 0)}</span></span>
        </div>

        <div className="text-[10px] space-y-0.5">
          <p className="text-emerald-400">Strength: <span className="text-gray-400">{c.strength}</span></p>
          <p className="text-red-400">Weakness: <span className="text-gray-400">{c.weakness}</span></p>
          <p className="text-purple-300">Goal: <span className="text-gray-400">{c.goal}</span></p>
        </div>

        {c.rival_memory && c.rival_memory.length > 0 && (
          <div className="border-t border-purple-500/10 pt-2">
            <p className="text-[10px] text-gray-500 uppercase mb-1">Rival Memory</p>
            <p className="text-[10px] text-amber-300/80 italic">"{c.rival_memory[c.rival_memory.length - 1]}"</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}