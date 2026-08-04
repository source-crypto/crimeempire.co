import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Users, DollarSign, TrendingUp, Radio, Star, Eye } from 'lucide-react';

const FOLLOWER_RATE = 4000;
const TYPE_LABELS = {
  streamer: 'Streamer', broadcaster: 'Broadcaster', educator: 'Educator',
  entertainer: 'Entertainer', business_influencer: 'Business Influencer',
  news_network: 'News Network', sports_commentator: 'Sports Commentator', event_host: 'Event Host',
};

function SummaryCard({ icon: Icon, label, value, sub, color }) {
  return (
    <Card className="glass-panel border-purple-500/20"><CardContent className="p-4 flex items-center gap-3">
      <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${color}`}><Icon className="w-5 h-5 text-white" /></div>
      <div>
        <div className="text-xs text-gray-500">{label}</div>
        <div className="text-lg font-bold text-gray-100">{value}</div>
        {sub && <div className="text-[11px] text-gray-600">{sub}</div>}
      </div>
    </CardContent></Card>
  );
}

export default function InfluencerDashboard() {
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

  if (!player) return <div className="text-gray-400 p-8 text-center">Loading player profile…</div>;

  const totalFollowers = creators.reduce((s, c) => s + (c.followers || 0), 0);
  const totalEarnings = creators.reduce((s, c) => s + (c.revenue_total || 0), 0);
  const potentialPayout = totalFollowers * FOLLOWER_RATE;
  const totalMarketValue = creators.reduce((s, c) => s + (c.market_value || 0), 0);

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-cyan-400 bg-clip-text text-transparent">Influencer Dashboard</h1>
        <p className="text-sm text-gray-500">Track your channels, followers, and earnings at the $4,000-per-follower payout rate.</p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
        <SummaryCard icon={Users} label="Total Followers" value={totalFollowers.toLocaleString()} color="bg-cyan-600" />
        <SummaryCard icon={DollarSign} label="Total Earnings" value={`$${Math.round(totalEarnings).toLocaleString()}`} sub="lifetime" color="bg-amber-600" />
        <SummaryCard icon={Radio} label="Potential Payout" value={`$${potentialPayout.toLocaleString()}`} sub="if you go live now" color="bg-red-600" />
        <SummaryCard icon={Star} label="Market Value" value={`$${Math.round(totalMarketValue).toLocaleString()}`} color="bg-pink-600" />
        <SummaryCard icon={TrendingUp} label="Active Channels" value={creators.length} color="bg-purple-600" />
      </div>

      {creators.length === 0 ? (
        <Card className="glass-panel border-purple-500/20"><CardContent className="p-8 text-center">
          <p className="text-gray-400 mb-4">You don't have a creator channel yet.</p>
          <Link to="/CreatorStudio"><Button className="bg-purple-600 hover:bg-purple-500">Launch Your First Channel</Button></Link>
        </CardContent></Card>
      ) : (
        <div className="space-y-3">
          {creators.map((c) => (
            <Card key={c.id} className="glass-panel border-purple-500/20"><CardContent className="p-4">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center"><Radio className="w-5 h-5 text-white" /></div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-semibold text-gray-100">{c.channel_name}</h3>
                      <Badge className="bg-purple-600/30 text-purple-300 text-[10px]">{TYPE_LABELS[c.creator_type] || c.creator_type}</Badge>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {c.followers.toLocaleString()} followers</span>
                      <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {c.active_viewers.toLocaleString()} viewers</span>
                      <span className="flex items-center gap-1"><TrendingUp className="w-3 h-3" /> ${c.share_price.toFixed(2)}/share</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-gray-500">Total Earned</div>
                  <div className="text-lg font-bold text-green-300">${Math.round(c.revenue_total).toLocaleString()}</div>
                  <div className="text-[11px] text-gray-600">Potential: ${((c.followers || 0) * FOLLOWER_RATE).toLocaleString()}</div>
                </div>
              </div>
            </CardContent></Card>
          ))}
          <Link to="/CreatorStudio"><Button variant="outline" className="border-purple-500/30 text-purple-300">Manage in Creator Studio →</Button></Link>
        </div>
      )}
    </div>
  );
}