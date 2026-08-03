// Automated tax engine — deducts a percentage from lawful employees' payouts
// and deposits it into the city's central treasury account.
import { base44 } from '@/api/base44Client';

const DEFAULT_TAX_RATE = 18;

export async function getCityTreasury() {
  const existing = await base44.entities.CityTreasury.list('-created_date', 1);
  if (existing[0]) return existing[0];
  return base44.entities.CityTreasury.create({
    city_name: 'Underworld City',
    current_tax_rate: DEFAULT_TAX_RATE,
  });
}

// Process a single lawful payroll record: record tax history + deposit into treasury.
export async function processPayrollTax({ employment, calc, playerId, treasury }) {
  if (!calc.lawful || calc.tax <= 0) return null;
  const cycle = new Date().toISOString().slice(0, 7);
  const history = await base44.entities.TaxHistory.create({
    tax_type: 'payroll',
    payer_id: playerId,
    payer_name: employment.username || 'Employee',
    employer_id: employment.employer_id,
    gross_amount: calc.gross,
    tax_rate: treasury.current_tax_rate || DEFAULT_TAX_RATE,
    tax_amount: calc.tax,
    net_amount: calc.net,
    treasury_id: treasury.id,
    cycle,
    description: `Lawful payroll tax — ${employment.career_path}`,
  });
  const rev = treasury.revenue_breakdown || {};
  await base44.entities.CityTreasury.update(treasury.id, {
    balance: (treasury.balance || 0) + calc.tax,
    total_collected: (treasury.total_collected || 0) + calc.tax,
    revenue_breakdown: { ...rev, payroll: (rev.payroll || 0) + calc.tax },
  });
  return history;
}