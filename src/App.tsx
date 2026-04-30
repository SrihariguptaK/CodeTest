import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { TaxProvider } from './context/TaxContext';
import DashboardLayout from './components/layout/DashboardLayout';
import Overview from './pages/Overview';
import UserDetails from './pages/UserDetails';
import TaxCalculator from './pages/TaxCalculator';

export default function App() {
  return (
    <BrowserRouter>
      <TaxProvider>
        <Routes>
          <Route element={<DashboardLayout />}>
            <Route index element={<Overview />} />
            <Route path="user-details" element={<UserDetails />} />
            <Route path="tax-calculator" element={<TaxCalculator />} />
          </Route>
        </Routes>
      </TaxProvider>
    </BrowserRouter>
  );
}
