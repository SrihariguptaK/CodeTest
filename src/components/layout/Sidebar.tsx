import { NavLink } from 'react-router-dom';
import { LayoutDashboard, User, Calculator, FileText, CheckCircle, IndianRupee } from 'lucide-react';
import { useTax } from '../../context/TaxContext';
import clsx from 'clsx';

const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Overview', end: true },
  { to: '/user-details', icon: User, label: 'User Details', end: false },
  { to: '/tax-calculator', icon: Calculator, label: 'Tax Calculator', end: false },
];

const lockedItems = [
  { icon: IndianRupee, label: 'Income Details' },
  { icon: FileText, label: 'Review & File' },
];

const steps = [
  { label: 'User Details', to: '/user-details' },
  { label: 'Tax Calculator', to: '/tax-calculator' },
  { label: 'Income Details', disabled: true },
  { label: 'Review & File', disabled: true },
];

export default function Sidebar() {
  const { userSaved } = useTax();

  return (
    <aside className="w-64 min-h-screen bg-slate-900 flex flex-col">
      <div className="px-6 py-5 border-b border-slate-700/60">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center">
            <IndianRupee size={16} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-white font-semibold text-sm leading-tight">TaxFiler</p>
            <p className="text-slate-400 text-xs">India</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ to, icon: Icon, label, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800',
              )
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}

        <div className="pt-2 mt-2 border-t border-slate-700/60">
          <p className="px-3 py-1.5 text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Coming Soon
          </p>
          {lockedItems.map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-slate-600 cursor-not-allowed"
            >
              <Icon size={18} />
              {label}
            </div>
          ))}
        </div>
      </nav>

      <div className="px-4 py-4 border-t border-slate-700/60">
        <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3 px-1">
          Filing Progress
        </p>
        <div className="space-y-2">
          {steps.map((step, i) => (
            <div key={i} className="flex items-center gap-2.5 px-1">
              <div
                className={clsx(
                  'w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-bold',
                  step.disabled
                    ? 'bg-slate-700 text-slate-500'
                    : i === 0 && userSaved
                    ? 'bg-green-500 text-white'
                    : 'bg-blue-600/30 text-blue-400',
                )}
              >
                {i === 0 && userSaved ? <CheckCircle size={12} /> : i + 1}
              </div>
              <span
                className={clsx(
                  'text-xs',
                  step.disabled ? 'text-slate-600' : 'text-slate-300',
                )}
              >
                {step.label}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-4 text-xs text-slate-500 px-1">FY 2025-26 · AY 2026-27</div>
      </div>
    </aside>
  );
}
