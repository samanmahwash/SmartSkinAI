import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { UserLayout } from './components/layout/UserLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { ProtectedRoute } from './components/common/ProtectedRoute';
import { AdminRoute } from './components/common/AdminRoute';

// Public Pages
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';

// Authenticated User Pages
import { OnboardingPage } from './pages/OnboardingPage';
import { DashboardPage } from './pages/DashboardPage';
import { SkinAnalysisPage } from './pages/SkinAnalysisPage';
import { AnalysisResultsPage } from './pages/AnalysisResultsPage';
import { ProgressPage } from './pages/ProgressPage';
import { ProductCheckerPage } from './pages/ProductCheckerPage';
import { MyProductsPage } from './pages/MyProductsPage';
import { TipsPage } from './pages/TipsPage';
import { ProfilePage } from './pages/ProfilePage';

// Admin Pages
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { ManageUsersPage } from './pages/ManageUsersPage';
import { ManageContentPage } from './pages/ManageContentPage';
import { ManageIngredientsPage } from './pages/ManageIngredientsPage';

export function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Routes - Accessible without login */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/reset-password" element={<ResetPasswordPage />} />

          {/* Protected Onboarding Route */}
          <Route element={<ProtectedRoute />}>
            <Route path="/onboarding" element={<OnboardingPage />} />
          </Route>

          {/* Protected User Application Routes (Nested in ProtectedRoute & UserLayout) */}
          <Route element={<ProtectedRoute />}>
            <Route element={<UserLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              
              {/* Skin Analysis & Aliases */}
              <Route path="/skin-analysis" element={<SkinAnalysisPage />} />
              <Route path="/analysis" element={<SkinAnalysisPage />} />
              
              {/* Analysis Results & Aliases */}
              <Route path="/analysis-results" element={<AnalysisResultsPage />} />
              <Route path="/analysis/results" element={<AnalysisResultsPage />} />
              
              {/* Progress Tracking */}
              <Route path="/progress" element={<ProgressPage />} />
              
              {/* Product Checker & Aliases */}
              <Route path="/product-checker" element={<ProductCheckerPage />} />
              <Route path="/checker" element={<ProductCheckerPage />} />
              
              {/* Skincare Shelf & Aliases */}
              <Route path="/my-products" element={<MyProductsPage />} />
              <Route path="/products" element={<MyProductsPage />} />
              
              {/* Daily Tips */}
              <Route path="/tips" element={<TipsPage />} />
              
              {/* User Profile */}
              <Route path="/profile" element={<ProfilePage />} />
            </Route>
          </Route>

          {/* Protected Admin Portal Routes (Nested in AdminRoute & AdminLayout) */}
          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminDashboardPage />} />
              <Route path="users" element={<ManageUsersPage />} />
              <Route path="content" element={<ManageContentPage />} />
              <Route path="ingredients" element={<ManageIngredientsPage />} />
            </Route>
          </Route>

          {/* Fallback Catch-all Route: Redirect to Home in Same Tab */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
