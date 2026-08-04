import { base44 } from '@/api/base44Client';

const FOLLOWER_REVENUE_RATE = 4000;
const CITY_TAX_RATE = 18;

// Processes a broadcast: monetizes followers, pays city tax, distributes investor dividends,
// pays the creator net, and grows the share liquidity pool (market value + share price).
export async function processBroadcast(creator) {
  const followers = creator.followers || 0;
  if (followers <= 0) throw new Error('You need followers before you can monetize a broadcast');

  const revenue = followers * FOLLOWER_REVENUE_RATE;
  const taxAmount = Math.round((revenue * CITY_TAX_RATE) / 100);
  const netRevenue = revenue - taxAmount;

  const sharePct = creator.revenue_share_pct || 0;
  const dividendPool = Math.round((netRevenue * sharePct) / 100);
  const creatorNet = netRevenue - dividendPool;

  // 1. Pay city treasury (city GDP / revenue)
  const treasuries = await base44.entities.CityTreasury.list('-created_date', 1);
  if (treasuries[0]) {
    const t = treasuries[0];
    const breakdown = t.revenue_breakdown || {};
    await base44.entities.CityTreasury.update(t.id, {
      balance: (t.balance || 0) + taxAmount,
      total_collected: (t.total_collected || 0) + taxAmount,
      revenue_breakdown: { ...breakdown, business: (breakdown.business || 0) + taxAmount },
    });
  }

  // 2. Distribute dividends to shareholders proportionally
  const shares = await base44.entities.CreatorShare.filter({ creator_id: creator.id });
  const totalSharesHeld = shares.reduce((s, h) => s + h.shares, 0);
  if (totalSharesHeld > 0 && dividendPool > 0) {
    await Promise.all(
      shares.map((h) => {
        const payout = Math.round((dividendPool * h.shares) / totalSharesHeld);
        return base44.entities.CreatorShare.update(h.id, {
          total_dividends_earned: (h.total_dividends_earned || 0) + payout,
        });
      })
    );
  }

  // 3. Pay the creator
  const owner = await base44.entities.Player.get(creator.player_id);
  await base44.entities.Player.update(owner.id, {
    crypto_balance: (owner.crypto_balance || 0) + creatorNet,
  });

  // 4. Grow the liquidity pool — revenue history drives market value and share price
  const newRevenue = (creator.revenue_total || 0) + revenue;
  const newMarketValue = Math.max(1000, newRevenue);
  const newSharePrice = Math.max(1, Math.round(newMarketValue / (creator.shares_outstanding || 1000)));
  await base44.entities.Creator.update(creator.id, {
    revenue_total: newRevenue,
    market_value: newMarketValue,
    share_price: newSharePrice,
    growth_index: Math.min(100, (creator.growth_index || 50) + 1),
    investor_confidence: Math.min(100, (creator.investor_confidence || 50) + 1),
    active_viewers: Math.round(followers * 0.4),
  });

  // 5. Log the transaction
  await base44.entities.TransactionLog.create({
    transaction_type: 'enterprise_revenue',
    player_id: creator.player_id,
    player_username: creator.username,
    amount: revenue,
    description: `Broadcast revenue: ${followers} followers × $${FOLLOWER_REVENUE_RATE}`,
    status: 'completed',
  });

  return { revenue, taxAmount, dividendPool, creatorNet, investorCount: shares.length };
}