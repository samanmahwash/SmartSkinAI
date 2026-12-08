import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, Eye, EyeOff, AlertCircle, ArrowRight, ArrowLeft, KeyRound } from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { authService } from '../services/api';

// Opened from the link in the "Reset your password" email: /reset-password?token=...
export const ResetPasswordPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter identical passwords.');
      return;
    }

    setError(null);
    setSubmitting(true);
    const result = await authService.resetPassword(token, password);
    setSubmitting(false);

    if (result.success) {
      navigate('/login?reset=1', { replace: true });
    } else {
      setError(result.message);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#F3ECE0] flex items-center justify-center p-4 sm:p-6"
    >
      <div className="w-full max-w-md bg-white rounded-[2rem] shadow-2xl border border-[#E6E0D5] p-8 sm:p-10 space-y-6">
        <div className="flex items-center justify-between">
          <Link to="/"><Logo size="sm" /></Link>
          <Link to="/login" className="text-xs font-semibold text-[#748A70] flex items-center gap-1">
            <ArrowLeft className="w-3.5 h-3.5" /> Sign in
          </Link>
        </div>

        <div>
          <div className="w-12 h-12 rounded-2xl bg-[#A8B99F]/20 flex items-center justify-center mb-3">
            <KeyRound className="w-6 h-6 text-[#34483A]" />
          </div>
          <h1 className="font-serif text-2xl font-bold text-[#34483A]">Choose a new password</h1>
          <p className="text-xs text-[#777A70] mt-1.5 font-light">
            Enter a new password for your SmartSkinAI account.
          </p>
        </div>

        {!token ? (
          <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>This reset link is incomplete. Please use the link from your email, or request a new one from the sign-in page.</span>
          </div>
        ) : (
          <>
            {error && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#34483A] mb-1.5">New password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 characters"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-3.5 text-[#777A70] hover:text-[#34483A] cursor-pointer"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#34483A] mb-1.5">Confirm new password</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat the password"
                    className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
              >
                {submitting ? (
                  <span>Saving...</span>
                ) : (
                  <>
                    <span>Update password</span>
                    <ArrowRight className="w-4 h-4 text-[#DCC9AE]" />
                  </>
                )}
              </button>
            </form>
          </>
        )}
      </div>
    </motion.div>
  );
};
