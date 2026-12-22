import { base44 } from '@/api/base44Client';

export const DAYS_PER_YEAR = 6;
export const MAX_AGE = 90;
export const NEED_KEYS = ['energy', 'hunger', 'health', 'happiness', 'social'];

export const clamp = (v, min = 0, max = 100) => {
  const n = Number.isFinite(v) ? v : 0;
  return Math.max(min, Math.min(max, n));
};

const num = (v, fallback) => (Number.isFinite(v) ? v : fallback);

const FIRST_NAMES = ['Alex','Sam','Jordan','Casey','Morgan','Riley','Taylor','Jamie','Avery','Quinn','Drew','Reese','Skyler','Parker','Rowan','Sage'];
const randomName = () => `${FIRST_NAMES[Math.floor(Math.random() * FIRST_NAMES.length)]} ${String.fromCharCode(65 + Math.floor(Math.random() * 26))}.`;

export function lifeStageFor(age) {
  const a = num(age, 18);
  if (a < 18) return 'youth';
  if (a < 30) return 'young_adult';
  if (a < 50) return 'adult';
  if (a < 65) return 'middle_aged';
  return 'senior';
}

// Probability of dying on the next birthday. 0 below 60, guaranteed by MAX_AGE.
// A well-cared-for life typically reaches the mid-70s; neglect hastens the end.
export function deathChanceFor(age, health = 100) {
  const a = num(age, 18);
  if (a < 60) return 0;
  if (a >= MAX_AGE) return 1;
  const base = Math.pow(Math.max(0, (a - 62) / (MAX_AGE - 62)), 2.5);
  const frailty = (100 - clamp(health)) / 600;
  return Math.min(1, base + frailty);
}

export function defaultLifeState(player) {
  return {
    player_id: player.id,
    username: player.username || 'Citizen',
    generation: 1,
    status: 'alive',
    age: 18,
    day_count: 1,
    time_of_day: 8,
    energy: 80,
    hunger: 70,
    happiness: 70,
    health: 80,
    social: 50,
    career: 'Unemployed',
    relationship_status: 'single',
    partner_name: '',
    children: 0,
    life_stage: 'youth',
    inheritance_received: 0,
    life_events: [],
    last_tick_at: new Date().toISOString(),
  };
}

export const LIFE_PERSIST_FIELDS = [
  'player_id', 'username', 'generation', 'status', 'age', 'day_count', 'time_of_day',
  'energy', 'hunger', 'health', 'happiness', 'social',
  'career', 'relationship_status', 'partner_name', 'children',
  'life_stage', 'death_age', 'death_day', 'death_cause', 'inheritance_received',
  'life_events', 'last_tick_at',
];

export function toPersist(state) {
  const out = {};
  for (const key of LIFE_PERSIST_FIELDS) {
    if (state[key] !== undefined) out[key] = state[key];
  }
  return out;
}

function markDead(s, events, cause) {
  s.status = 'deceased';
  s.health = 0;
  s.death_age = s.age;
  s.death_day = s.day_count;
  s.death_cause = cause;
  events.push({ day: s.day_count, title: `You passed away at ${s.age} (${cause}).`, type: 'death', death: true });
  return s;
}

// Advance the simulation by one hour. Returns { state, events }.
export function tick(state) {
  if (state.status === 'deceased') return { state, events: [] };

  const events = [];
  const s = {
    ...state,
    age: num(state.age, 18),
    day_count: num(state.day_count, 1),
    time_of_day: num(state.time_of_day, 8),
    energy: num(state.energy, 80),
    hunger: num(state.hunger, 70),
    happiness: num(state.happiness, 70),
    health: num(state.health, 80),
    social: num(state.social, 50),
  };

  s.time_of_day += 1;
  s.energy = clamp(s.energy - 1);
  s.hunger = clamp(s.hunger - 2);
  s.happiness = clamp(s.happiness - 1);
  s.social = clamp(s.social - 1);

  if (s.time_of_day >= 24) {
    s.time_of_day = 0;
    s.day_count += 1;
    s.energy = clamp(s.energy - 5);
    s.hunger = clamp(s.hunger - 10);
    if (s.day_count % DAYS_PER_YEAR === 0) {
      s.age += 1;
      events.push({ day: s.day_count, title: `Happy Birthday — you turned ${s.age}.`, type: 'milestone' });
      if (Math.random() < deathChanceFor(s.age, s.health)) {
        return { state: markDead(s, events, 'Old age'), events };
      }
    }
  }

  if (s.hunger < 20) s.health = clamp(s.health - 2);
  if (s.energy < 15) s.health = clamp(s.health - 1);
  if (s.happiness < 20) s.health = clamp(s.health - 1);

  if (s.health <= 0) {
    if (s.age >= 60) {
      return { state: markDead(s, events, 'Frailty'), events };
    }
    s.health = 40;
    s.energy = clamp(s.energy + 20);
    events.push({ day: s.day_count, title: 'You collapsed from exhaustion and woke up in a clinic ($500 medical bill).', type: 'health', cost: 500 });
  }

  s.life_stage = lifeStageFor(s.age);
  s.last_tick_at = new Date().toISOString();
  return { state: s, events };
}

export const ACTIONS = {
  sleep:     { label: 'Sleep',     icon: 'Moon',      energy: 50, health: 2, time: 8, desc: 'Recharge energy' },
  eat:       { label: 'Eat',       icon: 'Utensils',  hunger: 35, cost: 50, time: 1, desc: 'Costs $50' },
  work:      { label: 'Work',      icon: 'Briefcase', energy: -15, happiness: -3, social: 5, time: 8, desc: 'Earn income' },
  socialize: { label: 'Socialize', icon: 'Users',     social: 25, happiness: 12, energy: -5, cost: 20, time: 2, desc: 'Costs $20' },
  exercise:  { label: 'Exercise',  icon: 'Dumbbell',  health: 8, happiness: 5, energy: -12, time: 1, desc: 'Boost health' },
  relax:     { label: 'Relax',     icon: 'Sofa',      happiness: 18, energy: 8, time: 2, desc: 'Unwind' },
};

export function applyAction(state, actionKey, { employment, wealth = 0 } = {}) {
  const action = ACTIONS[actionKey];
  if (!action) return null;
  if (state.status === 'deceased') {
    return { blocked: true, message: 'This life has ended.', events: [] };
  }

  const cost = action.cost || 0;
  if (cost > wealth) {
    return { blocked: true, message: `You need $${cost} to ${action.label.toLowerCase()}.`, events: [] };
  }

  let s = { ...state };
  const events = [];
  for (let i = 0; i < action.time; i++) {
    const r = tick(s);
    s = r.state;
    events.push(...r.events);
    if (s.status === 'deceased') break;
  }

  if (s.status === 'deceased') {
    s.life_events = [...(state.life_events || []), ...events].slice(-30);
    return { state: s, playerDelta: 0, transaction: null, events, message: 'This life has ended.', dead: true };
  }

  for (const key of NEED_KEYS) {
    const delta = action[key];
    if (delta) s[key] = clamp(num(s[key], 0) + delta);
  }
  s.life_stage = lifeStageFor(num(s.age, 18));

  let playerDelta = 0;
  let transaction = null;
  let message = `${action.label} complete.`;

  if (cost) {
    playerDelta -= cost;
    message = `${action.label} — spent $${cost}.`;
  }

  if (actionKey === 'work') {
    const income = num(employment?.salary, 0) || 200;
    playerDelta += income;
    message = `Worked a shift — earned $${income}.`;
    transaction = { transaction_type: 'enterprise_revenue', amount: income, description: 'Life-sim shift income' };
  }

  const medical = events.reduce((sum, e) => sum + (e.cost || 0), 0);
  if (medical) playerDelta -= medical;

  if (actionKey === 'socialize' && s.relationship_status === 'single' && Math.random() < 0.18) {
    const name = randomName();
    s.relationship_status = 'dating';
    s.partner_name = name;
    s.social = clamp(num(s.social, 0) + 10);
    events.push({ day: s.day_count, title: `You started dating ${name}!`, type: 'social' });
  }
  if (actionKey === 'socialize' && s.relationship_status === 'dating' && Math.random() < 0.1) {
    s.relationship_status = 'married';
    s.happiness = clamp(num(s.happiness, 0) + 15);
    events.push({ day: s.day_count, title: `You and ${s.partner_name} got married!`, type: 'social' });
  }
  if (actionKey === 'work' && Math.random() < 0.08) {
    s.happiness = clamp(num(s.happiness, 0) + 10);
    events.push({ day: s.day_count, title: 'You received a performance bonus!', type: 'career' });
  }

  s.life_events = [...(state.life_events || []), ...events].slice(-30);
  return { state: s, playerDelta, transaction, events, message };
}

// ---- Legacy & inheritance ----

export const LEGACY_TITLES = {
  1: 'A Quiet Life',
  2: 'A Notable Name',
  3: 'A Respected Figure',
  4: 'A City Legend',
  5: 'An Immortal Dynasty',
};

export function legacyScoreFor(life, estate = 0) {
  const years = Math.floor(num(life.day_count, 0) / DAYS_PER_YEAR);
  const wealth = Math.min(5000, Math.floor(Math.max(0, num(estate, 0)) / 1000) * 10);
  const happiness = Math.round(num(life.happiness, 0) * 5);
  const social = Math.round(num(life.social, 0) * 3);
  const family = num(life.children, 0) * 100 + (life.relationship_status === 'married' ? 150 : 0);
  return Math.max(0, Math.round(years * 20 + wealth + happiness + social + family));
}

export function legacyTierFor(score) {
  const s = num(score, 0);
  if (s >= 3000) return 5;
  if (s >= 2000) return 4;
  if (s >= 1200) return 3;
  if (s >= 600) return 2;
  return 1;
}

// A higher legacy tier passes on a larger share of the estate.
export function estateSplit(estate, tier) {
  const e = Math.max(0, Math.round(num(estate, 0)));
  const t = Math.min(5, Math.max(1, num(tier, 1)));
  const passRate = Math.min(0.9, 0.5 + t * 0.08);
  const passed = Math.floor(e * passRate);
  return { passed, taxed: e - passed, passRate };
}

export function buildLegacy(life, estate) {
  const score = legacyScoreFor(life, estate);
  const tier = legacyTierFor(score);
  const { passed, taxed } = estateSplit(estate, tier);
  const years = Math.floor(num(life.day_count, 0) / DAYS_PER_YEAR);
  const age = num(life.death_age, life.age);
  const estateValue = Math.max(0, Math.round(num(estate, 0)));
  return {
    generation: num(life.generation, 1),
    death_age: age,
    death_cause: life.death_cause || 'Unknown',
    lifespan_days: num(life.day_count, 0),
    estate_value: estateValue,
    inherited_wealth: passed,
    legacy_score: score,
    legacy_tier: tier,
    legacy_title: LEGACY_TITLES[tier],
    life_summary: `Generation ${num(life.generation, 1)} lived ${years} years, reaching age ${age}. Estate of $${estateValue.toLocaleString()} was split into $${passed.toLocaleString()} inherited and $${taxed.toLocaleString()} in estate taxes.`,
    last_legacy_event: new Date().toISOString(),
  };
}

export function createHeirLife(player, deceased, inheritance = 0) {
  const generation = num(deceased.generation, 1) + 1;
  const inherited = Math.max(0, Math.round(num(inheritance, 0)));
  return {
    player_id: player.id,
    username: player.username || 'Citizen',
    generation,
    status: 'alive',
    age: 18,
    day_count: 1,
    time_of_day: 8,
    energy: 80,
    hunger: 70,
    happiness: 70,
    health: 80,
    social: 50,
    career: 'Unemployed',
    relationship_status: 'single',
    partner_name: '',
    children: 0,
    life_stage: 'youth',
    inheritance_received: inherited,
    life_events: [{ day: 1, title: `Generation ${generation} begins — you inherit $${inherited.toLocaleString()}.`, type: 'milestone' }],
    last_tick_at: new Date().toISOString(),
  };
}

// Returns the most recent life record for a player, creating the first one if needed.
export async function ensureLifeSim(player) {
  const existing = await base44.entities.LifeSim.filter({ player_id: player.id });
  if (existing.length > 0) {
    const sorted = [...existing].sort((a, b) => {
      const gen = num(b.generation, 1) - num(a.generation, 1);
      if (gen !== 0) return gen;
      return new Date(b.created_date || 0) - new Date(a.created_date || 0);
    });
    return sorted[0];
  }
  return base44.entities.LifeSim.create(defaultLifeState(player));
}