// Civilization Intelligence Layer — simulation engine for a living, evolving world.

export const ERAS = [
  { key: 'early', label: 'Early Economy', threshold: 0, desc: 'Basic production · Local trade' },
  { key: 'industrial', label: 'Industrial Era', threshold: 25, desc: 'Factories · Mass production' },
  { key: 'digital', label: 'Digital Era', threshold: 55, desc: 'Data · Software · Networks' },
  { key: 'advanced', label: 'Advanced Era', threshold: 80, desc: 'Automation · AI · New industries' },
  { key: 'player_future', label: 'Player-Created Future', threshold: 100, desc: 'Player-defined civilization' },
];

export function eraForTech(tech) {
  let era = ERAS[0];
  for (const e of ERAS) if ((tech || 0) >= e.threshold) era = e;
  return era;
}

export function nextEra(tech) {
  for (const e of ERAS) if ((tech || 0) < e.threshold) return e;
  return null;
}

export const DEV_TREE = [
  { key: 'energy', label: 'Energy', nodes: ['Generation', 'Storage', 'Efficiency'], base: 12 },
  { key: 'transportation', label: 'Transportation', nodes: ['Vehicles', 'Infrastructure', 'Logistics'], base: 18 },
  { key: 'computing', label: 'Computing', nodes: ['Software', 'Automation', 'Intelligence'], base: 6 },
  { key: 'medicine', label: 'Medicine', nodes: ['Research', 'Healthcare Systems'], base: 2 },
  { key: 'manufacturing', label: 'Manufacturing', nodes: ['Materials', 'Production Methods'], base: 22 },
];

export function devTreeProgress(tech) {
  return DEV_TREE.map((c) => ({ ...c, progress: Math.min(100, Math.round(c.base + (tech || 0) * 0.78)) }));
}

export const INDUSTRY_CHAIN = ['Mining', 'Materials', 'Manufacturing', 'Software', 'Transportation', 'Sales', 'Maintenance', 'Recycling'];

export function defaultWorldState() {
  return {
    state_key: 'global',
    era: 'early',
    tech_progress: 10,
    population: 50000,
    economy_health: 60,
    employment_rate: 65,
    consumer_confidence: 55,
    investment_activity: 50,
    industry_health: 58,
    market_sentiment: 52,
    world_trust: 60,
    stability: 62,
    innovation_rate: 40,
    tick_count: 0,
    active_events: [],
  };
}

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, n));
const rnd = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Advance the simulation one tick: tech, economy, society evolve and emergent
// events are generated from current conditions. Returns next state + chronicle entries.
export function advanceSimulation(state) {
  const s = { ...state };
  s.tick_count = (s.tick_count || 0) + 1;
  const prevEra = eraForTech(s.tech_progress).key;

  s.tech_progress = clamp((s.tech_progress || 0) + rnd(1, 4));
  s.innovation_rate = clamp((s.innovation_rate || 40) + rnd(-2, 4) + (s.tech_progress > 70 ? 2 : 0));
  s.economy_health = clamp((s.economy_health || 60) + rnd(-4, 5) + (s.innovation_rate > 60 ? 1 : -1));
  s.employment_rate = clamp((s.employment_rate || 65) + rnd(-3, 3) + (s.economy_health > 60 ? 1 : -1));
  s.consumer_confidence = clamp((s.consumer_confidence || 55) + rnd(-3, 3) + Math.round((s.economy_health - 60) / 10));
  s.investment_activity = clamp((s.investment_activity || 50) + rnd(-3, 4) + (s.innovation_rate > 55 ? 1 : 0));
  s.industry_health = clamp((s.industry_health || 58) + rnd(-4, 4) + (s.economy_health > 55 ? 1 : -1));
  s.market_sentiment = clamp((s.market_sentiment || 52) + rnd(-3, 3) + Math.round((s.economy_health + s.consumer_confidence - 120) / 15));
  s.world_trust = clamp((s.world_trust || 60) + rnd(-2, 3) + (s.stability > 60 ? 1 : 0));
  s.stability = clamp((s.stability || 62) + rnd(-3, 3) + (s.employment_rate > 55 ? 1 : -1));
  s.population = Math.max(1000, (s.population || 50000) + rnd(200, 1500) + Math.round((s.stability - 50) * 10));
  s.era = eraForTech(s.tech_progress).key;

  const events = [];
  const add = (title, type, chain) => events.push({ title, type, chain });
  if (s.industry_health < 40) add('Manufacturing Supply Shortage', 'economic', ['Production loss', 'Supply shortage', 'Price increase', 'Competitor opportunity', 'New investment']);
  if (s.employment_rate < 45) add('Labor Market Crisis', 'social', ['Rising unemployment', 'Reduced spending', 'Business revenue drop', 'Hiring freezes', 'Recovery programs']);
  if (s.investment_activity > 75) add('Investment Boom', 'economic', ['Capital inflow', 'New companies forming', 'Competition increase', 'Innovation acceleration', 'Market transformation']);
  if (s.stability < 38) add('Social Unrest', 'social', ['Public dissatisfaction', 'Protests', 'Policy response', 'Reform', 'Stability recovery']);
  if (s.innovation_rate > 78 && s.tech_progress > 60) add('Technology Disruption', 'technology', ['New technology emerges', 'Old industries adapt', 'Jobs shift', 'Consumer behavior changes', 'New industries form']);
  if (s.market_sentiment > 78) add('Market Surge', 'market', ['Investor optimism', 'Asset values rise', 'Expansion funding', 'New projects launched', 'Economic growth']);
  if (s.market_sentiment < 32) add('Market Downturn', 'market', ['Investor caution', 'Reduced spending', 'Business contraction', 'Innovation pressure', 'Recovery emerges']);
  s.active_events = events.slice(0, 4);

  const chronicleEntries = [];
  const eraChanged = s.era !== prevEra;
  if (eraChanged) chronicleEntries.push({ tick: s.tick_count, era: s.era, headline: `Civilization entered the ${eraForTech(s.tech_progress).label}`, type: 'era', impact: 'transformative' });
  events.forEach((e) => chronicleEntries.push({ tick: s.tick_count, era: s.era, headline: e.title, type: e.type, impact: e.type === 'technology' ? 'transformative' : 'significant' }));

  s.last_tick_at = new Date().toISOString();
  return { state: s, chronicleEntries, eraChanged };
}

// Simulation Decision Engine — reasons about the top detected situation.
function pipeline(situation, choices, risk, resources, expected, decision, reaction) {
  return { situation, choices, risk, resources, expected, decision, reaction };
}

export function detectSituation(state) {
  if (!state) return null;
  if (state.industry_health < 45) return pipeline('Manufacturing supply strain detected', ['Invest in local suppliers', 'Raise prices', 'Automate production'], 'high', 'Capital + materials', 'Short-term cost rise, long-term resilience', 'Diversify supply network', 'New suppliers emerge, prices stabilize');
  if (state.employment_rate < 50) return pipeline('Labor shortage emerging', ['Raise wages', 'Train new workers', 'Automate roles'], 'medium', 'Capital + training time', 'Higher retention, cost increase', 'Invest in workforce training', 'Employment & spending recover');
  if (state.investment_activity > 72) return pipeline('Capital surplus available', ['Expand operations', 'Acquire competitor', 'Fund R&D'], 'medium', 'Excess capital', 'Growth + market share', 'Fund R&D and expansion', 'New industries form');
  if (state.stability < 45) return pipeline('Social stability declining', ['Policy reform', 'Infrastructure investment', 'Community programs'], 'high', 'Public funds + trust', 'Improved satisfaction', 'Launch reform package', 'Stability recovers');
  return pipeline('Stable growth conditions', ['Reinvest profits', 'Enter new market', 'Build reserves'], 'low', 'Surplus revenue', 'Sustainable expansion', 'Reinvest in innovation', 'Innovation accelerates');
}

export function computeIntelligenceScore(player, properties = [], employment = null) {
  let score = 40;
  score += Math.min(25, (player?.level || 1) * 0.5);
  score += Math.min(20, (player?.reputation || 0) * 0.2);
  score += Math.min(15, properties.length * 3);
  score += Math.min(10, (employment?.career_level || 1) * 1.5);
  return Math.min(100, Math.round(score));
}

export function intelligenceTier(score) {
  if (score >= 80) return { label: 'Strategic Mastermind', color: 'text-emerald-400' };
  if (score >= 60) return { label: 'Strategic Thinker', color: 'text-cyan-400' };
  if (score >= 40) return { label: 'Capable Operator', color: 'text-amber-400' };
  return { label: 'Emerging Strategist', color: 'text-gray-400' };
}