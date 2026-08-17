import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes, Navigate } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Movies from './pages/Movies';
import Promotions from './pages/Promotions';
import Home from './pages/Home';
import MovieDetail from './pages/MovieDetail';
import Booking from './pages/Booking';
import Checkout from './pages/Checkout';
import Layout from './components/Layout';
import VisitorDashboard from './pages/VisitorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import VisitorTracker from './components/VisitorTracker';
import ScrollToTop from './components/ScrollToTop';
import ProtectedRoute from '@/components/ProtectedRoute';
import { I18nProvider } from '@/lib/i18n';
import Login from '@/pages/Login';
import Register from '@/pages/Register';
import ForgotPassword from '@/pages/ForgotPassword';
import ResetPassword from '@/pages/ResetPassword';
// Add page imports here

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-muted border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Home />} />
        <Route path="/Movies" element={<Movies />} />
        <Route path="/Promotions" element={<Promotions />} />
        <Route path="/movies/:id" element={<MovieDetail />} />
        <Route path="/booking/:id" element={<Booking />} />
        <Route path="/checkout/:id" element={<Checkout />} />
        {/* Add your page Route elements here */}
      </Route>
      <Route element={<ProtectedRoute unauthenticatedElement={<Navigate to="/login" replace />} />}>
        <Route path="/visitors" element={<VisitorDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
      </Route>
      {/* Redirect page-name paths (used by builder desktop preview) to their actual routes */}
      <Route path="/Home" element={<Navigate to="/" replace />} />
      <Route path="/VisitorDashboard" element={<Navigate to="/visitors" replace />} />
      <Route path="/AdminDashboard" element={<Navigate to="/admin" replace />} />
      <Route path="/MovieDetail" element={<Navigate to="/" replace />} />
      <Route path="/Booking" element={<Navigate to="/" replace />} />
      <Route path="/Checkout" element={<Navigate to="/" replace />} />
      <Route path="*" element={<PageNotFound />} />
    </Routes>
    <VisitorTracker />
    </>
  );
};

function App() {
  return (
    <I18nProvider>
      <AuthProvider>
        <QueryClientProvider client={queryClientInstance}>
          <Router>
            <AuthenticatedApp />
          </Router>
          <Toaster />
        </QueryClientProvider>
      </AuthProvider>
    </I18nProvider>
  )
}

export default App