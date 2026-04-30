# AGENTS.md — IncomeTaxCalculator
> **IMPORTANT — Read this first.**

## CodeKontext: Mandatory Context Protocol

This project uses CodeKontext for AI agent handover. You MUST follow these rules:

### Rule 1: Read Before You Start
Read `.codekontext/handover.md` NOW before doing any work. It contains critical context from the previous session.

### Rule 2: Write Before You Finish
You MUST update `.codekontext/handover.md` before your conversation ends. This is NOT optional.
Update these sections with what YOU know — your reasoning, your decisions, your understanding:

1. **Current State** — Where the project/feature stands right now
2. **What Was Built** — What you implemented, your approach, key files changed
3. **Active Decisions** — Decisions you made and WHY (the reasoning matters most)
4. **In Progress** — Anything unfinished or blocked
5. **Next Steps** — Prioritized, actionable tasks for the next agent
6. **Known Issues** — Bugs, edge cases, concerns you noticed
7. **Session Log** — Append: `- YYYY-MM-DD: Brief summary of what you did`

Keep each section concise (3-7 bullets). The next developer's AI agent depends on this.

---
## Handover from Previous Session

*Last updated by Srihari / Claude Sonnet 4.6 on 2026-04-30*

### Current State
- React + TypeScript + Vite + Tailwind CSS app is scaffolded and running at `http://localhost:5173`
- Two core features fully built: **User Details** (multi-tab form) and **Tax Calculator** (real-time with regime comparison)
- Dashboard Overview page shows progress tracking, stat cards, and regime comparison
- `npm install` complete, `tsc --noEmit` passes with zero errors

### What Was Built


### Active Decisions
- Used React Context + useState (no Zustand) — sufficient for current 3-page scope
- Tax slabs reflect FY 2025-26 Budget 2025 announcements (new regime updated slabs)
- Capital gains (STCG/LTCG) added to gross income — simplified treatment; full special-rate handling deferred to Income Details phase
- Home loan interest: capped at ₹2L for house property deduction in old regime
- Standard deduction applied first from gross salary before regime-specific deductions

### In Progress
- Nothing currently in progress; dev server running on port 5173

### Known Issues
- Capital gains taxed at slab rates in current implementation; they should use special rates (STCG 20%, LTCG 12.5% above ₹1.25L)
- No localStorage persistence — state resets on page refresh
- HRA exemption not reflected in salary income field (user must enter both gross salary and HRA received manually)
- Surcharge for old regime above 5Cr uses 37% — correctly distinguished from new regime's 25% cap

## Conventions
- (Coding standards, naming conventions, testing requirements)
- (PR/review process, commit message format)

## Tech Stack
- **Frontend**: (frameworks, languages, CSS)
- **Backend**: (runtime, framework, ORM)
- **Database**: (primary, cache)
- **Infrastructure**: (cloud, IaC)
- **CI/CD**: (platform)

## Architecture
- (Describe the high-level architecture: folder structure, patterns, layers)

## Key Decisions
- (Important architectural decisions with rationale and date)

## Active Features

### IncomeTaxFilingDashboard
Paths: src/pages/Overview.tsx, src/pages/UserDetails.tsx, src/pages/TaxCalculator.tsx, src/utils/taxCalculation.ts, src/context/TaxContext.tsx, src/types/tax.ts, src/components/layout/, src/components/ui/
End-to-end income tax filing assistant for Indian taxpayers. Guides the user from personal data entry through tax calculation to filing. Currently implements Phase 1 (User Details + Tax Calculator).
- Phase 1 complete: User Details (4-tab form) + Tax Calculator (real-time, dual-regime)
- Dashboard Overview with progress tracker and regime comparison
- Running at http://localhost:5173 · `npm run dev` to start

## Open Issues
- STCG/LTCG should use special rates (20% / 12.5%), not slab rates (IncomeTaxFilingDashboard)
- No localStorage persistence — state lost on refresh (IncomeTaxFilingDashboard)
- Income Details, Review & File pages locked/pending (IncomeTaxFilingDashboard)

## Recent Work

**Srihari** (2026-04-30):

