import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import SetPassword from "./pages/SetPassword";
import Dashboard from "./pages/Dashboard";
import Transactions from "./pages/Transactions";
import Settlements from "./pages/Settlements";
import Wallet from "./pages/Wallet";
import PayoutWallet from "./pages/PayoutWallet";
import PayoutTransactions from "./pages/PayoutTransactions";
import AppLayout from "./layout/AppLayout";
import ProfileLayout from "./pages/profile/ProfileLayout";
import ProfileDetails from "./pages/profile/ProfileDetails";
import SecuritySettings from "./pages/profile/SecuritySettings";
import DeveloperDashboard from "./pages/profile/DeveloperDashboard";
import PaymentLinks from "./pages/PaymentLinks";
import Invoices from "./pages/Invoices";

// Simple Protected Route
const ProtectedRoute = ({ children }) => {
  const user = localStorage.getItem("user");
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/set-password/:token" element={<SetPassword />} />
        
        {/* Authenticated Layout Wrapper */}
        <Route path="/dashboard" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/transactions" element={<ProtectedRoute><AppLayout><Transactions /></AppLayout></ProtectedRoute>} />
        <Route path="/settlements" element={<ProtectedRoute><AppLayout><Settlements /></AppLayout></ProtectedRoute>} />
        <Route path="/wallet" element={<ProtectedRoute><AppLayout><Wallet /></AppLayout></ProtectedRoute>} />
        <Route path="/payouts/wallet" element={<ProtectedRoute><AppLayout><PayoutWallet /></AppLayout></ProtectedRoute>} />
        <Route path="/payouts/transactions" element={<ProtectedRoute><AppLayout><PayoutTransactions /></AppLayout></ProtectedRoute>} />
        <Route path="/payment-links" element={<ProtectedRoute><AppLayout><PaymentLinks /></AppLayout></ProtectedRoute>} />
        <Route path="/invoices" element={<ProtectedRoute><AppLayout><Invoices /></AppLayout></ProtectedRoute>} />
        
        {/* Profile Layout Wrapper */}
        <Route path="/profile" element={<ProtectedRoute><ProfileLayout /></ProtectedRoute>}>
          <Route path="" element={<Navigate to="details" replace />} />
          <Route path="details" element={<ProfileDetails />} />
          <Route path="security" element={<SecuritySettings />} />
          <Route path="developer" element={<DeveloperDashboard />} />
        </Route>
        
        {/* Fallback */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </Router>
  );
}