export type EmploymentType = 'salaried' | 'self-employed' | 'business' | 'pensioner' | 'other';
export type Gender = 'male' | 'female' | 'other';
export type MaritalStatus = 'single' | 'married' | 'divorced' | 'widowed';
export type ResidentialStatus = 'resident' | 'nri' | 'rnor';
export type TaxRegime = 'old' | 'new';
export type FinancialYear = '2025-26' | '2024-25';
export type AccountType = 'savings' | 'current';

export interface UserDetails {
  firstName: string;
  lastName: string;
  dob: string;
  gender: Gender | '';
  pan: string;
  aadhaar: string;
  maritalStatus: MaritalStatus | '';
  email: string;
  phone: string;
  addressLine1: string;
  addressLine2: string;
  city: string;
  state: string;
  pincode: string;
  financialYear: FinancialYear;
  residentialStatus: ResidentialStatus | '';
  employmentType: EmploymentType | '';
  employerName: string;
  employerPan: string;
  bankName: string;
  accountNumber: string;
  confirmAccountNumber: string;
  ifscCode: string;
  accountType: AccountType | '';
}

export interface IncomeDetails {
  grossSalary: number;
  basicSalary: number;
  hraReceived: number;
  lta: number;
  otherAllowances: number;
  rentalIncome: number;
  municipalTax: number;
  homeLoanInterest: number;
  shortTermGains: number;
  longTermGains: number;
  businessIncome: number;
  interestIncome: number;
  dividendIncome: number;
  otherIncome: number;
}

export interface Deductions {
  epf: number;
  ppf: number;
  elss: number;
  liPremium: number;
  nsc: number;
  housingLoanPrincipal: number;
  tuitionFees: number;
  sukanyaSamridhi: number;
  otherSection80C: number;
  selfHealthInsurance: number;
  parentHealthInsurance: number;
  educationLoanInterest: number;
  donations80G: number;
  npsContribution: number;
  rentPaidMonthly: number;
  isMetroCity: boolean;
}

export interface TaxSlab {
  from: number;
  to: number | null;
  rate: number;
  incomeInSlab: number;
  taxAmount: number;
}

export interface TaxCalculation {
  regime: TaxRegime;
  grossIncome: number;
  standardDeduction: number;
  hraExemption: number;
  otherDeductions: number;
  totalDeductions: number;
  taxableIncome: number;
  basicTax: number;
  rebate87A: number;
  taxAfterRebate: number;
  surcharge: number;
  cess: number;
  totalTax: number;
  effectiveRate: number;
  monthlyTax: number;
  slabBreakdown: TaxSlab[];
}
