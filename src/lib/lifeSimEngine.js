import { base44 } from '@/api/base44Client';

const DAYS_PER_YEAR = 30;
const clamp = (v) => Math.max(0, Math.min(100, v));

const FIRST_NAMES = ['Alex','Sam','Jordan','Casey','Morgan','Riley','Taylor','Jamie','Avery','Quinn','Drew','Reese','Skyler','Parker','Rowan','Sage'];
const randomName = () => `${FIRST_NAMES[Math.floor(Math.random()*FIRST_NAMES.length)]} ${String.fromCharCode(65+Math.floor(Math.random()*26))}.`;

export function lifeStageFor(age) {
  if (age < 18) return 'youth';
  if (age < 30) return 'young_adult';
  if (age < 50) return 'adult';
  if (age < 65) return 'middle_aged';
  return 'senior';
}

// Advance one hour. Returns { state, events }.
export function tick(state) {
  const s = { ...state };
  s.time_of_day = (s.time_of_day ?? 8) + 1;
  s.energy = clamp((s.energy ?? 80) - 1);
  s.hunger = clamp((s.hunger ?? 70) - 2);
  s.happiness = clamp((s.happiness ?? 70) - 1);
  s.social = clamp((s.social ?? 50) - 1);
  const events = [];
  if (s.time_of_day >= 24) {
    s.time_of_day = 0;
    s.day_count = (s.day_count ?? 1) + 1;
    s.energy = clamp(s.energy - 5);
    s.hunger = clamp(s.hunger - 10);
    if (s.day_count % DAYS_PER_YEAR === 0) {
      s.age = (s.age ?? 18) + 1;
      events.push({ day: s.day_count, title: `Happy Birthday — you turned ${s.age}.`, type: 'milestone' });
    }
  }
  if ((s.hunger ?? 70) < 20) s.health = clamp((s.health ?? 80) - 2);
  if ((s.energy ?? 80) < 15) s.health = clamp((s.health ?? 80) - 1);
  if ((s.happiness ?? 70) < 20) s.health = clamp((s.health ?? 80) - 1);
  s.life_stage = lifeStageFor(s.age ?? 18);
  return { state: s, events };
}

export const ACTIONS = {
  sleep:    { label: 'Sleep',     icon: 'Moon',      energy: 35, health: 3, time: 8, desc: 'Recharge energy' },
  eat:      { label: 'Eat',       icon: 'Utensils',  hunger: 30, cost: 50, time: 1, desc: 'Costs $50' },
  work:     { label: 'Work',      icon: 'Briefcase', energy: -15, happiness: -2, social: 5, time: 8, desc: 'Earn income' },
  socialize:{ label: 'Socialize', icon: 'Users',     social: 20, happiness: 10, energy: -5, cost: 20, time: 2, desc: 'Costs $20' },
  exercise: { label: 'Exercise',  icon: 'Dumbbell',  health: 10, happiness: 5, energy: -10, time: 1, desc: 'Boost health' },
  relax:    { label: 'Relax',     icon: 'Sofa',      happiness: 15, energy: 5, time: 2, desc: 'Unwind' },
};

export function applyAction(state, actionKey, employment) {
  const a = ACTIONS[actionKey];
  if (!a) return null;
  let s = { ...state };
  const events = [];
  for (let i = 0; i < a.time; i++) {
    const r = tick(s);
    s = r.state;
    events.push(...r.events);
  }
  if (a.energy) s.energy = clamp(s.energy + a.energy);
  if (a.hunger) s.hunger = clamp(s.hunger + a.hunger);
  if (a.happiness) s.happiness = clamp(s.happiness + a.happiness);
  if (a.health) s.health = clamp(s.health + a.health);
  if (a.social) s.social = clamp(s.social + a.social);
  s.life_stage = lifeStageFor(s.age ?? 18);
  s.last_tick_at = new Date().toISOString();

  let playerDelta = 0;
  let transaction = null;
  let message = `${a.label} complete.`;
  if (a.cost) { playerDelta -= a.cost; message = `${a.label} — spent $${a.cost}.`; }
  if (actionKey === 'work') {
    const income = employment?.salary || 200;
    playerDelta += income;
    message = `Worked a shift — earned $${income}.`;
    transaction = { transaction_type: 'crew_payment', amount: income, description: 'Life-sim shift income' };
  }
  // Random life events
  if (actionKey === 'socialize' && Math.random() < 0.18 && s.relationship_status === 'single') {
    const name = randomName();
    s.relationship_status = 'dating';
    s.partner_name = name;
    s.social = clamp(s.social + 10);
    events.push({ day: s.day_count, title: `You started dating ${name}!`, type: 'social' });
  }
  if (actionKey === 'socialize' && s.relationship_status === 'dating' && Math.random() < 0.1) {
    s.relationship_status = 'married';
    s.happiness = clamp(s.happiness + 15);
    events.push({ day: s.day_count, title: `You and ${s.partner_name} got married!`, type: 'social' });
  }
  if (actionKey === 'work' && Math.random() < 0.08) {
    s.happiness = clamp(s.happiness + 10);
    events.push({ day: s.day_count, title: 'You received a performance bonus!', type: 'career' });
  }
  s.life_events = [...(s.life_events || []), ...events].slice(-30);
  return { state: s, playerDelta, transaction, events, message };
}

// Persist helpers
export async function ensureLifeSim(player) {
  const existing = await base44.entities.LifeSim.filter({ player_id: player.id });
  if (existing[0]) return existing[0];
  return base44.entities.LifeSim.create({
    player_id: player.id,
    username: player.username,
    age: 18, day_count: 1, time_of_day: 8,
    energy: 80, hunger: 70, happiness: 70, health: 80, social: 50,
    career: 'Unemployed', relationship_status: 'single', children: 0,
    life_stage: 'youth', life_events: [],
  });
}