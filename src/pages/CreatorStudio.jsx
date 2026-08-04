import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, Eye, DollarSign, TrendingUp, Activity, Star } from 'lucide-react';
import { toast } from 'sonner';
import { processBroadcast } from '@/lib/broadcastEngine';

const CREATOR_TYPES = [
  { value: 'streamer', label: 'Streamer' },
  { value: 'broadcaster', label: 'Broadcaster' },
  { value: 'educator', label: 'Educator' },
  { value: 'entertainer', label: 'Entertainer' },
  { value: 'business_influencer', label: 'Business Influencer' },
  { value: 'news_network', label: 'News Network' },
  { value: 'sports_commentator', label: 'Sports Commentator' },
  { value: 'event_host', label: 'Event Host' },
];

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 flex items-center gap-3">
      <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${color}`}><Icon className="w-5 h-5 text-white" /></div>
      <div><div className="text-xs text-gray-500">{label}</div><div className="text-lg font-bold text-gray-100">{value}</div></div>
    </CardContent></Card>
  );
}

export default function CreatorStudio() {
  const qc = useQueryClient();
  const [channelName, setChannelName] = useState('');
  const [channelType, setChannelType] = useState('streamer');
  const [sharePct, setSharePct] = useState(5);

  const { data: user } = useQuery({ queryKey: ['me'], queryFn: () => base44.auth.me() });
  const { data: players = [] } = useQuery({
    queryKey: ['player', user?.email], enabled: !!user,
    queryFn: () => base44.entities.Player.filter({ created_by: user.email }),
  });
  const player = players[0];

  const { data: creators = [] } = useQuery({
    queryKey: ['myCreator', player?.id], enabled: !!player,
    queryFn: () => base44.entities.Creator.filter({ player_id: player.id }),
  });
  const creator = creators[0];

  useEffect(() => { if (creator) setSharePct(creator.revenue_share_pct ?? 5); }, [creator]);

  const createMutation = useMutation({
    mutationFn: () => base44.entities.Creator.create({
      player_id: player.id, username: player.username,
      channel_name: channelName.trim(), creator_type: channelType,
      shares_outstanding: 1000, public_float: 1000, share_price: 100, market_value: 100000,
    }),
    onSuccess: () => { qc.invalidateQueries(['myCreator']); toast.success('Channel launched!'); },
    onError: (e) => toast.error(e.message),
  });

  const savePolicyMutation = useMutation({
    mutationFn: () => base44.entities.Creator.update(creator.id, { revenue_share_pct: sharePct }),
    onSuccess: () => { qc.invalidateQueries(['myCreator']); toast.success('Revenue-share policy updated'); },
    onError: (e) => toast.error(e.message),
  });

  const [broadcastResult, setBroadcastResult] = useState(null);
  const broadcastMutation = useMutation({
    mutationFn: () => processBroadcast(creator),
    onSuccess: (res) => { setBroadcastResult(res); qc.invalidateQueries(); toast.success(`Broadcast earned $${res.revenue.toLocaleString()}`); },
    onError: (e) => toast.error(e.message),
  });

  if (!player) return <div className="text-gray-400 p-8 text-center">Loading player profile…</div>;

  if (!creator) {
    return (
      <div className="max-w-md mx-auto mt-12">
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent mb-1">Launch Your Creator Channel</h1>
        <p className="text-sm text-gray-500 mb-4">Start your fictional in-game media company.</p>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 space-y-3">
          <div>
            <label className="text-xs text-gray-400">Channel Name</label>
            <input value={channelName} onChange={(e) => setChannelName(e.target.value)} placeholder="e.g. Neon Stream…"
              className="w-full bg-slate-900/60 border border-purple-500/20 rounded px-3 py-2 text-sm text-white mt-1" />
          </div>
          <div>
            <label className="text-xs text-gray-400">Creator Type</label>
            <select value={channelType} onChange={(e) => setChannelType(e.target.value)}
              className="w-full bg-slate-900/60 border border-purple-500/20 rounded px-3 py-2 text-sm text-white mt-1">
              {CREATOR_TYPES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
            </select>
          </div>
          <Button onClick={() => createMutation.mutate()} disabled={!channelName.trim() || createMutation.isPending} className="w-full bg-purple-600 hover:bg-purple-500">
            Launch Channel
          </Button>
        </CardContent></Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Creator Studio</h1>
        <p className="text-sm text-gray-500">{creator.channel_name} — manage your media company.</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        <StatCard icon={Users} label="Followers" value={creator.followers.toLocaleString()} color="bg-cyan-600" />
        <StatCard icon={Eye} label="Active Viewers" value={creator.active_viewers.toLocaleString()} color="bg-green-600" />
        <StatCard icon={Activity} label="Watch Time" value={`${creator.watch_time}h`} color="bg-blue-600" />
        <StatCard icon={DollarSign} label="Revenue" value={`$${Math.round(creator.revenue_total).toLocaleString()}`} color="bg-amber-600" />
        <StatCard icon={TrendingUp} label="Share Price" value={`$${creator.share_price.toFixed(2)}`} color="bg-purple-600" />
        <StatCard icon={Star} label="Market Value" value={`$${Math.round(creator.market_value).toLocaleString()}`} color="bg-pink-600" />
      </div>
      <Card className="glass-panel border-red-500/30"><CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-sm font-semibold text-gray-300 uppercase">Go Live — Broadcast</h3>
          <Badge className="bg-red-600/80 text-xs">🔴 Live</Badge>
        </div>
        <p className="text-xs text-gray-500 mb-3">
          Monetize your {creator.followers.toLocaleString()} followers at $4,000 each. City tax (18%) funds the treasury, investors receive {creator.revenue_share_pct}% dividends, and you keep the rest. Each broadcast grows your share liquidity pool.
        </p>
        <Button onClick={() => broadcastMutation.mutate()} disabled={broadcastMutation.isPending || creator.followers === 0} className="bg-red-600 hover:bg-red-500">
          {broadcastMutation.isPending ? 'Broadcasting…' : '🔴 Go Live'}
        </Button>
        {creator.followers === 0 && <p className="text-xs text-amber-400 mt-2">Gain followers before going live.</p>}
        {broadcastResult && (
          <div className="mt-3 space-y-1 text-sm border-t border-slate-700 pt-2">
            <div className="flex justify-between"><span className="text-gray-500">Gross Revenue</span><span className="text-amber-300">${broadcastResult.revenue.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">City Tax (18%)</span><span className="text-red-300">-${broadcastResult.taxAmount.toLocaleString()}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Investor Dividends ({creator.revenue_share_pct}%)</span><span className="text-purple-300">-${broadcastResult.dividendPool.toLocaleString()}</span></div>
            <div className="flex justify-between border-t border-slate-700 pt-1"><span className="text-gray-300 font-medium">Your Net Payout</span><span className="text-green-300 font-bold">${broadcastResult.creatorNet.toLocaleString()}</span></div>
            <div className="text-xs text-gray-600">Distributed to {broadcastResult.investorCount} investor(s)</div>
          </div>
        )}
      </CardContent></Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Revenue-Share Policy</h3>
          <p className="text-xs text-gray-500 mb-3">Set the percentage of your creator revenue distributed to share investors (0–10%).</p>
          <div className="flex items-center gap-3">
            <input type="range" min="0" max="10" value={sharePct} onChange={(e) => setSharePct(Number(e.target.value))} className="flex-1" />
            <span className="text-cyan-300 font-bold w-12 text-right">{sharePct}%</span>
          </div>
          <Button onClick={() => savePolicyMutation.mutate()} disabled={savePolicyMutation.isPending} className="mt-3 bg-purple-600 hover:bg-purple-500">Save Policy</Button>
        </CardContent></Card>
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-4">
          <h3 className="text-sm font-semibold text-gray-300 uppercase mb-3">Market Position</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between"><span className="text-gray-500">Shares Outstanding</span><span className="text-gray-200">{creator.shares_outstanding}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Public Float</span><span className="text-gray-200">{creator.public_float}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Trading Volume</span><span className="text-gray-200">{creator.trading_volume}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Investors</span><span className="text-gray-200">{creator.investor_count}</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Growth Index</span><span className="text-gray-200">{creator.growth_index}%</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Investor Confidence</span><span className="text-gray-200">{creator.investor_confidence}%</span></div>
            <div className="flex justify-between"><span className="text-gray-500">Sponsorship Rating</span><span className="text-gray-200">{creator.sponsorship_rating}%</span></div>
          </div>
        </CardContent></Card>
      </div>
    </div>
  );
}