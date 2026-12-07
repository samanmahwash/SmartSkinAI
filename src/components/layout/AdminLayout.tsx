import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ShieldAlert, 
  Users, 
  FileText, 
  Database, 
  ArrowLeft, 
  LogOut, 
  Menu, 
  X, 
  Sparkles,
  BarChart3
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { DisclaimerNotice } from '../common/DisclaimerNotice';
import { useAuth } from '../../context/AuthContext';

export const AdminLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout } = useAuth();

  const adminNav = [
    { label: 'Admin Overview', path: '/admin', icon: BarChart3 },
    { label: 'Manage Users', path: '/admin/users', icon: Users },
    { label: 'Manage System Content', path: '/admin/content', icon: FileText },
    { label: 'Ingredient Reference Data', path: '/admin/ingredients', icon: Database },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#29372D] flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden sticky top-0 z-40 bg-[#F2EEE5] border-b border-[#E6E0D5] px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo size="sm" />
          <span className="text-[10px] font-bold bg-[#34483A] text-white px-2 py-0.5 rounded">ADMIN</span>
        </div>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-[#34483A]"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Admin Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-[#F2EEE5] border-r border-[#E6E0D5] shrink-0 sticky top-0 h-screen overflow-y-auto">
        <div className="p-6 border-b border-[#E6E0D5]">
          <Logo size="md" showSubtitle />
          <div className="mt-3 flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[10px] font-bold bg-[#34483A] text-[#F7F4EC] uppercase tracking-wider">
              <ShieldAlert className="w-3 h-3 text-[#A8B99F]" />
              Admin Console
            </span>
            <span className="text-[11px] text-[#777A70]">Verified</span>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-5 space-y-1.5">
          <div className="text-[10px] font-semibold text-[#777A70] uppercase tracking-wider px-3 mb-2">
            System Administration
          </div>
          {adminNav.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#34483A] text-white shadow-xs'
                    : 'text-[#29372D]/80 hover:bg-[#E9E2D6]/60 hover:text-[#34483A]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-[#DCC9AE]' : 'text-[#748A70]'}`} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Return to Public or User App */}
        <div className="p-4 border-t border-[#E6E0D5] space-y-2 bg-[#E9E2D6]/20">
          <Link
            to="/dashboard"
            className="flex items-center justify-between w-full px-3 py-2 text-xs font-semibold text-[#34483A] bg-white rounded-xl border border-[#DCC9AE] hover:bg-[#F2EEE5] transition-colors"
          >
            <span className="flex items-center gap-2">
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>User Application View</span>
            </span>
          </Link>

          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-[#777A70] hover:text-red-700 hover:bg-red-50 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Admin Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-[#E6E0D5] bg-white/70">
          <div className="flex items-center gap-2 text-xs text-[#777A70]">
            <span className="font-semibold text-[#34483A]">Admin Management</span>
            <span>/</span>
            <span className="capitalize">
              {location.pathname.replace('/admin', '').replace('/', '') || 'Overview'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs text-[#777A70]">System Operational • Secure Access</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          </div>
        </header>

        <div className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              className="w-full"
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="p-4 border-t border-[#E6E0D5] bg-[#F2EEE5]/60 text-center">
          <DisclaimerNotice compact />
        </div>
      </main>
    </div>
  );
};
