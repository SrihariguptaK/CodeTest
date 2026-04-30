import { createContext, useContext, useState, ReactNode } from 'react';
import { UserDetails, IncomeDetails, Deductions, TaxRegime, FinancialYear } from '../types/tax';

const defaultUser: UserDetails = {
  firstName: '', lastName: '', dob: '', gender: '', pan: '', aadhaar: '',
  maritalStatus: '', email: '', phone: '', addressLine1: '', addressLine2: '',
  city: '', state: '', pincode: '', financialYear: '2025-26',
  residentialStatus: '', employmentType: '', employerName: '', employerPan: '',
  bankName: '', accountNumber: '', confirmAccountNumber: '', ifscCode: '', accountType: '',
};

const defaultIncome: IncomeDetails = {
  grossSalary: 0, basicSalary: 0, hraReceived: 0, lta: 0, otherAllowances: 0,
  rentalIncome: 0, municipalTax: 0, homeLoanInterest: 0,
  shortTermGains: 0, longTermGains: 0, businessIncome: 0,
  interestIncome: 0, dividendIncome: 0, otherIncome: 0,
};

const defaultDeductions: Deductions = {
  epf: 0, ppf: 0, elss: 0, liPremium: 0, nsc: 0, housingLoanPrincipal: 0,
  tuitionFees: 0, sukanyaSamridhi: 0, otherSection80C: 0,
  selfHealthInsurance: 0, parentHealthInsurance: 0, educationLoanInterest: 0,
  donations80G: 0, npsContribution: 0, rentPaidMonthly: 0, isMetroCity: false,
};

interface TaxContextValue {
  userDetails: UserDetails;
  setUserDetails: (d: UserDetails) => void;
  income: IncomeDetails;
  setIncome: (i: IncomeDetails) => void;
  deductions: Deductions;
  setDeductions: (d: Deductions) => void;
  regime: TaxRegime;
  setRegime: (r: TaxRegime) => void;
  financialYear: FinancialYear;
  userSaved: boolean;
  setUserSaved: (v: boolean) => void;
}

const TaxContext = createContext<TaxContextValue | null>(null);

export function TaxProvider({ children }: { children: ReactNode }) {
  const [userDetails, setUserDetails] = useState<UserDetails>(defaultUser);
  const [income, setIncome] = useState<IncomeDetails>(defaultIncome);
  const [deductions, setDeductions] = useState<Deductions>(defaultDeductions);
  const [regime, setRegime] = useState<TaxRegime>('new');
  const [userSaved, setUserSaved] = useState(false);

  return (
    <TaxContext.Provider value={{
      userDetails, setUserDetails,
      income, setIncome,
      deductions, setDeductions,
      regime, setRegime,
      financialYear: userDetails.financialYear,
      userSaved, setUserSaved,
    }}>
      {children}
    </TaxContext.Provider>
  );
}

export function useTax() {
  const ctx = useContext(TaxContext);
  if (!ctx) throw new Error('useTax must be used inside TaxProvider');
  return ctx;
}
