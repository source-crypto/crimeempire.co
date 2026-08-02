import React from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Swords, AlertTriangle } from 'lucide-react';

const HOSTILE_TYPES = ['territory_invasion', 'enforcement_raid', 'supply_disruption', 'price_war'];

export default function CompetitorIntelPanel() {
  const { data: competitors = [] } = useQuery({
    queryKey: ['competitorsLive'],
    queryFn: () => base44.entities.Competitor.filter({ status: 'active' }, '-market_share', 12),
    staleTime: 30000,
    gcTime: 60000,
    retry: 1,
  });
  const { data: activities = [] } = useQuery({
    queryKey: ['competitorHostile'],
    queryFn: () => base44.entities.CompetitorActivity.filter({ status: 'active' }, '-started_at', 10),
    staleTime: 30000,
    gcTime: 60000,
    retry: 1,
  });

  const hostile = activities.filter((a) => HOSTILE_TYPES.includes(a.activity_type));
  const totalShare = competitors.reduce((s, c) => s + (c.market_share || 0), 0);

  return (
    <Card className="glass-panel border-red-500/20">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-3">
          <Swords className="w-4 h-4 text-red-400" />
          <h3 className="text-sm font-semibold text-gray-200 uppercase tracking-wide">Competitor Intelligence</h3>
        </div>

        <div className="space-y-2 mb-4">
          {competitors.length === 0 && <p className="text-xs text-gray-500">No active rival businesses detected.</p>}
          {competitors.slice(0, 6).map((c) => {
            const sharePct = totalShare > 0 ? Math.round((c.market_share / totalShare) * 100) : 0;
            return (
              <div key={c.id} className="p-2.5 rounded-lg bg-slate-900/50 border border-red-500/10">
                <div className="flex justify-between items-center">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{c.company_name}</p>
                    <p className="text-xs text-gray-500">{c.industry}</p>
                  </div>
                  <Badge className="bg-red-600/80 text-xs ml-2 shrink-0">{c.market_share || 0}%</Badge>
                </div>
                <div className="flex h-1.5 w-full rounded-full mt-1.5 bg-slate-800 overflow-hidden">
                  <div className="bg-red-500" style={{ width: `${Math.min(sharePct, 100)}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-xs font-semibold text-gray-300 uppercase">Hostile Actions</span>
          </div>
          {hostile.length === 0 ? (
            <p className="text-xs text-gray-500">No hostile actions against your territory.</p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {hostile.map((a) => (
                <div key={a.id} className="p-2.5 rounded-lg bg-slate-900/40 border border-amber-500/15">
                  <div className="flex justify-between items-start">
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-amber-200 truncate">{a.competitor_name}</p>
                      <p className="text-xs text-gray-400 capitalize">{a.activity_type.replace(/_/g, ' ')}</p>
                    </div>
                    {a.player_threat_level > 0 && (
                      <Badge className="bg-red-600 text-xs ml-2 shrink-0">Threat {a.player_threat_level}</Badge>
                    )}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{a.description || `Targeting ${a.target_market}`}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}