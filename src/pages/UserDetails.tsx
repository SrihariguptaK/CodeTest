import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, MapPin, Briefcase, Landmark, ChevronRight, CheckCircle, Save, LucideIcon } from 'lucide-react';
import Header from '../components/layout/Header';
import { Card } from '../components/ui/Card';
import { InputField, SelectField } from '../components/ui/FormField';
import { useTax } from '../context/TaxContext';
import { UserDetails as UserDetailsType } from '../types/tax';
import clsx from 'clsx';

type Tab = 'personal' | 'contact' | 'tax-profile' | 'bank';

const TABS: { id: Tab; label: string; icon: LucideIcon }[] = [
  { id: 'personal', label: 'Personal Info', icon: User },
  { id: 'contact', label: 'Contact & Address', icon: MapPin },
  { id: 'tax-profile', label: 'Tax Profile', icon: Briefcase },
  { id: 'bank', label: 'Bank Details', icon: Landmark },
];

const INDIAN_STATES = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh', 'Goa', 'Gujarat',
  'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala', 'Madhya Pradesh',
  'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan',
  'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Chandigarh', 'Puducherry', 'Jammu & Kashmir', 'Ladakh', 'Lakshadweep',
  'Andaman & Nicobar Islands', 'Dadra & Nagar Haveli and Daman & Diu',
];

function validatePAN(pan: string) {
  return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan.toUpperCase());
}

function validateAadhaar(aadhaar: string) {
  return /^\d{12}$/.test(aadhaar.replace(/\s/g, ''));
}

function validateIFSC(ifsc: string) {
  return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc.toUpperCase());
}

export default function UserDetails() {
  const navigate = useNavigate();
  const { userDetails, setUserDetails, setUserSaved } = useTax();
  const [form, setForm] = useState<UserDetailsType>(userDetails);
  const [activeTab, setActiveTab] = useState<Tab>('personal');
  const [errors, setErrors] = useState<Partial<Record<keyof UserDetailsType, string>>>({});
  const [saved, setSaved] = useState(false);

  function set<K extends keyof UserDetailsType>(key: K, value: UserDetailsType[K]) {
    setForm(prev => ({ ...prev, [key]: value }));
    setErrors(prev => ({ ...prev, [key]: undefined }));
  }

  function validateTab(tab: Tab): boolean {
    const errs: Partial<Record<keyof UserDetailsType, string>> = {};

    if (tab === 'personal') {
      if (!form.firstName.trim()) errs.firstName = 'First name is required';
      if (!form.lastName.trim()) errs.lastName = 'Last name is required';
      if (!form.dob) errs.dob = 'Date of birth is required';
      if (!form.gender) errs.gender = 'Please select gender';
      if (!form.pan) errs.pan = 'PAN is required';
      else if (!validatePAN(form.pan)) errs.pan = 'Invalid PAN format (e.g. ABCDE1234F)';
      if (form.aadhaar && !validateAadhaar(form.aadhaar)) errs.aadhaar = 'Aadhaar must be 12 digits';
      if (!form.maritalStatus) errs.maritalStatus = 'Please select marital status';
    }

    if (tab === 'contact') {
      if (!form.email.trim()) errs.email = 'Email is required';
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) errs.email = 'Invalid email address';
      if (!form.phone.trim()) errs.phone = 'Mobile number is required';
      else if (!/^\d{10}$/.test(form.phone.replace(/\D/g, ''))) errs.phone = 'Must be 10 digits';
      if (!form.addressLine1.trim()) errs.addressLine1 = 'Address is required';
      if (!form.city.trim()) errs.city = 'City is required';
      if (!form.state) errs.state = 'Please select state';
      if (!form.pincode.trim()) errs.pincode = 'Pincode is required';
      else if (!/^\d{6}$/.test(form.pincode)) errs.pincode = 'Must be 6 digits';
    }

    if (tab === 'tax-profile') {
      if (!form.residentialStatus) errs.residentialStatus = 'Please select residential status';
      if (!form.employmentType) errs.employmentType = 'Please select employment type';
    }

    if (tab === 'bank') {
      if (!form.bankName.trim()) errs.bankName = 'Bank name is required';
      if (!form.accountNumber.trim()) errs.accountNumber = 'Account number is required';
      if (!form.confirmAccountNumber.trim()) errs.confirmAccountNumber = 'Please confirm account number';
      else if (form.accountNumber !== form.confirmAccountNumber) errs.confirmAccountNumber = 'Account numbers do not match';
      if (!form.ifscCode.trim()) errs.ifscCode = 'IFSC code is required';
      else if (!validateIFSC(form.ifscCode)) errs.ifscCode = 'Invalid IFSC code format';
      if (!form.accountType) errs.accountType = 'Please select account type';
    }

    setErrors(prev => ({ ...prev, ...errs }));
    return Object.keys(errs).length === 0;
  }

  function handleNext() {
    if (!validateTab(activeTab)) return;
    const order: Tab[] = ['personal', 'contact', 'tax-profile', 'bank'];
    const idx = order.indexOf(activeTab);
    if (idx < order.length - 1) setActiveTab(order[idx + 1]);
  }

  function handleSave() {
    const allTabs: Tab[] = ['personal', 'contact', 'tax-profile', 'bank'];
    let valid = true;
    for (const tab of allTabs) {
      if (!validateTab(tab)) valid = false;
    }
    if (!valid) return;
    setUserDetails(form);
    setUserSaved(true);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  const tabOrder: Tab[] = ['personal', 'contact', 'tax-profile', 'bank'];
  const currentIdx = tabOrder.indexOf(activeTab);

  return (
    <>
      <Header
        title="User Details"
        subtitle="Personal information required for income tax filing"
      />
      <main className="flex-1 p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {saved && (
            <div className="flex items-center gap-2 px-4 py-3 rounded-lg bg-green-50 border border-green-200 text-green-700 text-sm font-medium">
              <CheckCircle size={16} />
              Details saved successfully! You can proceed to Tax Calculator.
            </div>
          )}

          <div className="flex gap-0 border border-slate-200 rounded-xl overflow-hidden bg-white shadow-sm">
            {TABS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={clsx(
                  'flex-1 flex flex-col items-center gap-1.5 py-3 px-2 text-xs font-medium border-b-2 transition-colors',
                  activeTab === id
                    ? 'border-blue-600 text-blue-600 bg-blue-50/60'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:bg-slate-50',
                )}
              >
                <Icon size={17} />
                <span className="hidden sm:block">{label}</span>
              </button>
            ))}
          </div>

          <Card>
            {activeTab === 'personal' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Personal Information</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Basic details as per PAN / Aadhaar card</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="First Name" required
                    value={form.firstName}
                    onChange={e => set('firstName', e.target.value)}
                    placeholder="As per PAN card"
                    error={errors.firstName}
                  />
                  <InputField
                    label="Last Name" required
                    value={form.lastName}
                    onChange={e => set('lastName', e.target.value)}
                    placeholder="As per PAN card"
                    error={errors.lastName}
                  />
                  <InputField
                    label="Date of Birth" type="date" required
                    value={form.dob}
                    onChange={e => set('dob', e.target.value)}
                    max={new Date().toISOString().split('T')[0]}
                    error={errors.dob}
                  />
                  <SelectField label="Gender" required value={form.gender} onChange={e => set('gender', e.target.value as UserDetailsType['gender'])} error={errors.gender}>
                    <option value="">Select gender</option>
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </SelectField>
                  <InputField
                    label="PAN Number" required
                    value={form.pan}
                    onChange={e => set('pan', e.target.value.toUpperCase())}
                    placeholder="ABCDE1234F"
                    maxLength={10}
                    error={errors.pan}
                    hint="10-character alphanumeric PAN"
                  />
                  <InputField
                    label="Aadhaar Number"
                    value={form.aadhaar}
                    onChange={e => set('aadhaar', e.target.value.replace(/\D/g, '').slice(0, 12))}
                    placeholder="12-digit Aadhaar"
                    maxLength={12}
                    error={errors.aadhaar}
                    hint="Optional · for e-verification"
                  />
                  <SelectField label="Marital Status" required value={form.maritalStatus} onChange={e => set('maritalStatus', e.target.value as UserDetailsType['maritalStatus'])} error={errors.maritalStatus}>
                    <option value="">Select status</option>
                    <option value="single">Single / Unmarried</option>
                    <option value="married">Married</option>
                    <option value="divorced">Divorced</option>
                    <option value="widowed">Widowed</option>
                  </SelectField>
                </div>
              </div>
            )}

            {activeTab === 'contact' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Contact & Address</h3>
                  <p className="text-sm text-slate-500 mt-0.5">For correspondence and tax notices</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Email Address" type="email" required
                    value={form.email}
                    onChange={e => set('email', e.target.value)}
                    placeholder="you@example.com"
                    error={errors.email}
                  />
                  <InputField
                    label="Mobile Number" type="tel" required
                    value={form.phone}
                    onChange={e => set('phone', e.target.value.replace(/\D/g, '').slice(0, 10))}
                    placeholder="10-digit mobile"
                    error={errors.phone}
                  />
                </div>
                <div className="grid grid-cols-1 gap-4">
                  <InputField
                    label="Address Line 1" required
                    value={form.addressLine1}
                    onChange={e => set('addressLine1', e.target.value)}
                    placeholder="Flat / House No., Building, Street"
                    error={errors.addressLine1}
                  />
                  <InputField
                    label="Address Line 2"
                    value={form.addressLine2}
                    onChange={e => set('addressLine2', e.target.value)}
                    placeholder="Area, Locality (optional)"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InputField
                    label="City" required
                    value={form.city}
                    onChange={e => set('city', e.target.value)}
                    placeholder="City"
                    error={errors.city}
                  />
                  <SelectField label="State" required value={form.state} onChange={e => set('state', e.target.value)} error={errors.state}>
                    <option value="">Select state</option>
                    {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </SelectField>
                  <InputField
                    label="Pincode" required
                    value={form.pincode}
                    onChange={e => set('pincode', e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit pincode"
                    maxLength={6}
                    error={errors.pincode}
                  />
                </div>
              </div>
            )}

            {activeTab === 'tax-profile' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Tax Profile</h3>
                  <p className="text-sm text-slate-500 mt-0.5">Filing configuration and employment details</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <SelectField label="Financial Year" required value={form.financialYear} onChange={e => set('financialYear', e.target.value as UserDetailsType['financialYear'])}>
                    <option value="2025-26">FY 2025-26 (AY 2026-27)</option>
                    <option value="2024-25">FY 2024-25 (AY 2025-26)</option>
                  </SelectField>
                  <SelectField label="Residential Status" required value={form.residentialStatus} onChange={e => set('residentialStatus', e.target.value as UserDetailsType['residentialStatus'])} error={errors.residentialStatus}>
                    <option value="">Select status</option>
                    <option value="resident">Resident Indian (RI)</option>
                    <option value="nri">Non-Resident Indian (NRI)</option>
                    <option value="rnor">Resident but Not Ordinarily Resident (RNOR)</option>
                  </SelectField>
                  <SelectField label="Employment Type" required value={form.employmentType} onChange={e => set('employmentType', e.target.value as UserDetailsType['employmentType'])} error={errors.employmentType}>
                    <option value="">Select type</option>
                    <option value="salaried">Salaried Employee</option>
                    <option value="self-employed">Self-employed / Freelancer</option>
                    <option value="business">Business Owner</option>
                    <option value="pensioner">Pensioner</option>
                    <option value="other">Other</option>
                  </SelectField>
                  <InputField
                    label="Employer / Business Name"
                    value={form.employerName}
                    onChange={e => set('employerName', e.target.value)}
                    placeholder="Name of employer or business"
                  />
                  {form.employmentType === 'salaried' && (
                    <InputField
                      label="Employer PAN"
                      value={form.employerPan}
                      onChange={e => set('employerPan', e.target.value.toUpperCase())}
                      placeholder="Employer's PAN (from Form 16)"
                      maxLength={10}
                      hint="Available in Form 16 from employer"
                    />
                  )}
                </div>
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800 font-medium">ITR Form Applicable</p>
                  <p className="text-sm text-blue-700 mt-1">
                    {form.employmentType === 'salaried'
                      ? 'ITR-1 (Sahaj) — for salaried individuals with income up to ₹50L'
                      : form.employmentType === 'business' || form.employmentType === 'self-employed'
                      ? 'ITR-3 or ITR-4 — for business/professional income'
                      : 'ITR-1 or ITR-2 — based on income sources'}
                  </p>
                </div>
              </div>
            )}

            {activeTab === 'bank' && (
              <div className="space-y-5">
                <div className="pb-4 border-b border-slate-100">
                  <h3 className="font-semibold text-slate-900">Bank Details</h3>
                  <p className="text-sm text-slate-500 mt-0.5">For tax refund credit (if applicable)</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField
                    label="Bank Name" required
                    value={form.bankName}
                    onChange={e => set('bankName', e.target.value)}
                    placeholder="e.g. State Bank of India"
                    error={errors.bankName}
                  />
                  <SelectField label="Account Type" required value={form.accountType} onChange={e => set('accountType', e.target.value as UserDetailsType['accountType'])} error={errors.accountType}>
                    <option value="">Select type</option>
                    <option value="savings">Savings</option>
                    <option value="current">Current</option>
                  </SelectField>
                  <InputField
                    label="Account Number" required
                    value={form.accountNumber}
                    onChange={e => set('accountNumber', e.target.value.replace(/\D/g, ''))}
                    placeholder="Bank account number"
                    error={errors.accountNumber}
                  />
                  <InputField
                    label="Confirm Account Number" required
                    value={form.confirmAccountNumber}
                    onChange={e => set('confirmAccountNumber', e.target.value.replace(/\D/g, ''))}
                    placeholder="Re-enter account number"
                    error={errors.confirmAccountNumber}
                  />
                  <InputField
                    label="IFSC Code" required
                    value={form.ifscCode}
                    onChange={e => set('ifscCode', e.target.value.toUpperCase())}
                    placeholder="e.g. SBIN0001234"
                    maxLength={11}
                    error={errors.ifscCode}
                    hint="11-character bank branch code"
                  />
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-800 font-medium">Important</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Ensure bank account is pre-validated on the Income Tax portal and linked with your PAN for seamless refund processing.
                  </p>
                </div>
              </div>
            )}

            <div className="mt-6 pt-5 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => {
                  if (currentIdx > 0) setActiveTab(tabOrder[currentIdx - 1]);
                }}
                disabled={currentIdx === 0}
                className="btn-secondary"
              >
                Back
              </button>
              <div className="flex gap-3">
                {currentIdx < tabOrder.length - 1 ? (
                  <button onClick={handleNext} className="btn-primary">
                    Next
                    <ChevronRight size={16} />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={handleSave}
                      className="btn-primary"
                    >
                      <Save size={16} />
                      Save Details
                    </button>
                    <button
                      onClick={() => { handleSave(); navigate('/tax-calculator'); }}
                      className="btn-primary bg-green-600 hover:bg-green-700"
                    >
                      Save & Continue
                      <ChevronRight size={16} />
                    </button>
                  </>
                )}
              </div>
            </div>
          </Card>

          <div className="flex items-center justify-center gap-2">
            {tabOrder.map((tab, i) => (
              <div key={tab} className="flex items-center gap-2">
                <div
                  className={clsx(
                    'w-2 h-2 rounded-full',
                    tab === activeTab ? 'bg-blue-600' : i < currentIdx ? 'bg-green-500' : 'bg-slate-300',
                  )}
                />
                {i < tabOrder.length - 1 && <div className="w-8 h-px bg-slate-200" />}
              </div>
            ))}
          </div>
        </div>
      </main>
    </>
  );
}
