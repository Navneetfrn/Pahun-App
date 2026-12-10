/** Artisans are always paid in ₹. Patrons see a second currency alongside. */
export type Currency = 'USD' | 'EUR' | 'GBP' | 'AED';

/** Fallback rates (₹ per unit). The API's /rates endpoint replaces these at runtime. */
export const RATES: Record<Currency, { sym: string; inrPer: number }> = {
  USD: { sym: '$', inrPer: 88 },
  EUR: { sym: '€', inrPer: 95 },
  GBP: { sym: '£', inrPer: 112 },
  AED: { sym: 'AED ', inrPer: 24 },
};

export const inr = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
export const foreign = (n: number, c: Currency) => RATES[c].sym + Math.round(n / RATES[c].inrPer).toLocaleString('en-US');
export const dualPrice = (n: number, c: Currency) => `${foreign(n, c)} · ${inr(n)}`;

/** Split shown to patrons and artisans: 92% to the artisan, 8% to the craft community fund. */
export const ARTISAN_SHARE = 0.92;
export const splitAmount = (total: number) => {
  const artisan = Math.round(total * ARTISAN_SHARE);
  return { artisan, fund: total - artisan };
};
