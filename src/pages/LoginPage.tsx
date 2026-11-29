import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Eye, 
  EyeOff, 
  Lock, 
  Mail, 
  ArrowRight, 
  Sparkles, 
  AlertCircle, 
  ShieldCheck, 
  CheckCircle2,
  ArrowLeft,
  X,
  Send,
  HelpCircle
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loading } = useAuth();

  const destination = (location.state as { from?: string })?.from || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Forgot password modal state (clean UI modal, no browser alert)
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotSubmitted, setForgotSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail || !password) {
      setError('Please provide both your registered email and password.');
      return;
    }

    // Basic email format check
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(cleanEmail)) {
      setError('Please enter a valid email address (e.g. name@example.com).');
      return;
    }

    setError(null);
    const result = await login(cleanEmail, password);

    if (result.success && result.user) {
      // Role-based destination routing
      if (result.user.role === 'admin') {
        const target = destination.startsWith('/admin') ? destination : '/admin';
        navigate(target, { replace: true });
      } else {
        // If the user hasn't completed onboarding, direct them to complete it
        if (!result.user.onboardingCompleted) {
          navigate('/onboarding', { replace: true });
        } else {
          const target = destination.startsWith('/admin') ? '/dashboard' : destination;
          navigate(target, { replace: true });
        }
      }
    } else {
      setError(result.error || 'Authentication failed. Please verify your credentials.');
    }
  };

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!forgotEmail.trim()) return;
    setForgotSubmitted(true);
    setTimeout(() => {
      // Reset after brief display
      setTimeout(() => {
        setShowForgotModal(false);
        setForgotSubmitted(false);
        setForgotEmail('');
      }, 2000);
    }, 1200);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#F3ECE0] flex items-center justify-center p-4 sm:p-6 lg:p-10 select-none"
    >
      <div className="w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl border border-[#E6E0D5] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[640px]">
        
        {/* Left Editorial Visual Pane (Desktop) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#34483A] via-[#29372D] to-[#1E2821] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
          {/* Luminous Glow Halo */}
          <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#A8B99F]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#DCC9AE]/15 blur-3xl pointer-events-none" />

          {/* Top Brand & Back Link */}
          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20 group-hover:bg-white/20 transition-colors">
                <ArrowLeft className="w-4 h-4 text-[#DCC9AE]" />
              </div>
              <span className="text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                Home
              </span>
            </Link>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-[#A8B99F] bg-white/10 px-3 py-1 rounded-full border border-white/15 flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3 text-[#DCC9AE]" />
              Secure Skincare Portal
            </span>
          </div>

          {/* Centerpiece Art & Copy */}
          <div className="relative z-10 my-10 space-y-6">
            <div className="w-28 h-28 rounded-full border border-white/25 p-1 shadow-2xl relative mx-auto lg:mx-0 overflow-hidden animate-float-slow">
              <img
                src="/images/hero-art-seamless.png"
                alt="SmartSkinAI Orb"
                className="w-full h-full object-cover rounded-full"
              />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                Your skin, decoded.<br />
                Your care, reimagined.
              </h2>
              <p className="text-xs text-[#E9E2D6]/80 leading-relaxed font-light">
                Sign in to your skin dashboard.
              </p>
            </div>

            {/* Feature Pills */}
            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2.5 text-xs text-[#E9E2D6]/90">
                <CheckCircle2 className="w-4 h-4 text-[#A8B99F] shrink-0" />
                <span>5-Zone Biometric Facial Mapping</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#E9E2D6]/90">
                <CheckCircle2 className="w-4 h-4 text-[#A8B99F] shrink-0" />
                <span>Evidence-Backed Ingredient Intelligence</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#E9E2D6]/90">
                <CheckCircle2 className="w-4 h-4 text-[#A8B99F] shrink-0" />
                <span>Personalized Virtual Cosmetic Shelf</span>
              </div>
            </div>
          </div>

          {/* Bottom Security Note */}
          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-[#A8B99F]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Evidence-Informed System
            </span>
            <span className="text-white/40">Frontend Prototype</span>
          </div>
        </div>

        {/* Right Form Pane - Standard Clean Consumer Skincare Login */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between bg-white">
          
          <div>
            {/* Mobile Home Link */}
            <div className="flex lg:hidden items-center justify-between pb-6 mb-6 border-b border-[#E6E0D5]">
              <Link to="/">
                <Logo size="sm" />
              </Link>
              <Link to="/" className="text-xs font-semibold text-[#748A70]">
                ← Back to Website
              </Link>
            </div>

            {/* Header Titles */}
            <div className="mb-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-3 border border-[#A8B99F]/40">
                <Sparkles className="w-3.5 h-3.5 text-[#748A70]" />
                <span>Welcome Back</span>
              </div>
              <h1 className="font-serif text-3xl font-bold text-[#34483A]">
                Sign In to SmartSkinAI
              </h1>
              <p className="text-xs sm:text-sm text-[#777A70] mt-1.5 font-light">
                Enter your credentials.
              </p>
            </div>

            {/* Error Banner */}
            {error && (
              <motion.div 
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-5 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5"
              >
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </motion.div>
            )}

            {/* Authentication Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#34483A] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] placeholder-[#777A70]/60 focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70] transition-colors"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-[#34483A]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setForgotEmail(email);
                      setShowForgotModal(true);
                    }}
                    className="text-[11px] font-semibold text-[#748A70] hover:text-[#34483A] transition-colors cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••••••"
                    className="w-full pl-10 pr-11 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] placeholder-[#777A70]/60 focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70] transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-[#777A70] hover:text-[#34483A] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Remember Me */}
              <div className="flex items-center pt-1">
                <label className="flex items-center gap-2 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="w-4 h-4 rounded text-[#34483A] border-[#DCC9AE] focus:ring-[#748A70]"
                  />
                  <span className="text-xs text-[#777A70]">Remember this device for 30 days</span>
                </label>
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full mt-2 py-3.5 px-6 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-70"
              >
                {loading ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>Signing In...</span>
                  </div>
                ) : (
                  <>
                    <span>Sign In to Dashboard</span>
                    <ArrowRight className="w-4 h-4 text-[#DCC9AE] group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>

            {/* Social Authentication / Quick Demo Fill */}
            <div className="mt-6 pt-6 border-t border-[#E6E0D5]">
              <div className="text-center mb-4">
                <span className="text-[11px] uppercase tracking-wider text-[#777A70] bg-white px-3 relative -top-3">
                  Or continue with
                </span>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setEmail('sara@example.com');
                    setPassword('Password123');
                  }}
                  className="py-2.5 px-4 rounded-xl border border-[#E6E0D5] hover:bg-[#F7F4EC] text-xs font-semibold text-[#34483A] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"/>
                    <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.26 21.36 7.33 24 12 24z"/>
                    <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 10.04 0 12s.45 3.82 1.25 5.42l4.03-3.15z"/>
                    <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"/>
                  </svg>
                  <span>Google Account</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEmail('apple.user@icloud.com');
                    setPassword('ApplePass123');
                  }}
                  className="py-2.5 px-4 rounded-xl border border-[#E6E0D5] hover:bg-[#F7F4EC] text-xs font-semibold text-[#34483A] flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4 fill-current text-[#29372D]" viewBox="0 0 170 170">
                    <path d="M150.37 130.25c-2.45 5.66-5.35 10.87-8.71 15.66-4.58 6.53-8.33 11.05-11.22 13.56-4.48 4.12-9.28 6.23-14.42 6.35-3.69 0-8.14-1.05-13.32-3.18-5.19-2.12-9.97-3.17-14.34-3.17-4.58 0-9.49 1.05-14.75 3.17-5.26 2.13-9.5 3.24-12.74 3.35-4.35.13-9.16-1.9-14.42-6.08-3.69-3.04-7.58-7.7-11.66-13.98-5.74-8.8-10.4-18.72-13.98-29.74-3.59-11.03-5.38-21.75-5.38-32.18 0-14.34 3.73-26.15 11.2-35.43 7.46-9.28 16.71-14.05 27.75-14.31 4.71 0 10.02 1.25 15.93 3.75 5.91 2.5 9.77 3.82 11.59 3.96 1.48-.14 5.37-1.46 11.66-3.96 6.29-2.5 11.36-3.68 15.2-3.55 13.04.66 23.36 5.56 30.96 14.69-11.47 6.94-17.07 16.48-16.8 28.61.27 9.55 3.96 17.51 11.07 23.88 7.11 6.37 15.65 10.15 25.62 11.33-2.12 6.53-4.71 13.12-7.78 19.78zM119.22 31.84c0-7.39 2.66-14.28 7.98-20.67 5.32-6.39 12-10.59 20.04-12.61.94 7.66-1.47 14.81-7.23 21.45-5.76 6.64-12.7 10.57-20.79 11.83z" />
                  </svg>
                  <span>Apple ID</span>
                </button>
              </div>

              {/* Discreet Viva / Examiner Testing Helper */}
              {/*<div className="mt-4 p-3 rounded-xl bg-[#F7F4EC]/80 border border-[#E6E0D5] text-[11px] text-[#777A70] flex items-start gap-2">
                <HelpCircle className="w-3.5 h-3.5 text-[#748A70] shrink-0 mt-0.5" />
                <span>
                  <strong>Demo:</strong> Any email works, or use <code className="text-[#34483A] font-semibold bg-white px-1.5 py-0.5 rounded border border-[#E6E0D5]">admin@smartskin.ai</code> for Admin.
                </span>
              </div>*/}
            </div>
          </div>

          {/* Bottom Switch Link */}
          <div className="mt-8 pt-4 border-t border-[#E6E0D5] flex items-center justify-between text-xs text-[#777A70]">
            <span>Don't have an account yet?</span>
            <Link
              to="/register"
              className="font-bold text-[#34483A] hover:text-[#748A70] flex items-center gap-1 transition-colors"
            >
              <span>Create Account</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </div>

      {/* Forgot Password Modal (No browser alert) */}
      <AnimatePresence>
        {showForgotModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-xs">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-2xl border border-[#E6E0D5] space-y-5"
            >
              <div className="flex items-center justify-between">
                <div className="w-10 h-10 rounded-2xl bg-[#A8B99F]/20 flex items-center justify-center">
                  <Lock className="w-5 h-5 text-[#34483A]" />
                </div>
                <button
                  onClick={() => setShowForgotModal(false)}
                  className="w-8 h-8 rounded-full bg-[#F7F4EC] flex items-center justify-center text-[#777A70] hover:text-[#34483A] transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div>
                <h3 className="font-serif text-xl font-bold text-[#34483A]">
                  Reset Your Password
                </h3>
                <p className="text-xs text-[#777A70] mt-1 font-light leading-relaxed">
                  Enter your email to reset your password.
                </p>
              </div>

              {forgotSubmitted ? (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2.5">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <span>Password reset instructions have been sent to <strong>{forgotEmail}</strong>.</span>
                </div>
              ) : (
                <form onSubmit={handleForgotSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#34483A] mb-1.5">
                      Account Email
                    </label>
                    <input
                      type="email"
                      required
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      placeholder="name@example.com"
                      className="w-full px-4 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Send className="w-3.5 h-3.5 text-[#DCC9AE]" />
                    <span>Send Password Reset Instructions</span>
                  </button>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </motion.div>
  );
};
