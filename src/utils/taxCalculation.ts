import { IncomeDetails, Deductions, TaxCalculation, TaxSlab, TaxRegime } from '../types/tax';

const NEW_REGIME_SLABS = [
  { from: 0, to: 400000, rate: 0 },
  { from: 400000, to: 800000, rate: 0.05 },
  { from: 800000, to: 1200000, rate: 0.10 },
  { from: 1200000, to: 1600000, rate: 0.15 },
  { from: 1600000, to: 2000000, rate: 0.20 },
  { from: 2000000, to: 2400000, rate: 0.25 },
  { from: 2400000, to: null, rate: 0.30 },
];

const OLD_REGIME_SLABS = [
  { from: 0, to: 250000, rate: 0 },
  { from: 250000, to: 500000, rate: 0.05 },
  { from: 500000, to: 1000000, rate: 0.20 },
  { from: 1000000, to: null, rate: 0.30 },
];

function calcSlabTax(
  income: number,
  slabs: typeof NEW_REGIME_SLABS,
): { tax: number; breakdown: TaxSlab[] } {
  let tax = 0;
  const breakdown: TaxSlab[] = [];
  for (const slab of slabs) {
    if (income <= slab.from) break;
    const upper = slab.to ?? Infinity;
    const incomeInSlab = Math.min(income, upper) - slab.from;
    const taxAmount = incomeInSlab * slab.rate;
    tax += taxAmount;
    breakdown.push({ from: slab.from, to: slab.to, rate: slab.rate, incomeInSlab, taxAmount });
  }
  return { tax, breakdown };
}

function calcSurcharge(taxableIncome: number, taxAfterRebate: number, regime: TaxRegime): number {
  if (taxableIncome <= 5000000) return 0;
  if (taxableIncome <= 10000000) return taxAfterRebate * 0.1;
  if (taxableIncome <= 20000000) return taxAfterRebate * 0.15;
  if (taxableIncome <= 50000000) return taxAfterRebate * 0.25;
  return taxAfterRebate * (regime === 'new' ? 0.25 : 0.37);
}

export function calcHRAExemption(
  hraReceived: number,
  basicSalary: number,
  rentPaidMonthly: number,
  isMetro: boolean,
): number {
  if (rentPaidMonthly === 0) return 0;
  const annualRent = rentPaidMonthly * 12;
  const rule1 = hraReceived;
  const rule2 = basicSalary * (isMetro ? 0.5 : 0.4);
  const rule3 = Math.max(0, annualRent - basicSalary * 0.1);
  return Math.min(rule1, rule2, rule3);
}

export function calculateTax(
  income: IncomeDetails,
  deductions: Deductions,
  regime: TaxRegime,
): TaxCalculation {
  const hpIncome = Math.max(
    0,
    income.rentalIncome - income.municipalTax - Math.min(income.homeLoanInterest, 200000),
  );

  const grossIncome =
    income.grossSalary +
    income.otherAllowances +
    hpIncome +
    income.shortTermGains +
    income.longTermGains +
    income.businessIncome +
    income.interestIncome +
    income.dividendIncome +
    income.otherIncome;

  const standardDeduction = regime === 'new' ? 75000 : 50000;

  let hraExemption = 0;
  let otherDeductions = 0;

  if (regime === 'old') {
    hraExemption = calcHRAExemption(
      income.hraReceived,
      income.basicSalary,
      deductions.rentPaidMonthly,
      deductions.isMetroCity,
    );

    const section80C = Math.min(
      deductions.epf +
        deductions.ppf +
        deductions.elss +
        deductions.liPremium +
        deductions.nsc +
        deductions.housingLoanPrincipal +
        deductions.tuitionFees +
        deductions.sukanyaSamridhi +
        deductions.otherSection80C,
      150000,
    );
    const section80D =
      Math.min(deductions.selfHealthInsurance, 25000) +
      Math.min(deductions.parentHealthInsurance, 25000);
    const section80CCD1B = Math.min(deductions.npsContribution, 50000);

    otherDeductions =
      section80C + section80D + section80CCD1B + deductions.educationLoanInterest + deductions.donations80G;
  }

  const totalDeductions = standardDeduction + hraExemption + otherDeductions;
  const taxableIncome = Math.max(0, grossIncome - totalDeductions);

  const slabs = regime === 'new' ? NEW_REGIME_SLABS : OLD_REGIME_SLABS;
  const { tax: basicTax, breakdown: slabBreakdown } = calcSlabTax(taxableIncome, slabs);

  let rebate87A = 0;
  if (regime === 'new' && taxableIncome <= 1200000) {
    rebate87A = basicTax;
  } else if (regime === 'old' && taxableIncome <= 500000) {
    rebate87A = Math.min(basicTax, 12500);
  }

  const taxAfterRebate = Math.max(0, basicTax - rebate87A);
  const surcharge = calcSurcharge(taxableIncome, taxAfterRebate, regime);
  const cess = (taxAfterRebate + surcharge) * 0.04;
  const totalTax = taxAfterRebate + surcharge + cess;

  return {
    regime,
    grossIncome,
    standardDeduction,
    hraExemption,
    otherDeductions,
    totalDeductions,
    taxableIncome,
    basicTax,
    rebate87A,
    taxAfterRebate,
    surcharge,
    cess,
    totalTax,
    effectiveRate: grossIncome > 0 ? (totalTax / grossIncome) * 100 : 0,
    monthlyTax: totalTax / 12,
    slabBreakdown,
  };
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(amount: number): string {
  return new Intl.NumberFormat('en-IN').format(Math.round(amount));
}
