---
type: feature
name: IncomeTaxFilingDashboard
status: active
paths:
  - src/pages/Overview.tsx
  - src/pages/UserDetails.tsx
  - src/pages/TaxCalculator.tsx
  - src/utils/taxCalculation.ts
  - src/context/TaxContext.tsx
  - src/types/tax.ts
  - src/components/layout/
  - src/components/ui/
owners:
  - Srihari
updated: '2026-04-30T18:30:00.000Z'
token_count: 0
---

# Feature: IncomeTaxFilingDashboard

## Purpose
End-to-end income tax filing assistant for Indian taxpayers. Guides the user from personal data entry through tax calculation to filing. Currently implements Phase 1 (User Details + Tax Calculator).

## Current State
- Phase 1 complete: User Details (4-tab form) + Tax Calculator (real-time, dual-regime)
- Dashboard Overview with progress tracker and regime comparison
- Running at http://localhost:5173 · `npm run dev` to start

## Architecture
- **Routing**: React Router v6, nested under `DashboardLayout`
- **State**: `TaxContext` (React Context) holds userDetails, income, deductions, regime
- **Tax engine**: `src/utils/taxCalculation.ts` — pure functions, fully typed
- **UI**: Tailwind CSS via component classes in `index.css` (`.input-base`, `.btn-primary`, etc.)
- **Forms**: Controlled components, per-field validation in `UserDetails.tsx`

## Key Decisions
- FY 2025-26 slabs used (Budget 2025 new regime: 4L threshold, 6 slabs)
- Rebate 87A: new regime full rebate up to ₹12L taxable; old regime ₹12,500 up to ₹5L
- Capital gains simplified to slab income for now — special rate handling in next phase
- No external form library — controlled components + local error state

## Recent Changes
- 2026-04-30: Built complete Phase 1 from scratch (all files under src/)

## Open Issues
- STCG/LTCG should use special rates (20% / 12.5%), not slab rates
- No localStorage persistence — state lost on refresh
- Income Details, Review & File pages locked/pending
