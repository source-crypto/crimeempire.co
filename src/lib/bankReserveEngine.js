// Black market banking engine — banks generate reserves from deposits,
// reserves are distributed as dividends to shareholders who invest in the bank.
import { base44 } from '@/api/base44Client';

export async function createBank({ bankName, ownerId, ownerName }) {
  return base44.entities.BankReserve.create({
    bank_name: bankName,
    owner_id: ownerId,
    owner_name: ownerName,
    currency: 'crypto',
    total_deposits: 0,
    total_reserves: 0,
    total_shares: 1000,
    share_price: 100,
    dividend_rate: 5,
    performance_score: 50,
    status: 'active',
  });
}

// Deposit currency into a bank — generates reserves and grows share price.
export async function depositToBank({ reserve, amount }) {
  const newDeposits = (reserve.total_deposits || 0) + amount;
  const newReserves = Math.round(newDeposits * 0.1);
  const growthFactor = reserve.total_reserves > 0 ? newReserves / reserve.total_reserves : 0.1;
  const newSharePrice = Math.round((reserve.share_price || 100) * (1 + growthFactor * 0.01));
  return base44.entities.BankReserve.update(reserve.id, {
    total_deposits: newDeposits,
    total_reserves: newReserves,
    share_price: newSharePrice,
    performance_score: Math.min(100, (reserve.performance_score || 50) + 2),
  });
}

// Purchase shares in a bank — converts player crypto into a stake.
export async function buyShares({ reserve, player, shares }) {
  const cost = shares * (reserve.share_price || 100);
  const newBalance = (player.crypto_balance || 0) - cost;
  if (newBalance < 0) throw new Error('Insufficient crypto to buy shares');
  await base44.entities.Player.update(player.id, { crypto_balance: newBalance });
  const existing = await base44.entities.BankShare.filter({ reserve_id: reserve.id, investor_id: player.id });
  if (existing[0]) {
    const s = existing[0];
    await base44.entities.BankShare.update(s.id, {
      shares: (s.shares || 0) + shares,
      total_invested: (s.total_invested || 0) + cost,
    });
  } else {
    await base44.entities.BankShare.create({
      reserve_id: reserve.id,
      bank_name: reserve.bank_name,
      investor_id: player.id,
      investor_name: player.username || 'Investor',
      shares,
      purchase_price: reserve.share_price || 100,
      total_invested: cost,
      acquired_at: new Date().toISOString(),
    });
  }
  await base44.entities.BankReserve.update(reserve.id, {
    total_reserves: (reserve.total_reserves || 0) + Math.round(cost * 0.1),
    performance_score: Math.min(100, (reserve.performance_score || 50) + 1),
  });
  return newBalance;
}

// Distribute dividends to all shareholders of a bank, proportional to shares held.
export async function distributeDividends(reserve) {
  const shares = await base44.entities.BankShare.filter({ reserve_id: reserve.id });
  const totalShares = shares.reduce((s, sh) => s + (sh.shares || 0), 0);
  if (totalShares === 0) return 0;
  const dividendPool = Math.round((reserve.total_reserves || 0) * ((reserve.dividend_rate || 5) / 100));
  let distributed = 0;
  for (const sh of shares) {
    const payout = Math.round((dividendPool * (sh.shares || 0)) / totalShares);
    if (payout > 0) {
      await base44.entities.BankShare.update(sh.id, {
        total_dividends_earned: (sh.total_dividends_earned || 0) + payout,
      });
      distributed += payout;
    }
  }
  return distributed;
}

// Anonymous black market transfer — moves crypto between players with a masked sender identity.
export async function anonymousTransfer({ sender, recipientUsername, amount }) {
  if (amount <= 0) throw new Error('Amount must be greater than zero');
  const recipients = await base44.entities.Player.filter({ username: recipientUsername });
  if (!recipients[0]) throw new Error('Recipient not found');
  const recipient = recipients[0];
  if (recipient.id === sender.id) throw new Error('Cannot transfer to yourself');
  const newBalance = (sender.crypto_balance || 0) - amount;
  if (newBalance < 0) throw new Error('Insufficient crypto balance');
  await base44.entities.Player.update(sender.id, { crypto_balance: newBalance });
  await base44.entities.Player.update(recipient.id, { crypto_balance: (recipient.crypto_balance || 0) + amount });
  await base44.entities.TransactionLog.create({
    transaction_type: 'transfer',
    player_id: sender.id,
    player_username: 'Anonymous Source',
    counterparty_id: recipient.id,
    counterparty_name: recipient.username,
    amount,
    description: 'Anonymous black market transfer',
    status: 'completed',
  });
  return newBalance;
}