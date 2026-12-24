import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ProtectedCustomerRoute } from './components/ProtectedCustomerRoute';
import { PublicLayout } from './components/PublicLayout';
import { StoreProvider } from './context/StoreContext';
import { AboutPage } from './pages/AboutPage';
import { AccountPage } from './pages/AccountPage';
import { AdminPage } from './pages/AdminPage';
import { ContactPage } from './pages/ContactPage';
import { EyeTestingPage } from './pages/EyeTestingPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { HomePage } from './pages/HomePage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { SpectaclesPage } from './pages/SpectaclesPage';
import { SunglassesPage } from './pages/SunglassesPage';
import { WishlistPage } from './pages/WishlistPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <StoreProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            <Route path="/admin" element={<AdminPage />} />
            <Route
              path="/"
              element={
                <PublicLayout>
                  <HomePage />
                </PublicLayout>
              }
            />
            <Route
              path="/spectacles"
              element={
                <PublicLayout>
                  <SpectaclesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/sunglasses"
              element={
                <PublicLayout>
                  <SunglassesPage />
                </PublicLayout>
              }
            />
            <Route
              path="/eye-testing"
              element={
                <PublicLayout>
                  <EyeTestingPage />
                </PublicLayout>
              }
            />
            <Route
              path="/about"
              element={
                <PublicLayout>
                  <AboutPage />
                </PublicLayout>
              }
            />
            <Route
              path="/contact"
              element={
                <PublicLayout>
                  <ContactPage />
                </PublicLayout>
              }
            />
            <Route
              path="/login"
              element={
                <PublicLayout>
                  <LoginPage />
                </PublicLayout>
              }
            />
            <Route
              path="/register"
              element={
                <PublicLayout>
                  <RegisterPage />
                </PublicLayout>
              }
            />
            <Route
              path="/forgot-password"
              element={
                <PublicLayout>
                  <ForgotPasswordPage />
                </PublicLayout>
              }
            />
            <Route
              path="/account"
              element={
                <PublicLayout>
                  <ProtectedCustomerRoute>
                    <AccountPage />
                  </ProtectedCustomerRoute>
                </PublicLayout>
              }
            />
            <Route
              path="/wishlist"
              element={
                <PublicLayout>
                  <ProtectedCustomerRoute>
                    <WishlistPage />
                  </ProtectedCustomerRoute>
                </PublicLayout>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </BrowserRouter>
      </StoreProvider>
    </ErrorBoundary>
  );
}
