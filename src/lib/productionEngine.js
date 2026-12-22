// Criminal production engine — facilities consume materials to build stock,
// stock is sold for crypto, and supply routes move goods to market.
import { base44 } from '@/api/base44Client';

export const PRODUCTION_TYPES = {
  marijuana_farm:           { label: 'Cannabis Grow',     output: 'Cannabis Brick',    value: 140, materials: 'Nutrients' },
  chop_shop:                { label: 'Chop Shop',         output: 'Stripped Parts',    value: 220, materials: 'Scrap Metal' },
  money_laundering:         { label: 'Laundering Front',  output: 'Clean Cash',        value: 260, materials: 'Paper Stock' },
  material_production:      { label: 'Material Plant',    output: 'Raw Materials',     value: 70,  materials: 'Ore' },
  weapons_cache:            { label: 'Weapons Cache',     output: 'Weapons Crate',     value: 420, materials: 'Gun Parts' },
  arms_manufacturing:       { label: 'Arms Factory',      output: 'Firearms',          value: 620, materials: 'Steel' },
  counterfeiting_operation: { label: 'Counterfeit Press', output: 'Counterfeit Bills', value: 190, materials: 'Ink' },
  human_trafficking_ring:   { label: 'Smuggling Ring',    output: 'Smuggled Cargo',    value: 300, materials: 'Packing' },
};

export const MATERIALS_PER_UNIT = 0.1;
export const MATERIALS_COST = 8;
export const COOLDOWN_COST = 500;

export function recipeFor(type) {
  return PRODUCTION_TYPES[type] || { label: 'Operation', output: 'Goods', value: 100, materials: 'Materials' };
}

// Materials needed for one full production cycle at this facility.
export function materialsFor(enterprise) {
  return Math.max(1, Math.ceil((enterprise?.production_rate || 0) * MATERIALS_PER_UNIT));
}

// Run one production cycle: consumes materials, fills stock, raises heat.
export async function runProduction({ enterprise, materials }) {
  if (!enterprise.is_active) throw new Error('This facility is offline.');
  if ((enterprise.heat_level || 0) >= 95) throw new Error('Heat is critical. Run a cool-down first.');

  const capacity = enterprise.storage_capacity || 1000;
  const stock = enterprise.current_stock || 0;
  const free = capacity - stock;
  if (free <= 0) throw new Error('Storage is full. Sell your stock first.');

  const recipe = recipeFor(enterprise.type);
  const needed = materialsFor(enterprise);
  const available = materials?.current_amount || 0;
  if (available < needed) throw new Error(`Needs ${needed} ${recipe.materials}. Resupply first.`);

  const units = Math.min(enterprise.production_rate || 0, free);
  const stored = [...(enterprise.stored_items || [])];
  const row = stored.find((i) => i.item_name === recipe.output);
  if (row) row.quantity = (row.quantity || 0) + units;
  else stored.push({ item_id: recipe.output.toLowerCase().replace(/\s+/g, '_'), item_name: recipe.output, quantity: units });

  await base44.entities.CriminalEnterprise.update(enterprise.id, {
    current_stock: stock + units,
    heat_level: Math.min(100, (enterprise.heat_level || 0) + 3),
    stored_items: stored,
    last_production: new Date().toISOString(),
  });

  await base44.entities.EnterpriseResource.update(materials.id, {
    current_amount: Math.max(0, available - needed),
    last_updated: new Date().toISOString(),
  });

  return { units, output: recipe.output, needed };
}

// Sell all stock from a facility. High heat lowers the price you get.
export async function sellStock({ enterprise, player }) {
  const units = enterprise.current_stock || 0;
  if (units <= 0) throw new Error('No stock to sell.');

  const recipe = recipeFor(enterprise.type);
  const heatPenalty = Math.min(0.4, (enterprise.heat_level || 0) / 250);
  const revenue = Math.round(units * recipe.value * (1 - heatPenalty));

  await base44.entities.Player.update(player.id, {
    crypto_balance: (player.crypto_balance || 0) + revenue,
    total_earnings: (player.total_earnings || 0) + revenue,
  });
  await base44.entities.CriminalEnterprise.update(enterprise.id, {
    current_stock: 0,
    stored_items: [],
    total_revenue: (enterprise.total_revenue || 0) + revenue,
  });
  await base44.entities.TransactionLog.create({
    transaction_type: 'sale',
    player_id: player.id,
    player_username: player.username || 'Player',
    amount: revenue,
    description: `Sold ${units} ${recipe.output} from ${enterprise.name}`,
    status: 'completed',
  });

  return { revenue, units };
}

// Buy materials for a facility. Creates the resource row on first purchase.
export async function resupplyFacility({ enterprise, materials, player, amount }) {
  if (amount <= 0) throw new Error('Choose how much to buy.');
  const cost = amount * MATERIALS_COST;
  if ((player.crypto_balance || 0) < cost) throw new Error(`Need $${cost.toLocaleString()} in crypto.`);

  const recipe = recipeFor(enterprise.type);
  await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) - cost });

  if (materials) {
    await base44.entities.EnterpriseResource.update(materials.id, {
      current_amount: (materials.current_amount || 0) + amount,
      last_updated: new Date().toISOString(),
    });
  } else {
    await base44.entities.EnterpriseResource.create({
      enterprise_id: enterprise.id,
      resource_type: 'materials',
      resource_name: recipe.materials,
      current_amount: amount,
      max_capacity: 5000,
      consumption_rate: materialsFor(enterprise),
      replenishment_cost: MATERIALS_COST,
      efficiency_impact: 100,
      last_updated: new Date().toISOString(),
    });
  }

  await base44.entities.TransactionLog.create({
    transaction_type: 'purchase',
    player_id: player.id,
    player_username: player.username || 'Player',
    amount: -cost,
    description: `Bought ${amount} ${recipe.materials} for ${enterprise.name}`,
    status: 'completed',
  });

  return { cost, amount };
}

// Pay off law enforcement attention.
export async function coolDownFacility({ enterprise, player }) {
  if ((enterprise.heat_level || 0) <= 0) throw new Error('No heat to clear.');
  if ((player.crypto_balance || 0) < COOLDOWN_COST) throw new Error(`Need $${COOLDOWN_COST} to pay off the heat.`);

  await base44.entities.Player.update(player.id, { crypto_balance: (player.crypto_balance || 0) - COOLDOWN_COST });
  await base44.entities.CriminalEnterprise.update(enterprise.id, {
    heat_level: Math.max(0, (enterprise.heat_level || 0) - 35),
  });

  return { cost: COOLDOWN_COST };
}

export async function toggleFacility({ enterprise }) {
  return base44.entities.CriminalEnterprise.update(enterprise.id, { is_active: !enterprise.is_active });
}

// Move facility stock through a supply route for a profit.
export async function shipViaSupplyChain({ chain, enterprise, player }) {
  if (chain.disruption_status !== 'operational') throw new Error('This route is not operational.');
  const units = Math.min(chain.weekly_volume || 0, enterprise.current_stock || 0);
  if (units <= 0) throw new Error('This facility has no stock to ship.');

  const efficiency = Math.max(0.2, (chain.efficiency || 100) / 100);
  let revenue = Math.round(units * (chain.profit_per_unit || 0) * efficiency);
  const intercepted = Math.random() * 100 < (chain.risk_level || 0) * 0.5;
  if (intercepted) revenue = Math.round(revenue * 0.4);

  await base44.entities.CriminalEnterprise.update(enterprise.id, {
    current_stock: Math.max(0, (enterprise.current_stock || 0) - units),
  });
  await base44.entities.Player.update(player.id, {
    crypto_balance: (player.crypto_balance || 0) + revenue,
    total_earnings: (player.total_earnings || 0) + revenue,
  });
  await base44.entities.TransactionLog.create({
    transaction_type: 'trade',
    player_id: player.id,
    player_username: player.username || 'Player',
    amount: revenue,
    description: `Shipped ${units} units via ${chain.chain_name}${intercepted ? ' (intercepted)' : ''}`,
    status: 'completed',
  });

  return { revenue, units, intercepted };
}

export async function createSupplyChain({ enterprise, chain_name, source_territory, destination_territory, resource_type, weekly_volume, profit_per_unit }) {
  if (!chain_name?.trim()) throw new Error('Give the route a name.');
  if (!source_territory?.trim() || !destination_territory?.trim()) throw new Error('Set a source and destination.');

  return base44.entities.AdvancedSupplyChain.create({
    enterprise_id: enterprise.id,
    chain_name: chain_name.trim(),
    source_territory: source_territory.trim(),
    destination_territory: destination_territory.trim(),
    resource_type: resource_type || 'materials',
    weekly_volume: Math.max(1, Math.round(Number(weekly_volume)) || 50),
    profit_per_unit: Math.max(0, Math.round(Number(profit_per_unit)) || 10),
    risk_level: 40,
    efficiency: 100,
    disruption_status: 'operational',
    is_active: true,
  });
}