import { base44 } from '@/api/base44Client';

export const DAYS_PER_YEAR = 30;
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

export function defaultLifeState(player) {
  return {
    player_id: player.id,
    username: player.username || 'Citizen',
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
    life_events: [],
    last_tick_at: new Date().toISOString(),
  };
}

// Fields safe to send back to the database (never id / audit fields).
export const LIFE_PERSIST_FIELDS = [
  'player_id', 'username', 'age', 'day_count', 'time_of_day',
  'energy', 'hunger', 'health', 'happiness', 'social',
  'career', 'relationship_status', 'partner_name', 'children',
  'life_stage', 'life_events', 'last_tick_at',
];

export function toPersist(state) {
  const out = {};
  for (const key of LIFE_PERSIST_FIELDS) {
    if (state[key] !== undefined) out[key] = state[key];
  }
  return out;
}

// Advance the simulation by one hour. Returns { state, events }.
export function tick(state) {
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
    }
  }

  if (s.hunger < 20) s.health = clamp(s.health - 2);
  if (s.energy < 15) s.health = clamp(s.health - 1);
  if (s.happiness < 20) s.health = clamp(s.health - 1);

  if (s.health <= 0) {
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

// Returns the canonical life record for a player, creating it once if missing.
export async function ensureLifeSim(player) {
  const existing = await base44.entities.LifeSim.filter({ player_id: player.id });
  if (existing.length > 0) {
    const sorted = [...existing].sort(
      (a, b) => new Date(a.created_date || 0) - new Date(b.created_date || 0)
    );
    return sorted[0];
  }
  return base44.entities.LifeSim.create(defaultLifeState(player));
}