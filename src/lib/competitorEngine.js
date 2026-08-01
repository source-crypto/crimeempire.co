// Competitor Intelligence Engine — procedural rival generation, DNA, evolution & memory.
import { eraForTech } from '@/lib/civilizationEngine';

const PREFIXES = ['Nova', 'Apex', 'Vertex', 'Helix', 'Quantum', 'Stratos', 'Pinnacle', 'Aether', 'Orion', 'Synapse', 'Titan', 'Lumen', 'Vanguard', 'Catalyst', 'Nimbus', 'Forge', 'Zenith', 'Pulse', 'Echo', 'Spectra'];
const SUFFIXES = ['Dynamics', 'Systems', 'Industries', 'Labs', 'Works', 'Technologies', 'Robotics', 'Motors', 'Networks', 'Solutions', 'Group', 'Holdings', 'Innovations', 'Forge', 'Collective', 'Ventures'];
export const INDUSTRIES = ['Advanced Manufacturing', 'Automation', 'Logistics', 'Energy', 'Robotics', 'Software', 'Transportation', 'Biotechnology', 'Retail', 'Finance', 'Construction', 'Entertainment', 'Renewable Systems', 'Smart Infrastructure', 'Virtual Entertainment', 'Space Technology'];
export const CEO_STYLES = ['aggressive_innovator', 'conservative', 'expansionist', 'specialist', 'cooperative'];
export const STRATEGIES = ['expansion', 'innovation', 'price_competition', 'premium', 'partnership'];

const CEO_PROFILE = {
  aggressive_innovator: { innovation: 15, risk: 10, growth: 5 },
  conservative: { efficiency: 10, risk: -10, profit: 5 },
  expansionist: { growth: 10, employees: 500 },
  specialist: { quality: 15, market_share: -3 },
  cooperative: { reputation: 10, adaptability: 5 },
};

const STRATEGY_PROFILE = {
  expansion: { strength: 'Rapid scaling', weakness: 'Overextension risk', goal: 'Dominate market share' },
  innovation: { strength: 'Cutting-edge technology', weakness: 'High R&D costs', goal: 'Lead through invention' },
  price_competition: { strength: 'Lowest prices', weakness: 'Thin margins', goal: 'Undercut all rivals' },
  premium: { strength: 'Superior quality', weakness: 'Limited customer base', goal: 'Define the luxury standard' },
  partnership: { strength: 'Strong alliances', weakness: 'Partner dependency', goal: 'Build an industry coalition' },
};

const RIVAL_MEMORIES = [
  '{name} lost market share to your enterprise last cycle.',
  '{name} invested heavily in research to challenge you again.',
  'A past price war with your company shaped {name}\'s cautious strategy.',
  '{name} recalls your expansion into their home district.',
  '{name} is studying your supply chain for weaknesses.',
  '{name} rebuilt after a defeat in the transportation sector.',
];

const PRODUCT_ADJ = ['Quantum', 'Smart', 'Pro', 'Ultra', 'Neo', 'Hyper', 'Eco', 'Apex', 'Cyber', 'Nano', 'Prime', 'Volt'];
const PRODUCT_NOUN = ['Drive', 'Core', 'Module', 'Engine', 'Suite', 'Platform', 'Device', 'System', 'Network', 'Hub', 'Matrix', 'Cell'];

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

export function generateProduct() {
  return {
    name: `${pick(PRODUCT_ADJ)} ${pick(PRODUCT_NOUN)}`,
    quality: rnd(20, 95),
    cost: rnd(10, 5000),
    demand: rnd(20, 90),
    brand_value: rnd(10, 80),
  };
}

export function generateCompetitor(worldState) {
  const era = eraForTech(worldState?.tech_progress || 0).key;
  const name = `${pick(PREFIXES)} ${pick(SUFFIXES)}`;
  const industry = pick(INDUSTRIES);
  const ceoStyle = pick(CEO_STYLES);
  const strategy = pick(STRATEGIES);
  const ceo = CEO_PROFILE[ceoStyle];
  const prof = STRATEGY_PROFILE[strategy];
  const techBase = worldState?.tech_progress || 10;
  const scale = era === 'advanced' || era === 'player_future' ? 3 : era === 'digital' ? 2 : 1;

  return {
    name,
    industry,
    founded_tick: (worldState?.tick_count || 0) + 1,
    hq_district: `District ${rnd(1, 12)}`,
    ceo_style: ceoStyle,
    strategy,
    lifecycle_stage: 'startup',
    cash: rnd(1, 20) * 1000000 * scale,
    debt: rnd(0, 8) * 1000000 * scale,
    revenue: rnd(5, 50) * 1000000 * scale,
    profit_margin: rnd(-5, 30) + (ceo.profit || 0),
    growth_rate: clamp(rnd(5, 40) + (ceo.growth || 0)),
    production_speed: rnd(30, 90),
    quality_rating: clamp(rnd(30, 90) + (ceo.quality || 0)),
    efficiency: clamp(rnd(30, 90) + (ceo.efficiency || 0)),
    supply_chain_strength: rnd(30, 90),
    risk_tolerance: clamp(rnd(20, 90) + (ceo.risk || 0)),
    innovation_ability: clamp(rnd(20, 90) + (ceo.innovation || 0)),
    adaptability: clamp(rnd(30, 90) + (ceo.adaptability || 0)),
    market_share: clamp(rnd(1, 15) + (ceo.market_share || 0), 0.5, 30),
    tech_level: clamp(techBase + rnd(-10, 20)),
    reputation: clamp(rnd(40, 80) + (ceo.reputation || 0)),
    employees: rnd(50, 2000) * scale + (ceo.employees || 0),
    strength: prof.strength,
    weakness: prof.weakness,
    goal: prof.goal,
    rival_memory: [],
    products: Array.from({ length: rnd(1, 3) }, () => generateProduct().name),
    active: true,
    last_evolved_tick: worldState?.tick_count || 0,
  };
}

// Advance every active competitor one tick: growth, market shifts, lifecycle
// transitions, occasional failures, transformations — and procedural births.
export function evolveCompetitors(competitors, worldState) {
  const tick = (worldState?.tick_count || 0) + 1;
  const out = { evolved: [], births: [], chronicle: [] };
  const active = competitors.filter((c) => c.active !== false && c.lifecycle_stage !== 'failed');

  for (const c of active) {
    const next = { ...c };
    next.last_evolved_tick = tick;

    const delta = (Math.random() * 2 - 1) * 5 + (c.growth_rate || 10) * 0.2;
    next.market_share = clamp((c.market_share || 5) + delta * 0.3, 0.1, 60);
    next.revenue = Math.max(0, Math.round((c.revenue || 1000000) * (1 + (c.growth_rate || 10) / 100)));
    next.cash = Math.round((c.cash || 0) + next.revenue * ((c.profit_margin || 10) / 100) - (c.employees || 100) * 5000);
    next.growth_rate = clamp((c.growth_rate || 10) + (Math.random() * 6 - 3) + (c.innovation_ability > 60 ? 2 : 0), -10, 60);
    next.reputation = clamp((c.reputation || 60) + (Math.random() * 4 - 2) + (c.strategy === 'premium' ? 1 : 0));
    next.tech_level = clamp((c.tech_level || 40) + (c.strategy === 'innovation' ? 3 : 1) + (c.innovation_ability > 60 ? 1 : 0));

    const stage = c.lifecycle_stage;
    if (stage === 'startup' && next.market_share > 8 && Math.random() < 0.4) next.lifecycle_stage = 'growth';
    else if (stage === 'growth' && next.market_share > 20 && Math.random() < 0.3) next.lifecycle_stage = 'enterprise';
    else if (stage === 'enterprise' && next.growth_rate < 0 && Math.random() < 0.3) next.lifecycle_stage = 'decline';
    else if (stage === 'decline' && next.cash < 0 && Math.random() < 0.5) {
      next.lifecycle_stage = 'failed'; next.active = false;
      out.chronicle.push({ headline: `${next.name} collapsed after sustained losses`, type: 'economic', impact: 'significant' });
    } else if (stage === 'decline' && Math.random() < 0.3) {
      next.lifecycle_stage = 'transformed';
      out.chronicle.push({ headline: `${next.name} reinvented itself through transformation`, type: 'technology', impact: 'transformative' });
    }

    if (Math.random() < 0.25) {
      const mem = pick(RIVAL_MEMORIES).replace(/{name}/g, next.name);
      next.rival_memory = [...(c.rival_memory || []), mem].slice(-5);
    }
    out.evolved.push(next);
  }

  const birthChance = ((worldState?.investment_activity || 50) - 40) / 100;
  if (Math.random() < Math.max(0.05, birthChance)) {
    const newbie = generateCompetitor(worldState);
    out.births.push(newbie);
    out.chronicle.push({ headline: `${newbie.name} entered the ${newbie.industry} market`, type: 'economic', impact: 'significant' });
  }
  return out;
}

export const MARKET_REACTION = ['New Competitor Appears', 'Prices Change', 'Consumers React', 'Companies Adapt', 'Investment Shifts', 'New Opportunities Created'];

export const STAGE_META = {
  startup: { label: 'Startup', color: 'text-amber-300', bar: 'bg-amber-500' },
  growth: { label: 'Growth', color: 'text-emerald-300', bar: 'bg-emerald-500' },
  enterprise: { label: 'Enterprise', color: 'text-cyan-300', bar: 'bg-cyan-500' },
  decline: { label: 'Decline', color: 'text-orange-300', bar: 'bg-orange-500' },
  transformed: { label: 'Transformed', color: 'text-purple-300', bar: 'bg-purple-500' },
  failed: { label: 'Failed', color: 'text-gray-500', bar: 'bg-gray-600' },
};