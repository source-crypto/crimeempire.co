import React, { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users, DollarSign, Activity } from 'lucide-react';

const TYPE_LABELS = {
  streamer: 'Streamer', broadcaster: 'Broadcaster', educator: 'Educator',
  entertainer: 'Entertainer', business_influencer: 'Business Influencer',
  news_network: 'News Network', sports_commentator: 'Sports Commentator', event_host: 'Event Host',
};

function Metric({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-1.5">
      <Icon className={`w-3.5 h-3.5 ${color}`} />
      <span className="text-xs text-gray-500">{label}:</span>
      <span className="text-xs text-gray-200 font-medium">{value}</span>
    </div>
  );
}

export default function CreatorCard({ creator, cryptoBalance, onBuy }) {
  const [qty, setQty] = useState(1);
  const cost = creator.share_price * qty;
  const canAfford = cost <= (cryptoBalance || 0);
  const floatOk = qty <= creator.public_float;

  return (
    <Card className="glass-panel border-purple-500/20">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h3 className="text-sm font-semibold text-gray-100">{creator.channel_name}</h3>
            <Badge className="bg-purple-600/30 text-purple-300 text-[10px] mt-1">{TYPE_LABELS[creator.creator_type] || creator.creator_type}</Badge>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-cyan-300">${creator.share_price.toFixed(2)}</div>
            <div className="text-[10px] text-gray-500">per share</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          <Metric icon={Users} label="Followers" value={creator.followers.toLocaleString()} color="text-cyan-400" />
          <Metric icon={Activity} label="Viewers" value={creator.active_viewers.toLocaleString()} color="text-green-400" />
          <Metric icon={DollarSign} label="Revenue" value={`$${Math.round(creator.revenue_total).toLocaleString()}`} color="text-amber-400" />
          <Metric icon={TrendingUp} label="Growth" value={`${creator.growth_index}%`} color="text-purple-400" />
        </div>
        <div className="flex justify-between text-xs text-gray-500 mb-2">
          <span>Float: {creator.public_float}</span>
          <span>Investors: {creator.investor_count}</span>
          <span>Confidence: {creator.investor_confidence}%</span>
        </div>
        <div className="flex gap-2 items-center">
          <input type="number" min="1" max={creator.public_float} value={qty}
            onChange={(e) => setQty(Math.max(1, Number(e.target.value)))}
            className="w-16 bg-slate-900/60 border border-purple-500/20 rounded px-2 py-1 text-sm text-white" />
          <Button size="sm" onClick={() => onBuy(creator, qty)} disabled={!canAfford || !floatOk}
            className="bg-purple-600 hover:bg-purple-500 flex-1">
            Buy {qty} (${cost.toFixed(0)})
          </Button>
        </div>
        {!canAfford && <p className="text-[10px] text-red-400 mt-1">Insufficient crypto</p>}
        {!floatOk && <p className="text-[10px] text-red-400 mt-1">Exceeds available float</p>}
      </CardContent>
    </Card>
  );
}