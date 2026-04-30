import { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Info, TrendingDown, TrendingUp } from 'lucide-react';
import Header from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { NumberField } from '../components/ui/FormField';
import { useTax } from '../context/TaxContext';
import { calculateTax, calcHRAExemption, formatCurrency, formatNumber } from '../utils/taxCalculation';
import { IncomeDetails, Deductions, TaxRegime } from '../types/tax';
import clsx from 'clsx';

function AccordionSection({
  title, subtitle, children, defaultOpen = false,
}: {
  title: string; subtitle?: string; children: React.ReactNode; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-slate-200 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(o => !o)}
        className="w-full flex items-center justify-between px-4 py-3.5 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
      >
        <div>
          <p className="text-sm font-semibold text-slate-800">{title}</p>
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {open ? <ChevronUp size={17} className="text-slate-500" /> : <ChevronDown size={17} className="text-slate-500" />}
      </button>
      {open && <div className="p-4 bg-white">{children}</div>}
    </div>
  );
}

function TaxRow({
  label, value, highlight, indent, sub, bold,
}: {
  label: string; value: string; highlight?: boolean; indent?: boolean; sub?: string; bold?: boolean;
}) {
  return (
    <div className={clsx(
      'flex items-start justify-between py-2',
      highlight ? 'bg-blue-50 rounded-lg px-3 -mx-3' : '',
    )}>
      <div className={clsx('text-sm', indent && 'pl-3', bold ? 'font-semibold text-slate-900' : 'text-slate-600')}>
        {label}
        {sub && <span className="block text-xs text-slate-400">{sub}</span>}
      </div>
      <div className={clsx('text-sm font-medium ml-4', bold ? 'text-slate-900 font-bold' : highlight ? 'text-blue-700' : 'text-slate-800')}>
        {value}
      </div>
    </div>
  );
}

function SlabTable({ slabs }: { slabs: ReturnType<typeof calculateTax>['slabBreakdown'] }) {
  if (!slabs.length) return <p className="text-xs text-slate-400 py-2">No tax slabs applicable.</p>;
  return (
    <div className="rounded-lg border border-slate-200 overflow-hidden mt-2">
      <table className="w-full text-xs">
        <thead>
          <tr className="bg-slate-50 text-slate-500">
            <th className="text-left px-3 py-2 font-medium">Income Slab</th>
            <th className="text-right px-3 py-2 font-medium">Rate</th>
            <th className="text-right px-3 py-2 font-medium">Income in Slab</th>
            <th className="text-right px-3 py-2 font-medium">Tax</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {slabs.map((s, i) => (
            <tr key={i} className={s.taxAmount > 0 ? 'text-slate-800' : 'text-slate-400'}>
              <td className="px-3 py-2">
                {formatCurrency(s.from)} – {s.to ? formatCurrency(s.to) : 'Above'}
              </td>
              <td className="px-3 py-2 text-right">{(s.rate * 100).toFixed(0)}%</td>
              <td className="px-3 py-2 text-right">₹{formatNumber(s.incomeInSlab)}</td>
              <td className="px-3 py-2 text-right font-medium">₹{formatNumber(s.taxAmount)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function TaxCalculator() {
  const { income, setIncome, deductions, setDeductions, regime, setRegime } = useTax();

  function setI<K extends keyof IncomeDetails>(k: K, v: IncomeDetails[K]) {
    setIncome({ ...income, [k]: v });
  }
  function setD<K extends keyof Deductions>(k: K, v: Deductions[K]) {
    setDeductions({ ...deductions, [k]: v });
  }

  const hraExemption = useMemo(
    () => calcHRAExemption(income.hraReceived, income.basicSalary, deductions.rentPaidMonthly, deductions.isMetroCity),
    [income.hraReceived, income.basicSalary, deductions.rentPaidMonthly, deductions.isMetroCity],
  );

  const section80CTotal = Math.min(
    deductions.epf + deductions.ppf + deductions.elss + deductions.liPremium +
    deductions.nsc + deductions.housingLoanPrincipal + deductions.tuitionFees +
    deductions.sukanyaSamridhi + deductions.otherSection80C,
    150000,
  );

  const oldCalc = useMemo(() => calculateTax(income, deductions, 'old'), [income, deductions]);
  const newCalc = useMemo(() => calculateTax(income, deductions, 'new'), [income, deductions]);
  const activeCalc = regime === 'new' ? newCalc : oldCalc;

  const savings = Math.abs(oldCalc.totalTax - newCalc.totalTax);
  const betterRegime: TaxRegime = newCalc.totalTax <= oldCalc.totalTax ? 'new' : 'old';

  return (
    <>
      <Header title="Tax Calculator" subtitle="FY 2025-26 · AY 2026-27 · Real-time computation" />
      <main className="flex-1 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="mb-5 flex items-center gap-3 p-4 bg-white border border-slate-200 rounded-xl shadow-sm">
            <span className="text-sm font-medium text-slate-600">Tax Regime:</span>
            <div className="flex rounded-lg border border-slate-200 overflow-hidden">
              {(['new', 'old'] as TaxRegime[]).map(r => (
                <button
                  key={r}
                  onClick={() => setRegime(r)}
                  className={clsx(
                    'px-5 py-2 text-sm font-medium transition-colors',
                    regime === r
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-600 hover:bg-slate-50',
                  )}
                >
                  {r === 'new' ? 'New Regime' : 'Old Regime'}
                </button>
              ))}
            </div>
            <div className="flex items-start gap-1.5 text-xs text-slate-500 ml-2">
              <Info size={13} className="mt-0.5 flex-shrink-0" />
              {regime === 'new'
                ? 'Standard deduction ₹75,000 · No other deductions · Rebate up to ₹12L'
                : 'Standard deduction ₹50,000 · 80C / 80D / HRA & other deductions allowed'}
            </div>
          </div>

          <div className="flex flex-col lg:flex-row gap-5">
            <div className="flex-1 min-w-0 space-y-4">
              <AccordionSection title="Salary Income" subtitle="Annual salary from employer" defaultOpen>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <NumberField label="Gross Salary / CTC" value={income.grossSalary} onChange={v => setI('grossSalary', v)} hint="Total annual package" />
                  <NumberField label="Basic Salary" value={income.basicSalary} onChange={v => setI('basicSalary', v)} hint="Used for HRA calculation" />
                  <NumberField label="HRA Received" value={income.hraReceived} onChange={v => setI('hraReceived', v)} hint="Annual HRA component" />
                  <NumberField label="LTA" value={income.lta} onChange={v => setI('lta', v)} hint="Leave Travel Allowance" />
                  <NumberField label="Other Allowances" value={income.otherAllowances} onChange={v => setI('otherAllowances', v)} hint="Medical, transport, etc." />
                </div>
              </AccordionSection>

              <AccordionSection title="House Property Income" subtitle="Rental income and home loan details">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <NumberField label="Annual Rental Income" value={income.rentalIncome} onChange={v => setI('rentalIncome', v)} />
                  <NumberField label="Municipal Tax Paid" value={income.municipalTax} onChange={v => setI('municipalTax', v)} />
                  <NumberField label="Home Loan Interest" value={income.homeLoanInterest} onChange={v => setI('homeLoanInterest', v)} hint="Max ₹2L deductible" />
                </div>
              </AccordionSection>

              <AccordionSection title="Capital Gains" subtitle="Equity, mutual funds, property">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <NumberField label="Short-term Capital Gains (STCG)" value={income.shortTermGains} onChange={v => setI('shortTermGains', v)} hint="Equity STCG taxed @ 20%" />
                  <NumberField label="Long-term Capital Gains (LTCG)" value={income.longTermGains} onChange={v => setI('longTermGains', v)} hint="LTCG above ₹1.25L taxed @ 12.5%" />
                </div>
              </AccordionSection>

              <AccordionSection title="Business / Professional Income" subtitle="Net profit from business or profession">
                <NumberField label="Net Business Income" value={income.businessIncome} onChange={v => setI('businessIncome', v)} hint="Total profit after allowable expenses" />
              </AccordionSection>

              <AccordionSection title="Other Income" subtitle="Interest, dividends, and miscellaneous">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <NumberField label="Interest Income" value={income.interestIncome} onChange={v => setI('interestIncome', v)} hint="Savings, FD, RD interest" />
                  <NumberField label="Dividend Income" value={income.dividendIncome} onChange={v => setI('dividendIncome', v)} />
                  <NumberField label="Other Income" value={income.otherIncome} onChange={v => setI('otherIncome', v)} hint="Family pension, winnings, etc." />
                </div>
              </AccordionSection>

              {regime === 'old' && (
                <>
                  <AccordionSection title="HRA Exemption Calculator" subtitle="Compute tax-free HRA amount" defaultOpen>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NumberField label="Rent Paid (per month)" value={deductions.rentPaidMonthly} onChange={v => setD('rentPaidMonthly', v)} hint="Monthly rent for rented accommodation" />
                      <div>
                        <label className="label-base">City Type</label>
                        <select
                          className="input-base"
                          value={deductions.isMetroCity ? 'metro' : 'non-metro'}
                          onChange={e => setD('isMetroCity', e.target.value === 'metro')}
                        >
                          <option value="metro">Metro (Mumbai, Delhi, Kolkata, Chennai) — 50%</option>
                          <option value="non-metro">Non-Metro — 40%</option>
                        </select>
                      </div>
                    </div>
                    {deductions.rentPaidMonthly > 0 && (
                      <div className="mt-3 p-3 bg-green-50 border border-green-200 rounded-lg text-sm">
                        <span className="font-medium text-green-800">HRA Exemption: </span>
                        <span className="text-green-700">{formatCurrency(hraExemption)}</span>
                        <span className="text-green-600 text-xs ml-2">
                          (min of HRA received, {deductions.isMetroCity ? '50%' : '40%'} of basic, rent–10% of basic)
                        </span>
                      </div>
                    )}
                  </AccordionSection>

                  <AccordionSection title="Section 80C Deductions" subtitle={`Max ₹1,50,000 · Used: ₹${formatNumber(section80CTotal)}`} defaultOpen>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NumberField label="Employee PF / EPF" value={deductions.epf} onChange={v => setD('epf', v)} />
                      <NumberField label="PPF Contribution" value={deductions.ppf} onChange={v => setD('ppf', v)} />
                      <NumberField label="ELSS Mutual Funds" value={deductions.elss} onChange={v => setD('elss', v)} />
                      <NumberField label="Life Insurance Premium" value={deductions.liPremium} onChange={v => setD('liPremium', v)} />
                      <NumberField label="NSC" value={deductions.nsc} onChange={v => setD('nsc', v)} />
                      <NumberField label="Home Loan Principal" value={deductions.housingLoanPrincipal} onChange={v => setD('housingLoanPrincipal', v)} />
                      <NumberField label="Tuition Fees (children)" value={deductions.tuitionFees} onChange={v => setD('tuitionFees', v)} />
                      <NumberField label="Sukanya Samriddhi Yojana" value={deductions.sukanyaSamridhi} onChange={v => setD('sukanyaSamridhi', v)} />
                      <NumberField label="Other 80C Investments" value={deductions.otherSection80C} onChange={v => setD('otherSection80C', v)} />
                    </div>
                    <div className="mt-3 flex items-center justify-between px-3 py-2.5 bg-slate-50 rounded-lg text-sm">
                      <span className="text-slate-600">Total 80C claimed</span>
                      <span className={clsx('font-semibold', section80CTotal >= 150000 ? 'text-green-600' : 'text-blue-600')}>
                        {formatCurrency(section80CTotal)} / ₹1,50,000
                      </span>
                    </div>
                  </AccordionSection>

                  <AccordionSection title="Other Deductions" subtitle="80D, 80E, 80CCD(1B), 80G">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <NumberField label="Health Insurance — Self & Family (80D)" value={deductions.selfHealthInsurance} onChange={v => setD('selfHealthInsurance', v)} hint="Max ₹25,000" />
                      <NumberField label="Health Insurance — Parents (80D)" value={deductions.parentHealthInsurance} onChange={v => setD('parentHealthInsurance', v)} hint="Max ₹25,000 (₹50,000 if senior)" />
                      <NumberField label="NPS Contribution (80CCD(1B))" value={deductions.npsContribution} onChange={v => setD('npsContribution', v)} hint="Additional deduction, max ₹50,000" />
                      <NumberField label="Education Loan Interest (80E)" value={deductions.educationLoanInterest} onChange={v => setD('educationLoanInterest', v)} hint="No upper limit" />
                      <NumberField label="Donations (80G)" value={deductions.donations80G} onChange={v => setD('donations80G', v)} hint="50% or 100% depending on recipient" />
                    </div>
                  </AccordionSection>
                </>
              )}
            </div>

            <div className="w-full lg:w-96 flex-shrink-0 space-y-4">
              <div className="sticky top-20 space-y-4">
                <Card className="!p-0 overflow-hidden">
                  <div className="px-5 py-4 bg-gradient-to-r from-slate-800 to-slate-700 text-white">
                    <p className="text-sm font-medium text-slate-300">
                      {regime === 'new' ? 'New Regime' : 'Old Regime'} · FY 2025-26
                    </p>
                    <p className="text-2xl font-bold mt-1">{formatCurrency(activeCalc.totalTax)}</p>
                    <p className="text-sm text-slate-400 mt-0.5">
                      Total Tax Payable · {activeCalc.effectiveRate.toFixed(2)}% effective rate
                    </p>
                  </div>
                  <div className="px-5 py-4 divide-y divide-slate-100">
                    <TaxRow label="Gross Total Income" value={`₹${formatNumber(activeCalc.grossIncome)}`} />
                    <TaxRow label="Less: Standard Deduction" indent value={`(₹${formatNumber(activeCalc.standardDeduction)})`} />
                    {regime === 'old' && activeCalc.hraExemption > 0 && (
                      <TaxRow label="Less: HRA Exemption" indent value={`(₹${formatNumber(activeCalc.hraExemption)})`} />
                    )}
                    {regime === 'old' && activeCalc.otherDeductions > 0 && (
                      <TaxRow label="Less: Deductions (80C/80D/etc.)" indent value={`(₹${formatNumber(activeCalc.otherDeductions)})`} />
                    )}
                    <TaxRow label="Taxable Income" value={`₹${formatNumber(activeCalc.taxableIncome)}`} bold />

                    <div className="py-1">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide pt-2 pb-1">Tax Computation</p>
                    </div>
                    <TaxRow label="Basic Tax (as per slabs)" value={`₹${formatNumber(activeCalc.basicTax)}`} />
                    {activeCalc.rebate87A > 0 && (
                      <TaxRow label="Rebate u/s 87A" value={`(₹${formatNumber(activeCalc.rebate87A)})`} indent />
                    )}
                    <TaxRow label="Tax after Rebate" value={`₹${formatNumber(activeCalc.taxAfterRebate)}`} />
                    {activeCalc.surcharge > 0 && (
                      <TaxRow label="Surcharge" value={`₹${formatNumber(activeCalc.surcharge)}`} indent />
                    )}
                    <TaxRow label="Health & Education Cess @ 4%" indent value={`₹${formatNumber(activeCalc.cess)}`} />
                    <div className="pt-2">
                      <TaxRow label="Total Tax Payable" value={formatCurrency(activeCalc.totalTax)} bold highlight />
                    </div>
                    <TaxRow
                      label="Monthly Tax Burden"
                      value={formatCurrency(activeCalc.monthlyTax)}
                      sub="(Total / 12)"
                    />
                  </div>

                  {activeCalc.slabBreakdown.length > 0 && (
                    <div className="px-5 pb-4">
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-1">Slab-wise Breakdown</p>
                      <SlabTable slabs={activeCalc.slabBreakdown} />
                    </div>
                  )}
                </Card>

                {activeCalc.grossIncome > 0 && (
                  <Card className="!p-0 overflow-hidden">
                    <div className="px-5 py-3 bg-slate-50 border-b border-slate-200">
                      <p className="text-sm font-semibold text-slate-700">Regime Comparison</p>
                    </div>
                    <div className="px-5 py-4">
                      <div className="grid grid-cols-3 gap-2 text-xs mb-3">
                        <div className="text-slate-500 font-medium">Particulars</div>
                        <div className="text-center font-semibold text-slate-700">Old</div>
                        <div className="text-center font-semibold text-slate-700">New</div>

                        {[
                          ['Gross Income', formatCurrency(oldCalc.grossIncome), formatCurrency(newCalc.grossIncome)],
                          ['Std. Deduction', `₹${formatNumber(oldCalc.standardDeduction)}`, `₹${formatNumber(newCalc.standardDeduction)}`],
                          ['Other Deductions', `₹${formatNumber(oldCalc.hraExemption + oldCalc.otherDeductions)}`, '₹0'],
                          ['Taxable Income', `₹${formatNumber(oldCalc.taxableIncome)}`, `₹${formatNumber(newCalc.taxableIncome)}`],
                          ['Total Tax', formatCurrency(oldCalc.totalTax), formatCurrency(newCalc.totalTax)],
                        ].map(([label, old, nw], i) => (
                          <>
                            <div key={`l-${i}`} className={clsx('py-1.5 text-slate-600 border-t border-slate-100', i === 4 && 'font-semibold text-slate-900')}>{label}</div>
                            <div key={`o-${i}`} className={clsx('py-1.5 text-center border-t border-slate-100', i === 4 ? 'font-bold text-slate-900' : 'text-slate-600', betterRegime === 'old' && i === 4 && 'text-green-600')}>{old}</div>
                            <div key={`n-${i}`} className={clsx('py-1.5 text-center border-t border-slate-100', i === 4 ? 'font-bold text-slate-900' : 'text-slate-600', betterRegime === 'new' && i === 4 && 'text-green-600')}>{nw}</div>
                          </>
                        ))}
                      </div>

                      <div className={clsx(
                        'flex items-center gap-2 p-3 rounded-lg text-sm font-medium',
                        betterRegime === 'new' ? 'bg-green-50 text-green-700' : 'bg-blue-50 text-blue-700',
                      )}>
                        {betterRegime === 'new' ? <TrendingDown size={16} /> : <TrendingUp size={16} />}
                        <span>
                          {betterRegime === 'new' ? 'New' : 'Old'} Regime saves you{' '}
                          <strong>{formatCurrency(savings)}</strong>
                        </span>
                      </div>
                    </div>
                  </Card>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
