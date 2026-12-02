import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  LayoutDashboard, 
  Camera, 
  TrendingUp, 
  CheckCircle2, 
  Sparkles, 
  Bookmark, 
  Bell, 
  User, 
  LogOut, 
  Menu, 
  X, 
  ShieldAlert,
  ChevronRight,
  FlaskConical,
  Layers
} from 'lucide-react';
import { Logo } from '../common/Logo';
import { DisclaimerNotice } from '../common/DisclaimerNotice';
import { useAuth } from '../../context/AuthContext';

export const UserLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser, logout, isAdmin } = useAuth();

  const navItems = [
    { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { label: 'Skin Analysis', path: '/analysis', icon: Camera },
    { label: 'Progress Tracking', path: '/progress', icon: TrendingUp },
    { label: 'Product Checker', path: '/checker', icon: FlaskConical },
    { label: 'My Products Shelf', path: '/products', icon: Layers },
    { label: 'Daily Skin Tips', path: '/tips', icon: Bell },
    { label: 'Profile & Settings', path: '/profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#29372D] flex flex-col md:flex-row">
      {/* Mobile Top Header */}
      <div className="md:hidden sticky top-0 z-40 bg-[#F7F4EC]/95 backdrop-blur-md border-b border-[#E6E0D5] px-4 py-3 flex items-center justify-between">
        <Link to="/dashboard">
          <Logo size="sm" />
        </Link>
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl text-[#34483A] hover:bg-[#E9E2D6]/40"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 bg-[#F2EEE5]/90 border-r border-[#E6E0D5] shrink-0 sticky top-0 h-screen overflow-y-auto">
        {/* Sidebar Brand Header */}
        <div className="p-6 border-b border-[#E6E0D5]">
          <Link to="/dashboard" className="block">
            <Logo size="md" showSubtitle />
          </Link>
          <div className="mt-3 flex items-center justify-between">
            <span className="text-[11px] font-semibold text-[#748A70] uppercase tracking-wider">
              Skincare Portal
            </span>
            {currentUser?.skinType && (
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-[#A8B99F]/20 text-[#34483A] font-medium border border-[#A8B99F]/30">
                {currentUser.skinType} Skin
              </span>
            )}
          </div>
        </div>

        {/* Primary Navigation Links */}
        <nav className="flex-1 px-4 py-5 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || (item.path !== '/dashboard' && location.pathname.startsWith(item.path));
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

        {/* Admin Quick Switch if admin role */}
        {isAdmin && (
          <div className="px-4 py-3 mx-4 my-2 rounded-2xl bg-[#34483A]/5 border border-[#A8B99F]/40">
            <div className="text-[11px] font-medium text-[#748A70] mb-1">Administrator Privileges</div>
            <Link
              to="/admin"
              className="text-xs font-semibold text-[#34483A] hover:text-[#748A70] flex items-center justify-between"
            >
              <span>Open Admin Console</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        )}

        {/* User Card & Logout in Footer */}
        <div className="p-4 border-t border-[#E6E0D5] bg-[#E9E2D6]/30">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-full bg-[#A8B99F]/30 border border-[#A8B99F] flex items-center justify-center text-xs font-bold text-[#34483A] shrink-0">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <div className="truncate">
                <div className="text-xs font-semibold text-[#34483A] truncate">
                  {currentUser?.name || 'Sara Ahmed'}
                </div>
                <div className="text-[10px] text-[#777A70] truncate">
                  {currentUser?.email || 'sara@example.com'}
                </div>
              </div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl text-xs font-medium text-[#777A70] hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-[#29372D]/30 backdrop-blur-xs flex">
          <div className="w-72 bg-[#F2EEE5] h-full p-5 flex flex-col justify-between shadow-xl">
            <div>
              <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D5]">
                <Logo size="sm" />
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-[#777A70]"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="mt-4 space-y-1.5">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium ${
                        isActive
                          ? 'bg-[#34483A] text-white'
                          : 'text-[#29372D] hover:bg-[#E9E2D6]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            <div className="pt-4 border-t border-[#E6E0D5]">
              <Link
                to="/admin"
                onClick={() => setMobileMenuOpen(false)}
                className="block text-xs font-medium text-[#748A70] py-2"
              >
                Switch to Admin Portal
              </Link>
              <button
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleLogout();
                }}
                className="w-full flex items-center justify-center gap-2 py-2 text-xs text-red-700 bg-red-50 rounded-xl mt-2"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
          <div className="flex-1" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top bar with quick action & breadcrumbs */}
        <header className="hidden md:flex items-center justify-between px-8 py-4 border-b border-[#E6E0D5] bg-white/60">
          <div className="flex items-center gap-2 text-xs text-[#777A70]">
            <span className="font-medium text-[#34483A]">SmartSkinAI</span>
            <span>/</span>
            <span className="capitalize">
              {location.pathname.replace('/', '').replace('-', ' ') || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link
              to="/analysis"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors shadow-xs"
            >
              <Camera className="w-3.5 h-3.5" />
              <span>New Skin Analysis</span>
            </Link>
            <Link
              to="/profile"
              className="w-8 h-8 rounded-full bg-[#E9E2D6] border border-[#DCC9AE] flex items-center justify-center text-xs font-bold text-[#34483A] hover:border-[#748A70]"
              title="My Profile"
            >
              {currentUser?.name ? currentUser.name.charAt(0) : 'U'}
            </Link>
          </div>
        </header>

        {/* Page Body with Framer Motion Page Transition */}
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

        {/* Persistent bottom disclaimer */}
        <div className="p-4 border-t border-[#E6E0D5] bg-[#F2EEE5]/60 text-center">
          <DisclaimerNotice compact />
        </div>
      </main>
    </div>
  );
};
