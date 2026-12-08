import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  User, 
  Mail, 
  Lock, 
  Eye,
  EyeOff,
  ArrowRight, 
  ArrowLeft,
  CheckCircle2, 
  ShieldCheck, 
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/api';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // "Check your email" screen state (shown after the verification link is sent)
  const [sentToEmail, setSentToEmail] = useState<string | null>(null);
  const [resending, setResending] = useState(false);
  const [resendNote, setResendNote] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  // Counts down the "Resend" button (the backend also limits resends to one per minute)
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  // Compute password strength
  const getPasswordStrength = (pwd: string): { label: string; percent: number; color: string } => {
    if (!pwd) return { label: 'Empty', percent: 0, color: 'bg-gray-200' };
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 8) score += 1;
    if (/[0-9]/.test(pwd)) score += 1;
    if (/[^A-Za-z0-9]/.test(pwd) || /[A-Z]/.test(pwd)) score += 1;

    if (score <= 1) return { label: 'Weak', percent: 25, color: 'bg-rose-400' };
    if (score === 2) return { label: 'Fair', percent: 50, color: 'bg-amber-400' };
    if (score === 3) return { label: 'Good', percent: 75, color: 'bg-[#748A70]' };
    return { label: 'Strong', percent: 100, color: 'bg-[#34483A]' };
  };

  const strength = getPasswordStrength(password);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !password || !confirmPassword) {
      setError('Please fill in all required fields.');
      return;
    }
    if (!/^[A-Za-z\u0600-\u06FF][A-Za-z\u0600-\u06FF\s.'-]*$/.test(fullName.trim())) {
      setError('Name can only contain letters (no numbers or symbols).');
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please provide a valid email address.');
      return;
    }

    // The backend requires at least 8 characters
    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match. Please re-enter identical passwords.');
      return;
    }

    if (!agreeTerms) {
      setError('Please accept the terms.');
      return;
    }

    setError(null);
    const result = await register(fullName.trim(), email.trim(), password);

    if (result.success && result.verificationRequired) {
      // No account exists yet: it is created when the user opens the emailed link.
      setSentToEmail(result.email || email.trim().toLowerCase());
      setCooldown(60);
      setResendNote(null);
    } else if (result.success && result.user) {
      // Verification is switched off on the server: the user is signed in already
      navigate('/onboarding', { replace: true });
    } else {
      setError(result.error || 'Registration failed. Try again.');
    }
  };

  const handleResend = async () => {
    if (!sentToEmail || cooldown > 0 || resending) return;
    setResending(true);
    setResendNote(null);
    const res = await authService.resendVerification(sentToEmail);
    setResending(false);
    setCooldown(60);
    setResendNote(
      res.success
        ? 'A new link has been sent. Check your inbox and spam folder.'
        : res.message
    );
  };

  const handleUseDifferentEmail = () => {
    setSentToEmail(null);
    setResendNote(null);
    setCooldown(0);
    setPassword('');
    setConfirmPassword('');
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -14 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className="min-h-screen bg-[#F3ECE0] flex items-center justify-center p-4 sm:p-6 lg:p-10 select-none"
    >
      <div className="w-full max-w-5xl bg-white rounded-[2.5rem] shadow-2xl border border-[#E6E0D5] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[660px]">
        
        {/* Left Editorial Visual Pane */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#34483A] via-[#29372D] to-[#1E2821] text-white p-8 sm:p-12 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#A8B99F]/20 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-[#DCC9AE]/15 blur-3xl pointer-events-none" />

          {/* Top Brand & Back */}
          <div className="relative z-10 flex items-center justify-between">
            <Link to="/" className="inline-flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center border border-white/20 group-hover:bg-white/20 transition-colors">
                <ArrowLeft className="w-4 h-4 text-[#DCC9AE]" />
              </div>
              <span className="text-xs font-semibold text-white/80 group-hover:text-white transition-colors">
                Home
              </span>
            </Link>
            <span className="text-[10px] tracking-widest uppercase font-semibold text-[#A8B99F] bg-white/10 px-3 py-1 rounded-full border border-white/15">
              New Account
            </span>
          </div>

          {/* Centerpiece Art & Copy */}
          <div className="relative z-10 my-8 space-y-6">
            <div className="w-24 h-24 rounded-full border border-white/25 p-1 shadow-2xl relative mx-auto lg:mx-0 overflow-hidden animate-float-slow">
              <img
                src="/images/hero-art-seamless.png"
                alt="SmartSkinAI Orb"
                className="w-full h-full object-cover rounded-full"
              />
            </div>

            <div className="space-y-2">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                Cultivate evidence-informed care.
              </h2>
              <p className="text-xs text-[#E9E2D6]/80 leading-relaxed font-light">
                Create your profile and start tracking.
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              <div className="flex items-center gap-2.5 text-xs text-[#E9E2D6]/90">
                <CheckCircle2 className="w-4 h-4 text-[#A8B99F] shrink-0" />
                <span>Personalized Comedogenic &amp; Irritant Avoidance</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#E9E2D6]/90">
                <CheckCircle2 className="w-4 h-4 text-[#A8B99F] shrink-0" />
                <span>Automated Formula Suitability Cross-Check</span>
              </div>
              <div className="flex items-center gap-2.5 text-xs text-[#E9E2D6]/90">
                <CheckCircle2 className="w-4 h-4 text-[#A8B99F] shrink-0" />
                <span>Longitudinal Image Comparison Journal</span>
              </div>
            </div>
          </div>

          <div className="relative z-10 pt-4 border-t border-white/10 flex items-center justify-between text-[11px] text-[#A8B99F]">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5" />
              Evidence-Based Intelligence
            </span>
            <span className="text-white/40">Frontend Prototype</span>
          </div>
        </div>

        {/* Right Form Pane */}
        <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-between bg-white overflow-y-auto">
          
          <div>
            <div className="flex lg:hidden items-center justify-between pb-6 mb-6 border-b border-[#E6E0D5]">
              <Link to="/">
                <Logo size="sm" />
              </Link>
              <Link to="/" className="text-xs font-semibold text-[#748A70]">
                ← Back to Website
              </Link>
            </div>

            {sentToEmail ? (
              /* ---------- Check your email screen ---------- */
              <div className="space-y-5">
                <div className="w-14 h-14 rounded-2xl bg-[#A8B99F]/20 flex items-center justify-center">
                  <Mail className="w-7 h-7 text-[#34483A]" />
                </div>

                <div>
                  <h1 className="font-serif text-3xl font-bold text-[#34483A]">
                    Check your email
                  </h1>
                  <p className="text-sm text-[#777A70] mt-2 font-light leading-relaxed">
                    We sent a verification link to{' '}
                    <strong className="text-[#34483A] font-semibold break-all">{sentToEmail}</strong>.
                    Your account will be created as soon as you open it.
                  </p>
                </div>

                <ol className="space-y-2.5 text-xs text-[#777A70]">
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#748A70] shrink-0 mt-0.5" />
                    <span>Open the email from SmartSkinAI (check Spam or Promotions if you don't see it).</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#748A70] shrink-0 mt-0.5" />
                    <span>Click <strong>Verify email</strong>. The link is valid for 24 hours.</span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#748A70] shrink-0 mt-0.5" />
                    <span>Come back here and sign in to set up your skin profile.</span>
                  </li>
                </ol>

                {resendNote && (
                  <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{resendNote}</span>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row gap-3 pt-1">
                  <Link
                    to="/login"
                    className="flex-1 py-3 px-6 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-sm font-semibold shadow-md transition-all flex items-center justify-center gap-2"
                  >
                    <span>Go to Sign In</span>
                    <ArrowRight className="w-4 h-4 text-[#DCC9AE]" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleResend}
                    disabled={cooldown > 0 || resending}
                    className="flex-1 py-3 px-6 rounded-full border border-[#E6E0D5] hover:bg-[#F7F4EC] text-[#34483A] text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer disabled:cursor-not-allowed"
                  >
                    {resending
                      ? 'Sending...'
                      : cooldown > 0
                        ? `Resend link in ${cooldown}s`
                        : 'Resend link'}
                  </button>
                </div>

                <button
                  type="button"
                  onClick={handleUseDifferentEmail}
                  className="text-xs font-semibold text-[#748A70] hover:text-[#34483A] transition-colors cursor-pointer"
                >
                  Wrong email? Start again
                </button>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
                    <Sparkles className="w-3.5 h-3.5 text-[#748A70]" />
                    <span>Begin Your Journey</span>
                  </div>
                  <h1 className="font-serif text-3xl font-bold text-[#34483A]">
                    Create Your Account
                  </h1>
                  <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
                    Create your account.
                  </p>
                </div>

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

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-[#34483A] mb-1.5">
                      Full Name
                    </label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                      <input
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Sara Ahmed"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] placeholder-[#777A70]/60 focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70] transition-colors"
                      />
                    </div>
                  </div>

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
                        placeholder="sara@example.com"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] placeholder-[#777A70]/60 focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70] transition-colors"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-[#34483A] mb-1.5">
                        Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] placeholder-[#777A70]/60 focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70] transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3.5 text-[#777A70] hover:text-[#34483A] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-[#34483A] mb-1.5">
                        Confirm Password
                      </label>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3.5 pointer-events-none" />
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          required
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="••••••••••••"
                          className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-sm text-[#29372D] placeholder-[#777A70]/60 focus:outline-none focus:border-[#748A70] focus:ring-1 focus:ring-[#748A70] transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                          className="absolute right-3 top-3.5 text-[#777A70] hover:text-[#34483A] cursor-pointer"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Password Strength Indicator */}
                  {password && (
                    <div className="space-y-1.5 pt-1">
                      <div className="flex justify-between items-center text-[11px]">
                        <span className="text-[#777A70]">Password strength:</span>
                        <span className="font-semibold text-[#34483A]">{strength.label}</span>
                      </div>
                      <div className="w-full h-1.5 bg-[#E6E0D5] rounded-full overflow-hidden">
                        <div 
                          className={`h-full transition-all duration-300 ${strength.color}`} 
                          style={{ width: `${strength.percent}%` }}
                        />
                      </div>
                    </div>
                  )}

                  {/* Terms Agreement */}
                  <div className="pt-2">
                    <label className="flex items-start gap-2.5 cursor-pointer select-none">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="w-4 h-4 mt-0.5 rounded text-[#34483A] border-[#DCC9AE] focus:ring-[#748A70]"
                      />
                      <span className="text-xs text-[#777A70] leading-relaxed">
                        I agree to the terms. This is an informational tool, not medical advice.
                      </span>
                    </label>
                  </div>

                  {/* Submit CTA */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full mt-3 py-3.5 px-6 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-sm font-semibold shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2 group cursor-pointer disabled:opacity-70"
                  >
                    {loading ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Sending verification link...</span>
                      </div>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight className="w-4 h-4 text-[#DCC9AE] group-hover:translate-x-1 transition-transform" />
                      </>
                    )}
                  </button>
                </form>
              </>
            )}
          </div>

          {/* Bottom Switch Link */}
          <div className="mt-8 pt-4 border-t border-[#E6E0D5] flex items-center justify-between text-xs text-[#777A70]">
            <span>Already have an account?</span>
            <Link
              to="/login"
              className="font-bold text-[#34483A] hover:text-[#748A70] flex items-center gap-1 transition-colors"
            >
              <span>Sign In</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>

      </div>
    </motion.div>
  );
};