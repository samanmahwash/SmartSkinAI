import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Check, 
  ArrowRight, 
  ArrowLeft, 
  Sparkles, 
  ShieldCheck, 
  User, 
  CheckCircle2, 
  AlertCircle,
  Droplets,
  Heart,
  Target,
  Sparkle,
  Layers,
  Leaf,
  Sliders,
  CheckCheck
} from 'lucide-react';
import { Logo } from '../components/common/Logo';
import { useAuth } from '../context/AuthContext';
import { SkinType, SkinConcern } from '../types';
import { calculateProfileCompletion } from '../services/api';

export const OnboardingPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, updateProfile } = useAuth();

  const [step, setStep] = useState(1);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const totalSteps = 4;

  // Profiling state
  const [name, setName] = useState(currentUser?.name || '');
  const [ageRange, setAgeRange] = useState(currentUser?.ageRange || '20-25');
  const [skinType, setSkinType] = useState<SkinType>(currentUser?.skinType || 'Combination');
  const [sensitivityLevel, setSensitivityLevel] = useState<'Sensitive' | 'Not sensitive' | 'Unsure'>(
    currentUser?.sensitivityLevel || 'Sensitive'
  );
  const [concerns, setConcerns] = useState<string[]>(
    currentUser?.concerns && currentUser.concerns.length > 0 
      ? currentUser.concerns 
      : ['Acne or pimples', 'Uneven texture']
  );
  const [skincareGoals, setSkincareGoals] = useState<string[]>(
    currentUser?.skincareGoals && currentUser.skincareGoals.length > 0 
      ? currentUser.skincareGoals 
      : ['Deep Hydration', 'Blemish & Acne Care', 'Skin Barrier Repair']
  );
  const [routineSteps, setRoutineSteps] = useState<string[]>(
    currentUser?.routineSteps && currentUser.routineSteps.length > 0 
      ? currentUser.routineSteps 
      : ['Gentle Cleanser', 'Daily Moisturizer', 'Broad-Spectrum Sunscreen (SPF)']
  );
  const [sensitivities, setSensitivities] = useState<string[]>(
    currentUser?.sensitivities && currentUser.sensitivities.length > 0
      ? currentUser.sensitivities
      : ['Artificial Fragrance']
  );
  const [preferences, setPreferences] = useState<string[]>(
    currentUser?.preferences && currentUser.preferences.length > 0
      ? currentUser.preferences
      : ['Fragrance-free', 'Non-comedogenic']
  );
  const [customAvoidance, setCustomAvoidance] = useState('');

  // 1. Skin Type Options
  const skinTypeOptions: { type: SkinType; title: string; desc: string; icon: string }[] = [
    { 
      type: 'Oily', 
      title: 'Oily', 
      desc: 'Shiny, large pores, breakouts',
      icon: '💧'
    },
    { 
      type: 'Dry', 
      title: 'Dry', 
      desc: 'Tight, rough, or flaky',
      icon: '🌾'
    },
    { 
      type: 'Combination', 
      title: 'Combination', 
      desc: 'Oily T-zone, normal or dry cheeks',
      icon: '⚖️'
    },
    { 
      type: 'Normal', 
      title: 'Normal', 
      desc: 'Balanced and smooth',
      icon: '✨'
    },
    { 
      type: 'Sensitive', 
      title: 'Sensitive', 
      desc: 'Easily irritated or red',
      icon: '🌸'
    },
    { 
      type: 'Not sure', 
      title: 'Unsure', 
      desc: 'We can help identify it',
      icon: '🔍'
    },
  ];

  // 2. Visible Concerns Options
  const concernOptions = [
    'Acne or pimples',
    'Blackheads',
    'Redness',
    'Dark spots or uneven-looking pigmentation',
    'Dryness',
    'Oiliness',
    'Uneven texture',
    'Fine lines & aging signs',
    'No major concern'
  ];

  // 3. Skincare Goals
  const goalOptions = [
    { id: 'Deep Hydration', label: 'Deep Hydration', desc: 'Boost moisture' },
    { id: 'Excess Oil Control', label: 'Excess Oil Control', desc: 'Reduce shine' },
    { id: 'Blemish & Acne Care', label: 'Blemish & Acne Care', desc: 'Fewer breakouts' },
    { id: 'Even-Looking Tone', label: 'Even-Looking Tone', desc: 'Fade marks, even tone' },
    { id: 'Skin Barrier Repair', label: 'Skin Barrier Repair', desc: 'Strengthen with ceramides' },
    { id: 'Calming Redness', label: 'Calming Redness', desc: 'Soothe flushed areas' },
    { id: 'Pore Refinement', label: 'Pore Refinement', desc: 'Clear, refined pores' }
  ];

  // 4. Daily Routine Steps
  const routineOptions = [
    'Gentle Cleanser',
    'Hydrating Toner',
    'Targeted Serum',
    'Daily Moisturizer',
    'Broad-Spectrum Sunscreen (SPF)',
    'Weekly Exfoliant / Mask'
  ];

  // 5. Common Avoidances & Preferences
  const commonSensitivities = [
    'Artificial Fragrance',
    'High Alcohol Denat',
    'Essential Oils',
    'Sodium Lauryl Sulfate (SLS)',
    'Coconut Oil',
    'Chemical Sunscreen Actives'
  ];

  const commonPreferences = [
    'Fragrance-free',
    'Alcohol-free',
    'Non-comedogenic',
    'Vegan & Cruelty-free',
    'Essential oil-free',
    'Sulfate-free'
  ];

  // Toggles
  const toggleConcern = (item: string) => {
    if (item === 'No major concern') {
      setConcerns(['No major concern']);
      return;
    }
    const filtered = concerns.filter(c => c !== 'No major concern');
    if (filtered.includes(item)) {
      setConcerns(filtered.filter(c => c !== item));
    } else {
      setConcerns([...filtered, item]);
    }
  };

  const toggleGoal = (id: string) => {
    if (skincareGoals.includes(id)) {
      setSkincareGoals(skincareGoals.filter(g => g !== id));
    } else {
      setSkincareGoals([...skincareGoals, id]);
    }
  };

  const toggleRoutine = (stepName: string) => {
    if (routineSteps.includes(stepName)) {
      setRoutineSteps(routineSteps.filter(r => r !== stepName));
    } else {
      setRoutineSteps([...routineSteps, stepName]);
    }
  };

  const toggleSensitivity = (item: string) => {
    if (sensitivities.includes(item)) {
      setSensitivities(sensitivities.filter(s => s !== item));
    } else {
      setSensitivities([...sensitivities, item]);
    }
  };

  const togglePreference = (pref: string) => {
    if (preferences.includes(pref)) {
      setPreferences(preferences.filter(p => p !== pref));
    } else {
      setPreferences([...preferences, pref]);
    }
  };

  const addCustomAvoidance = () => {
    const trimmed = customAvoidance.trim();
    if (trimmed && !sensitivities.includes(trimmed)) {
      setSensitivities([...sensitivities, trimmed]);
      setCustomAvoidance('');
    }
  };

  // Preview profile completion
  const previewProfile = {
    id: currentUser?.id || 'temp',
    name: name.trim() || 'Skincare Explorer',
    email: currentUser?.email || 'user@smartskin.ai',
    role: currentUser?.role || 'user',
    ageRange,
    skinType,
    sensitivityLevel,
    concerns,
    skincareGoals,
    routineSteps,
    sensitivities,
    preferences,
    notificationsEnabled: true,
    onboardingCompleted: true,
    createdAt: currentUser?.createdAt || new Date().toISOString().split('T')[0]
  };

  const completionScore = calculateProfileCompletion(previewProfile);

  const handleFinish = async () => {
    setSaving(true);
    setSaveError(null);
    const result = await updateProfile({
      name: name.trim() || 'Skincare Explorer',
      ageRange,
      skinType,
      sensitivityLevel,
      concerns: concerns.length > 0 ? concerns : ['No major concern'],
      skincareGoals: skincareGoals.length > 0 ? skincareGoals : ['Skin Barrier Repair'],
      routineSteps,
      sensitivities,
      preferences,
      onboardingCompleted: true
    });
    setSaving(false);

    // Only continue once the server has really saved the profile
    if (result.success) {
      navigate('/dashboard');
    } else {
      setSaveError(result.error || 'Your profile could not be saved. Please try again.');
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F4EC] flex flex-col justify-between p-4 sm:p-6 lg:p-10 select-none">
      
      {/* Top Header & Wizard Navigation */}
      <div className="max-w-4xl mx-auto w-full flex items-center justify-between pb-6 border-b border-[#E6E0D5]">
        <Logo size="md" showSubtitle />
        
        <div className="flex items-center gap-4">
          <div className="text-right">
            <span className="text-xs font-bold text-[#748A70] uppercase tracking-wider block">
              Step {step} of {totalSteps}
            </span>
            <span className="text-[11px] text-[#777A70]">
              {step === 1 && 'Skin Type & Sensitivity'}
              {step === 2 && 'Concerns & Skincare Goals'}
              {step === 3 && 'Routine & Formula Preferences'}
              {step === 4 && 'Review & Final Baseline'}
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E6E0D5] shadow-2xs">
            <Sparkles className="w-3.5 h-3.5 text-[#748A70]" />
            <span className="text-xs font-bold text-[#34483A]">{completionScore}%</span>
            <span className="text-[10px] text-[#777A70]">Complete</span>
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="max-w-4xl mx-auto w-full my-4">
        <div className="w-full bg-[#E6E0D5] h-2 rounded-full overflow-hidden">
          <motion.div 
            className="bg-[#34483A] h-full rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(step / totalSteps) * 100}%` }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
          />
        </div>
      </div>

      {/* Main Wizard Card */}
      <div className="max-w-3xl w-full mx-auto my-6 bg-white rounded-[2.5rem] shadow-sm border border-[#E6E0D5] p-6 sm:p-10 lg:p-12">
        <AnimatePresence mode="wait">
          
          {/* STEP 1: SKIN TYPE & SENSITIVITY */}
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                  Phase 1 • Basic Profile &amp; Skin Classification
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A] mt-1">
                  How would you classify your skin?
                </h2>
                <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
                  Used for ingredient checks.
                </p>
              </div>

              {/* Name & Age Range Row */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-[#34483A] mb-1.5">
                    What should we call you?
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your preferred name"
                    className="w-full px-4 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs sm:text-sm text-[#29372D] focus:outline-none focus:border-[#748A70]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#34483A] mb-1.5">
                    Age Group
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Under 18', '18-24', '25-34', '35-44', '45-54', '55+'].map((range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => setAgeRange(range)}
                        className={`py-2 px-2 rounded-xl text-xs font-medium border text-center transition-all ${
                          ageRange === range
                            ? 'bg-[#34483A] text-white border-[#34483A]'
                            : 'bg-[#F7F4EC]/40 text-[#29372D] border-[#E6E0D5] hover:border-[#DCC9AE]'
                        }`}
                      >
                        {range}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Skin Type Cards */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Primary Skin Type
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {skinTypeOptions.map((opt) => {
                    const isSelected = skinType === opt.type;
                    return (
                      <div
                        key={opt.type}
                        onClick={() => setSkinType(opt.type)}
                        className={`p-4 rounded-2xl border cursor-pointer transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#A8B99F]/15 border-[#748A70] ring-1 ring-[#748A70] shadow-xs'
                            : 'bg-white border-[#E6E0D5] hover:border-[#DCC9AE] hover:bg-[#F7F4EC]/30'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-base">{opt.icon}</span>
                            <span className="font-bold text-sm text-[#34483A]">{opt.title}</span>
                          </div>
                          {isSelected && <CheckCircle2 className="w-4 h-4 text-[#748A70]" />}
                        </div>
                        <p className="text-xs text-[#777A70] leading-relaxed font-light">
                          {opt.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Sensitivity Level Selection */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Skin Sensitivity Level
                </label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { id: 'Sensitive', label: 'Sensitive', hint: 'Easily irritated or flushed' },
                    { id: 'Not sensitive', label: 'Not Sensitive', hint: 'Resilient and balanced' },
                    { id: 'Unsure', label: 'Unsure', hint: 'Occasional reactivity' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSensitivityLevel(s.id as any)}
                      className={`p-3 rounded-2xl border text-center transition-all ${
                        sensitivityLevel === s.id
                          ? 'bg-[#34483A] text-white border-[#34483A] shadow-xs'
                          : 'bg-[#F7F4EC]/40 text-[#29372D] border-[#E6E0D5] hover:border-[#A8B99F]'
                      }`}
                    >
                      <span className="block text-xs font-bold">{s.label}</span>
                      <span className={`block text-[10px] mt-0.5 ${sensitivityLevel === s.id ? 'text-[#DCC9AE]' : 'text-[#777A70]'}`}>
                        {s.hint}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

            </motion.div>
          )}

          {/* STEP 2: CONCERNS & SKINCARE GOALS */}
          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                  Phase 2 • Visible Characteristics &amp; Objectives
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A] mt-1">
                  What visible characteristics are you focusing on?
                </h2>
                <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
                  Pick your concerns and goals.
                </p>
              </div>

              {/* Primary Concerns Multi-select */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Primary Skin Concerns (Select all that apply)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {concernOptions.map((c) => {
                    const isSelected = concerns.includes(c);
                    return (
                      <button
                        key={c}
                        type="button"
                        onClick={() => toggleConcern(c)}
                        className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#34483A] text-white border-[#34483A]'
                            : 'bg-[#F7F4EC]/40 text-[#29372D] border-[#E6E0D5] hover:border-[#DCC9AE]'
                        }`}
                      >
                        <span>{c}</span>
                        {isSelected ? (
                          <Check className="w-3.5 h-3.5 text-[#DCC9AE]" />
                        ) : (
                          <span className="text-[#A8B99F] text-xs">+</span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Skincare Goals Multi-select */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Primary Skincare Goals
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {goalOptions.map((g) => {
                    const isSelected = skincareGoals.includes(g.id);
                    return (
                      <div
                        key={g.id}
                        onClick={() => toggleGoal(g.id)}
                        className={`p-3.5 rounded-2xl border cursor-pointer transition-all ${
                          isSelected
                            ? 'bg-[#A8B99F]/20 border-[#748A70] ring-1 ring-[#748A70]'
                            : 'bg-white border-[#E6E0D5] hover:border-[#DCC9AE]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs font-bold text-[#34483A]">{g.label}</span>
                          {isSelected && <CheckCircle2 className="w-3.5 h-3.5 text-[#748A70]" />}
                        </div>
                        <p className="text-[11px] text-[#777A70] font-light leading-snug">
                          {g.desc}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}

          {/* STEP 3: ROUTINE & FORMULA PREFERENCES */}
          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                  Phase 3 • Habits &amp; Ingredient Preferences
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A] mt-1">
                  Routine &amp; Formula Sensitivities
                </h2>
                <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
                  Add ingredients to avoid and your routine.
                </p>
              </div>

              {/* Current Routine Steps */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Your Current Daily Routine Steps
                </label>
                <div className="flex flex-wrap gap-2">
                  {routineOptions.map((r) => {
                    const isSelected = routineSteps.includes(r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() => toggleRoutine(r)}
                        className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-colors ${
                          isSelected
                            ? 'bg-[#34483A] text-white border-[#34483A]'
                            : 'bg-[#F7F4EC]/50 text-[#29372D] border-[#E6E0D5] hover:border-[#A8B99F]'
                        }`}
                      >
                        {isSelected ? `✓ ${r}` : `+ ${r}`}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Ingredient Sensitivities & Avoidances */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Ingredients to Avoid
                </label>
                <div className="flex flex-wrap gap-2">
                  {commonSensitivities.map((s) => {
                    const isSelected = sensitivities.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSensitivity(s)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          isSelected
                            ? 'bg-amber-100 text-amber-900 border-amber-300 font-semibold'
                            : 'bg-[#F2EEE5] text-[#29372D] border-[#E6E0D5] hover:border-[#DCC9AE]'
                        }`}
                      >
                        {isSelected ? `⚠ Avoid: ${s}` : `+ ${s}`}
                      </button>
                    );
                  })}
                </div>

                {/* Custom Avoidance Adder */}
                <div className="flex gap-2 pt-2">
                  <input
                    type="text"
                    value={customAvoidance}
                    onChange={(e) => setCustomAvoidance(e.target.value)}
                    placeholder="Add ingredient (e.g. Tea Tree Oil)"
                    className="flex-1 px-4 py-2 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
                  />
                  <button
                    type="button"
                    onClick={addCustomAvoidance}
                    className="px-4 py-2 rounded-xl bg-[#748A70] hover:bg-[#34483A] text-white text-xs font-semibold transition-colors"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Formula Style Preferences */}
              <div className="space-y-2 pt-2">
                <label className="block text-xs font-bold text-[#34483A]">
                  Formula Preferences
                </label>
                <div className="flex flex-wrap gap-2">
                  {commonPreferences.map((p) => {
                    const isSelected = preferences.includes(p);
                    return (
                      <button
                        key={p}
                        type="button"
                        onClick={() => togglePreference(p)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                          isSelected
                            ? 'bg-[#748A70] text-white border-[#748A70]'
                            : 'bg-[#F7F4EC]/40 text-[#29372D] border-[#E6E0D5] hover:border-[#DCC9AE]'
                        }`}
                      >
                        {isSelected ? `✓ ${p}` : `+ ${p}`}
                      </button>
                    );
                  })}
                </div>
              </div>

            </motion.div>
          )}

          {/* STEP 4: REVIEW & CONFIRM */}
          {step === 4 && (
            <motion.div 
              key="step4"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.25 }}
              className="space-y-6"
            >
              <div>
                <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                  Phase 4 • Baseline Verification
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A] mt-1">
                  Review Your Skincare Baseline
                </h2>
                <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
                  Profile ready. Edit anytime in Settings.
                </p>
              </div>

              {/* Completion Card */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-[#A8B99F]/20 to-[#DCC9AE]/20 border border-[#A8B99F]/40 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#34483A] text-white flex items-center justify-center font-bold text-sm">
                    {completionScore}%
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#34483A]">Profile Baseline Complete</h4>
                    <p className="text-[11px] text-[#777A70]">Ready for analysis</p>
                  </div>
                </div>
                <CheckCheck className="w-5 h-5 text-[#748A70]" />
              </div>

              {/* Summary Details Grid */}
              <div className="space-y-3 bg-[#F7F4EC]/70 p-5 rounded-2xl border border-[#E6E0D5] text-xs">
                <div className="flex justify-between items-center py-1.5 border-b border-[#E6E0D5]">
                  <span className="text-[#777A70]">User Profile:</span>
                  <span className="font-bold text-[#34483A]">{name || 'Sara Ahmed'} ({ageRange})</span>
                </div>

                <div className="flex justify-between items-center py-1.5 border-b border-[#E6E0D5]">
                  <span className="text-[#777A70]">Skin Classification:</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold px-2 py-0.5 rounded-full bg-[#A8B99F]/20 text-[#34483A]">
                      {skinType}
                    </span>
                    <span className="text-[11px] text-[#777A70]">({sensitivityLevel})</span>
                  </div>
                </div>

                <div className="py-1.5 border-b border-[#E6E0D5]">
                  <span className="text-[#777A70] block mb-1">Focus Concerns:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {concerns.map(c => (
                      <span key={c} className="px-2 py-0.5 rounded-md bg-white border border-[#E6E0D5] text-[11px] font-medium text-[#34483A]">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="py-1.5 border-b border-[#E6E0D5]">
                  <span className="text-[#777A70] block mb-1">Target Goals:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {skincareGoals.map(g => (
                      <span key={g} className="px-2 py-0.5 rounded-md bg-[#A8B99F]/20 border border-[#A8B99F]/40 text-[11px] font-medium text-[#34483A]">
                        {g}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="py-1.5 border-b border-[#E6E0D5]">
                  <span className="text-[#777A70] block mb-1">Avoidance List:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {sensitivities.length > 0 ? (
                      sensitivities.map(s => (
                        <span key={s} className="px-2 py-0.5 rounded-md bg-amber-50 border border-amber-200 text-[11px] font-medium text-amber-900">
                          {s}
                        </span>
                      ))
                    ) : (
                      <span className="text-[11px] text-[#777A70] italic">None specified</span>
                    )}
                  </div>
                </div>

                <div className="py-1">
                  <span className="text-[#777A70] block mb-1">Current Routine Steps:</span>
                  <div className="flex flex-wrap gap-1.5">
                    {routineSteps.map(r => (
                      <span key={r} className="px-2 py-0.5 rounded-md bg-white border border-[#E6E0D5] text-[11px] text-[#34483A]">
                        {r}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* FYP Educational Note */}
              <div className="p-3.5 rounded-2xl bg-white border border-[#E6E0D5] flex items-center gap-2.5 text-xs text-[#777A70]">
                <ShieldCheck className="w-4 h-4 text-[#748A70] shrink-0" />
                <span>
                  Demo: data stays in your browser.
                </span>
              </div>
            </motion.div>
          )}

        </AnimatePresence>

        {saveError && (
          <div className="mt-6 p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800">
            {saveError}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between pt-8 border-t border-[#E6E0D5] mt-6">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep(step - 1)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="text-xs text-[#777A70] hover:underline cursor-pointer"
            >
              Skip setup for now
            </button>
          )}

          {step < totalSteps ? (
            <button
              type="button"
              onClick={() => setStep(step + 1)}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors shadow-xs cursor-pointer"
            >
              <span>Continue</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              disabled={saving}
              className="inline-flex items-center gap-2 px-7 py-3 rounded-full text-xs font-bold bg-[#748A70] text-white hover:bg-[#34483A] transition-colors shadow-sm cursor-pointer disabled:opacity-70"
            >
              <span>{saving ? 'Saving...' : 'Save Profile & Go to Dashboard'}</span>
              <Check className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>

      <div className="max-w-md mx-auto w-full text-center">
        <div className="text-[11px] text-[#777A70]">
          SmartSkinAI • Soft Luxury Skincare Design System
        </div>
      </div>

    </div>
  );
};
