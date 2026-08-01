import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { STRATEGY_LABEL, STAGE_LABEL } from '@/lib/competitorEngine';
import { Coins, TrendingUp, Brain, Factory } from 'lucide-react';

const DNA = [
  { key: 'innovation_ability', label: 'Innovation', bar: 'bg-purple-500' },
  { key: 'efficiency', label: 'Efficiency', bar: 'bg-cyan-500' },
  { key: 'quality_rating', label: 'Quality', bar: 'bg-emerald-500' },
  { key: 'production_speed', label: 'Production', bar: 'bg-amber-500' },
  { key: 'risk_tolerance', label: 'Risk Tolerance', bar: 'bg-red-500' },
  { key: 'adaptability', label: 'Adaptability', bar: 'bg-indigo-500' },
];

const STATUS_TONE = {
  active: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300',
  leader: 'bg-purple-500/10 border-purple-500/30 text-purple-300',
  merged: 'bg-amber-500/10 border-amber-500/30 text-amber-300',
  failed: 'bg-red-500/10 border-red-500/30 text-red-300',
};

export default function CompetitorCard({ competitor }) {
  const c = competitor;
  const lastNote = c.memory?.[c.memory.length - 1]?.note;
  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4 space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <h4 className="text-sm font-bold text-white">{c.company_name}</h4>
            <p className="text-xs text-gray-500">{c.industry} · {c.headquarters}</p>
          </div>
          <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase ${STATUS_TONE[c.status] || STATUS_TONE.active}`}>{c.status}</span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Badge variant="outline" className="text-[10px] border-purple-500/30 text-purple-300">{STRATEGY_LABEL[c.strategy]}</Badge>
          <Badge variant="outline" className="text-[10px] border-cyan-500/30 text-cyan-300">{STAGE_LABEL[c.lifecycle_stage]}</Badge>
          <Badge variant="outline" className="text-[10px] border-amber-500/30 text-amber-300">{c.ceo_style}</Badge>
        </div>

        <div className="grid grid-cols-3 gap-2 text-xs">
          <div className="flex items-center gap-1 text-gray-300"><Coins className="w-3 h-3 text-cyan-400" />{(c.capital || 0).toLocaleString()}</div>
          <div className="flex items-center gap-1 text-gray-300"><TrendingUp className="w-3 h-3 text-emerald-400" />{Math.round(c.market_share || 0)}%</div>
          <div className="flex items-center gap-1 text-gray-300"><Factory className="w-3 h-3 text-amber-400" />L{c.tech_level || 0}</div>
        </div>

        <div className="space-y-1">
          {DNA.map((d) => {
            const v = Math.round(c[d.key] || 0);
            return (
              <div key={d.key} className="flex items-center gap-2">
                <span className="text-[10px] text-gray-500 w-20 flex-shrink-0">{d.label}</span>
                <div className="flex-1 h-1.5 bg-slate-900 rounded-full overflow-hidden"><div className={`h-full ${d.bar} rounded-full`} style={{ width: `${v}%` }} /></div>
                <span className="text-[10px] text-gray-400 w-6 text-right">{v}</span>
              </div>
            );
          })}
        </div>

        <div className="flex gap-2 text-[10px]">
          <span className="text-emerald-400">Strength: {c.strength}</span>
          <span className="text-red-400">Weakness: {c.weakness}</span>
        </div>

        {lastNote && (
          <div className="flex items-start gap-1.5 rounded-lg bg-slate-800/40 border border-purple-500/10 px-2 py-1.5">
            <Brain className="w-3 h-3 text-purple-400 mt-0.5 flex-shrink-0" />
            <p className="text-[10px] text-gray-400 italic">{lastNote}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}