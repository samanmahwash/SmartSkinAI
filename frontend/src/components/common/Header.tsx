import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight, User, LogOut, Sparkles } from 'lucide-react';
import { Logo } from './Logo';
import { useAuth } from '../../context/AuthContext';

export const Header: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { isAuthenticated, currentUser, logout } = useAuth();
  const navigate = useNavigate();

  const navLinks = [
    { label: 'How It Works', href: '/#how-it-works' },
    { label: 'Skin Intelligence', href: '/#skin-intelligence' },
    { label: 'Product Match', href: '/#product-match' },
    { label: 'About', href: '/#about' },
  ];

  // Protected navigation handler: redirect to login if unauthenticated in the same tab
  const handleProtectedAction = (path: string) => {
    if (isAuthenticated) {
      navigate(path);
    } else {
      navigate('/login', { state: { from: path } });
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F2ECE0]/95 backdrop-blur-md border-b border-[#DCC9AE]/60 transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 focus:outline-none">
            <Logo size="md" showWordmark />
          </Link>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <a
                key={link.label}
                href={link.href}
                className="text-sm font-medium text-[#29372D]/80 hover:text-[#34483A] transition-colors"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right Action Buttons */}
          <div className="hidden md:flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to="/dashboard"
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold text-[#34483A] bg-[#A8B99F]/20 hover:bg-[#A8B99F]/30 transition-colors border border-[#A8B99F]/40"
                >
                  <User className="w-3.5 h-3.5 text-[#748A70]" />
                  <span>Dashboard ({currentUser?.name?.split(' ')[0] || 'User'})</span>
                </Link>
                {currentUser?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="px-3 py-1.5 rounded-full text-xs font-semibold text-[#748A70] hover:text-[#34483A] border border-[#A8B99F]/50 bg-white"
                  >
                    Admin Portal
                  </Link>
                )}
                <button
                  type="button"
                  onClick={() => logout()}
                  className="p-2 rounded-full text-[#777A70] hover:text-rose-700 hover:bg-rose-50 transition-colors"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-4">
                <Link
                  to="/login"
                  className="text-sm font-medium text-[#29372D] hover:text-[#748A70] transition-colors px-2 py-1"
                >
                  Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => handleProtectedAction('/dashboard')}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold bg-[#34483A] text-white hover:bg-[#29372D] shadow-xs hover:shadow transition-all group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 text-[#DCC9AE] group-hover:translate-x-0.5 transition-transform" />
                </button>
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-[#34483A] hover:bg-[#E9E2D6]/50 transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[#E6E0D5] bg-[#F7F4EC] px-4 pt-3 pb-6 space-y-3 animate-in slide-in-from-top-2">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2 rounded-lg text-sm font-medium text-[#29372D] hover:bg-[#E9E2D6]/40"
            >
              {link.label}
            </a>
          ))}
          <div className="pt-4 border-t border-[#E6E0D5] flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="w-full text-center py-2.5 rounded-xl bg-[#34483A] text-white font-medium text-sm"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl border border-[#DCC9AE] text-[#34483A] font-medium text-sm"
                >
                  Sign In
                </Link>
                <button
                  type="button"
                  onClick={() => handleProtectedAction('/dashboard')}
                  className="w-full text-center py-2.5 rounded-xl bg-[#34483A] text-white font-medium text-sm"
                >
                  Get Started
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
