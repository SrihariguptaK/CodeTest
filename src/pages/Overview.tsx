import { useNavigate } from 'react-router-dom';
import {
  User, Calculator, IndianRupee, TrendingUp, ArrowRight,
  CheckCircle, Clock, AlertCircle, FileText,
} from 'lucide-react';
import { useMemo } from 'react';
import Header from '../components/layout/Header';
import { Card, StatCard } from '../components/ui/Card';
import { useTax } from '../context/TaxContext';
import { calculateTax, formatCurrency } from '../utils/taxCalculation';

export default function Overview() {
  const navigate = useNavigate();
  const { userDetails, income, deductions, regime, userSaved } = useTax();

  const taxCalc = useMemo(
    () => calculateTax(income, deductions, regime),
    [income, deductions, regime],
  );

  const hasIncome = taxCalc.grossIncome > 0;
  const deadlineDate = 'Jul 31, 2025';
  const daysLeft = 92;

  const steps = [
    {
      label: 'User Details',
      desc: 'Personal, contact & bank info',
      icon: User,
      to: '/user-details',
      done: userSaved,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
    },
    {
      label: 'Tax Calculator',
      desc: 'Income sources & tax computation',
      icon: Calculator,
      to: '/tax-calculator',
      done: hasIncome,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
    },
    {
      label: 'Income Details',
      desc: 'Detailed income breakdown & deductions',
      icon: IndianRupee,
      to: '#',
      done: false,
      locked: true,
      color: 'text-orange-600',
      bg: 'bg-orange-50',
    },
    {
      label: 'Review & File',
      desc: 'Final review and submission',
      icon: FileText,
      to: '#',
      done: false,
      locked: true,
      color: 'text-green-600',
      bg: 'bg-green-50',
    },
  ];

  const completedSteps = steps.filter(s => s.done).length;
  const progressPct = Math.round((completedSteps / steps.length) * 100);

  return (
    <>
      <Header
        title="Income Tax Filing Dashboard"
        subtitle="Assessment Year 2026-27 · Financial Year 2025-26"
      />
      <main className="flex-1 p-6 space-y-6">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold">
                Welcome{userDetails.firstName ? `, ${userDetails.firstName}` : ''}!
              </h2>
              <p className="text-blue-100 text-sm mt-1">
                Your tax filing progress · {completedSteps} of {steps.length} steps completed
              </p>
              <div className="mt-3 flex items-center gap-3">
                <div className="flex-1 bg-blue-500/40 rounded-full h-2 max-w-xs">
                  <div
                    className="bg-white rounded-full h-2 transition-all duration-500"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <span className="text-sm font-semibold">{progressPct}%</span>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-lg px-4 py-3">
              <Clock size={18} className="text-blue-200" />
              <div>
                <p className="text-xs text-blue-200">Filing deadline</p>
                <p className="font-semibold">{deadlineDate}</p>
                <p className="text-xs text-blue-200">{daysLeft} days left</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Gross Income"
            value={hasIncome ? formatCurrency(taxCalc.grossIncome) : '—'}
            sub={hasIncome ? `FY 2025-26` : 'Enter income details'}
            icon={<IndianRupee size={20} />}
            color="blue"
          />
          <StatCard
            label="Taxable Income"
            value={hasIncome ? formatCurrency(taxCalc.taxableIncome) : '—'}
            sub={hasIncome ? `After ₹${(taxCalc.totalDeductions / 1000).toFixed(0)}K deductions` : 'Not computed'}
            icon={<TrendingUp size={20} />}
            color="purple"
          />
          <StatCard
            label="Total Tax"
            value={hasIncome ? formatCurrency(taxCalc.totalTax) : '—'}
            sub={hasIncome ? `${taxCalc.effectiveRate.toFixed(1)}% effective rate` : 'Not computed'}
            icon={<AlertCircle size={20} />}
            color={hasIncome ? 'orange' : 'orange'}
          />
          <StatCard
            label="Monthly TDS"
            value={hasIncome ? formatCurrency(taxCalc.monthlyTax) : '—'}
            sub={hasIncome ? `${regime === 'new' ? 'New' : 'Old'} regime` : 'Not computed'}
            icon={<Calculator size={20} />}
            color="green"
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <h3 className="text-base font-semibold text-slate-900 mb-4">Filing Steps</h3>
            <div className="space-y-3">
              {steps.map((step, i) => {
                const Icon = step.icon;
                return (
                  <div
                    key={i}
                    onClick={() => !step.locked && navigate(step.to)}
                    className={`flex items-center gap-3 p-3 rounded-lg border transition-colors ${
                      step.locked
                        ? 'border-slate-100 bg-slate-50 cursor-not-allowed opacity-60'
                        : 'border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 cursor-pointer'
                    }`}
                  >
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${step.bg}`}>
                      <Icon size={18} className={step.color} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900">{step.label}</p>
                      <p className="text-xs text-slate-500 truncate">{step.desc}</p>
                    </div>
                    {step.done ? (
                      <CheckCircle size={18} className="text-green-500 flex-shrink-0" />
                    ) : step.locked ? (
                      <span className="text-xs text-slate-400 bg-slate-200 px-2 py-0.5 rounded-full">Soon</span>
                    ) : (
                      <ArrowRight size={16} className="text-slate-400 flex-shrink-0" />
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-slate-900 mb-4">Tax Regime Summary</h3>
            {hasIncome ? (
              <div className="space-y-3">
                {(['new', 'old'] as const).map(r => {
                  const calc = calculateTax(income, deductions, r);
                  const isSelected = r === regime;
                  return (
                    <div
                      key={r}
                      className={`p-3 rounded-lg border-2 transition-colors ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {r === 'new' ? 'New Regime' : 'Old Regime'}
                            {isSelected && (
                              <span className="ml-2 text-xs bg-blue-600 text-white px-2 py-0.5 rounded-full">
                                Selected
                              </span>
                            )}
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {r === 'new'
                              ? 'Std. deduction ₹75K · No other deductions'
                              : 'Std. deduction ₹50K · 80C/80D/HRA allowed'}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-base font-bold text-slate-900">{formatCurrency(calc.totalTax)}</p>
                          <p className="text-xs text-slate-500">{calc.effectiveRate.toFixed(1)}% eff. rate</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <p className="text-xs text-slate-400 pt-1">
                  Switch regime in Tax Calculator to update selection.
                </p>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center mb-3">
                  <Calculator size={22} className="text-slate-400" />
                </div>
                <p className="text-sm font-medium text-slate-600">No income entered yet</p>
                <p className="text-xs text-slate-400 mt-1">
                  Go to Tax Calculator to enter income and see regime comparison.
                </p>
                <button
                  onClick={() => navigate('/tax-calculator')}
                  className="btn-primary mt-4 text-xs py-2"
                >
                  Open Tax Calculator
                  <ArrowRight size={14} />
                </button>
              </div>
            )}
          </Card>
        </div>
      </main>
    </>
  );
}
