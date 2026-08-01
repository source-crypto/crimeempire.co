// Dynamic Competitor Generation Engine — procedural rivals, DNA, strategies & evolution.

const NAME_PREFIX = ['Nova', 'Apex', 'Helix', 'Vertex', 'Quantum', 'Orion', 'Pulse', 'Aether', 'Titan', 'Cortex', 'Vanta', 'Stellar', 'Forge', 'Nexus', 'Zenith', 'Stratos', 'Pyra', 'Obsidian'];
const NAME_SUFFIX = ['Dynamics', 'Systems', 'Industries', 'Labs', 'Robotics', 'Technologies', 'Holdings', 'Motors', 'Energy', 'Works', 'Networks', 'Group', 'Foundry', 'Analytics'];
const INDUSTRIES = ['Advanced Manufacturing', 'Automation', 'Logistics', 'Energy', 'Technology', 'Robotics', 'Biotechnology', 'Renewable Systems', 'Virtual Entertainment', 'Smart Infrastructure', 'Transportation', 'Retail', 'Finance', 'Agriculture'];
const CEO_STYLES = ['Aggressive Innovator', 'Conservative Strategist', 'Expansionist', 'Specialist', 'Cooperative Builder'];
const STRENGTHS = ['Technology', 'Innovation', 'Cost Efficiency', 'Brand Loyalty', 'Supply Chain', 'R&D', 'Quality', 'Speed'];
const WEAKNESSES = ['High Costs', 'Limited Capital', 'Slow Adaptation', 'Narrow Market', 'Aging Tech', 'Overextended', 'Weak Brand', 'Supply Dependency'];
const GOALS = ['Become Industry Leader', 'Capture Niche Market', 'Expand Internationally', 'Disrupt the Industry', 'Maximize Profitability', 'Dominate Region'];
const HQ_CITIES = ['Neon District', 'Iron Heights', 'Solar Bay', 'Vertex City', 'Harbor Mile', 'Aurora Plains', 'Foundry Row', 'Meridian Core'];
const FIRST_NAMES = ['Kael', 'Vera', 'Dax', 'Lyra', 'Orin', 'Sable', 'Reno', 'Iris', 'Cade', 'Mira', 'Jaxon', 'Nova', 'Thane', 'Wren'];
const LAST_NAMES = ['Voss', 'Kane', 'Mercer', 'Drake', 'Falke', 'Reyes', 'Cross', 'Sterling', 'Vance', 'Quinn', 'Hale', 'Blackwood'];
const NEGOTIATION = ['Aggressive', 'Collaborative', 'Calculated', 'Pragmatic'];

const FEATURES = ['AI-powered', 'Low-energy', 'High-durability', 'Modular', 'Wireless', 'Self-repairing', 'Encrypted', 'Auto-scaling', 'Biometric', 'Solar-charged'];
const CATEGORIES = {
  product: ['Consumer Electronics', 'Smart Home', 'Wearable', 'Appliance'],
  building: ['Office Tower', 'Residential Complex', 'Factory', 'Research Facility'],
  vehicle: ['Electric Sedan', 'Cargo Drone', 'Autonomous Van', 'Hyperloop Pod'],
  technology: ['AI Engine', 'Energy Cell', 'Data Protocol', 'Manufacturing Process'],
};

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

function styleToStrategy(style) {
  if (style === 'Aggressive Innovator') return Math.random() < 0.6 ? 'innovation' : 'expansion';
  if (style === 'Conservative Strategist') return Math.random() < 0.5 ? 'premium' : 'price_competition';
  if (style === 'Expansionist') return 'expansion';
  if (style === 'Specialist') return 'premium';
  return 'partnership';
}

export function generateCompetitorName() {
  return `${pick(NAME_PREFIX)} ${pick(NAME_SUFFIX)}`;
}

function generateFounderName() {
  return `${pick(FIRST_NAMES)} ${pick(LAST_NAMES)}`;
}

export function generateCompetitor(tick) {
  const name = generateCompetitorName();
  const style = pick(CEO_STYLES);
  const industry = pick(INDUSTRIES);
  const innovation = randInt(30, 90);
  return {
    company_name: name,
    industry,
    founder_name: generateFounderName(),
    ceo_style: style,
    headquarters: pick(HQ_CITIES),
    capital: randInt(50000, 800000),
    market_share: randInt(3, 18),
    tech_level: randInt(30, 80),
    strategy: styleToStrategy(style),
    strength: pick(STRENGTHS),
    weakness: pick(WEAKNESSES),
    goal: pick(GOALS),
    cash_reserves: randInt(50000, 500000),
    debt_level: randInt(0, 200000),
    profit_margin: randInt(5, 30),
    growth_rate: randInt(5, 40),
    production_speed: randInt(40, 90),
    quality_rating: randInt(40, 90),
    efficiency: randInt(40, 90),
    supply_chain_strength: randInt(40, 90),
    risk_tolerance: randInt(30, 90),
    innovation_ability: innovation,
    adaptability: randInt(40, 90),
    negotiation_style: pick(NEGOTIATION),
    lifecycle_stage: 'startup',
    reputation: randInt(40, 70),
    founded_tick: tick,
    status: 'active',
    memory: [{ tick, note: `${name} founded in the ${industry} sector under ${style} leadership.` }],
    rivalry_score: randInt(10, 40),
  };
}

function generateProductName(type) {
  const adj = pick(NAME_PREFIX);
  if (type === 'product') return `${adj} ${pick(['Hub', 'Sleeve', 'Core', 'Deck', 'Link'])}`;
  if (type === 'building') return `${adj} ${pick(['Tower', 'Complex', 'Plaza', 'Campus'])}`;
  if (type === 'vehicle') return `${adj} ${pick(['S1', 'VX', 'GT', 'Zero'])}`;
  return `${adj} ${pick(['Engine', 'Protocol', 'Matrix', 'Lattice'])}`;
}

export function generateProduct(manufacturer, tick) {
  const itemType = pick(['product', 'building', 'vehicle', 'technology']);
  const quality = randInt(30, 95);
  const cost = randInt(100, 5000);
  const price = Math.round(cost * (1 + randInt(10, 60) / 100));
  return {
    name: generateProductName(itemType),
    item_type: itemType,
    category: pick(CATEGORIES[itemType]),
    manufacturer,
    quality,
    cost,
    price,
    demand: randInt(20, 90),
    brand_value: randInt(20, 80),
    lifecycle_stage: 'launch',
    features: [pick(FEATURES), pick(FEATURES)],
    created_tick: tick,
  };
}

// Advance all active competitors one tick: market share shifts, capital evolves,
// life-cycles progress, some fail / transform / become leaders.
export function evolveCompetitors(competitors, tick) {
  const events = [];
  const updated = competitors.filter((c) => c.status === 'active').map((c) => {
    const u = { ...c, memory: [...(c.memory || [])] };
    let msDelta = 0;
    if (u.strategy === 'expansion') msDelta = 2;
    else if (u.strategy === 'innovation') msDelta = u.innovation_ability > 60 ? 3 : 1;
    else if (u.strategy === 'price_competition') { msDelta = 1; u.profit_margin = Math.max(2, (u.profit_margin || 10) - 2); }
    else if (u.strategy === 'premium') msDelta = u.quality_rating > 70 ? 1.5 : 0;
    else if (u.strategy === 'partnership') msDelta = 1;
    if (u.innovation_ability < 35) msDelta -= 2;
    u.market_share = Math.max(0, Math.min(100, (u.market_share || 0) + msDelta + (Math.random() - 0.5)));

    const revenue = ((u.profit_margin || 10) / 100) * (u.market_share || 0) * 10000;
    u.capital = Math.round((u.capital || 0) + revenue - randInt(2000, 8000));
    u.cash_reserves = Math.round((u.cash_reserves || 0) + revenue * 0.5);

    const addNote = (note) => { u.memory.push({ tick, note }); u.memory = u.memory.slice(-6); };

    if (u.lifecycle_stage === 'startup' && u.market_share > 10) { u.lifecycle_stage = 'growth'; addNote(`${u.company_name} entered the growth phase.`); }
    else if (u.lifecycle_stage === 'growth' && u.market_share > 30) { u.lifecycle_stage = 'enterprise'; addNote(`${u.company_name} reached enterprise scale.`); }
    else if (u.lifecycle_stage === 'enterprise' && u.innovation_ability < 30) { u.lifecycle_stage = 'decline'; addNote(`${u.company_name} entered decline.`); }
    else if (u.lifecycle_stage === 'decline' && Math.random() < 0.4) {
      u.lifecycle_stage = 'transformation';
      u.innovation_ability = Math.min(95, (u.innovation_ability || 30) + 20);
      addNote(`${u.company_name} reinvented itself through transformation.`);
      events.push({ type: 'transform', company: u.company_name });
    }

    if (u.capital < 1000) {
      u.status = 'failed'; u.lifecycle_stage = 'failed';
      addNote(`${u.company_name} collapsed due to insolvency.`);
      events.push({ type: 'failure', company: u.company_name });
    } else if (u.market_share > 50) {
      u.status = 'leader';
      addNote(`${u.company_name} became an industry leader.`);
      events.push({ type: 'leader', company: u.company_name });
    }
    u.rivalry_score = Math.min(100, (u.rivalry_score || 10) + randInt(0, 3));
    return u;
  });
  return { updated, events };
}

export const MARKET_REACTION = ['New Competitor Appears', 'Prices Change', 'Consumers React', 'Companies Adapt', 'Investment Shifts', 'New Opportunities Created'];

export const STRATEGY_LABEL = {
  expansion: 'Expansion',
  innovation: 'Innovation',
  price_competition: 'Price Competition',
  premium: 'Premium',
  partnership: 'Partnership',
};

export const STAGE_LABEL = {
  startup: 'Startup', growth: 'Growth', enterprise: 'Enterprise', decline: 'Decline', transformation: 'Transformation', failed: 'Failed',
};