import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  User, 
  ShieldCheck, 
  Check, 
  LogOut, 
  X,
  Sparkles,
  Droplets,
  Heart,
  Layers,
  Save,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { SkinType, SkinConcern } from '../types';
import { calculateProfileCompletion } from '../services/api';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser, updateProfile, logout } = useAuth();

  const [name, setName] = useState(currentUser?.name || '');
  const [email] = useState(currentUser?.email || '');
  const [ageRange, setAgeRange] = useState(currentUser?.ageRange || '20-25');
  const [bio, setBio] = useState(currentUser?.bio || '');
  const [skinType, setSkinType] = useState<SkinType>(currentUser?.skinType || 'Combination');
  const [sensitivityLevel, setSensitivityLevel] = useState<'Sensitive' | 'Not sensitive' | 'Unsure'>(
    currentUser?.sensitivityLevel || 'Sensitive'
  );
  const [concerns, setConcerns] = useState<string[]>(currentUser?.concerns || []);
  const [skincareGoals, setSkincareGoals] = useState<string[]>(currentUser?.skincareGoals || []);
  const [routineSteps, setRoutineSteps] = useState<string[]>(currentUser?.routineSteps || []);
  const [sensitivities, setSensitivities] = useState<string[]>(currentUser?.sensitivities || []);
  const [preferences, setPreferences] = useState<string[]>(currentUser?.preferences || []);
  const [notificationsEnabled, setNotificationsEnabled] = useState(
    currentUser?.notificationsEnabled ?? true
  );

  const [newSensitivity, setNewSensitivity] = useState('');
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Available options
  const availableConcerns = [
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

  const availableGoals = [
    'Deep Hydration',
    'Excess Oil Control',
    'Blemish & Acne Care',
    'Even-Looking Tone',
    'Skin Barrier Repair',
    'Calming Redness',
    'Pore Refinement'
  ];

  const availableRoutine = [
    'Gentle Cleanser',
    'Hydrating Toner',
    'Targeted Serum',
    'Daily Moisturizer',
    'Broad-Spectrum Sunscreen (SPF)',
    'Weekly Exfoliant / Mask'
  ];

  const availablePreferences = [
    'Fragrance-free',
    'Alcohol-free',
    'Non-comedogenic',
    'Vegan & Cruelty-free',
    'Essential oil-free',
    'Sulfate-free'
  ];

  const handleToggleConcern = (c: string) => {
    if (c === 'No major concern') {
      setConcerns(['No major concern']);
      return;
    }
    const filtered = concerns.filter(x => x !== 'No major concern');
    if (filtered.includes(c)) {
      setConcerns(filtered.filter(x => x !== c));
    } else {
      setConcerns([...filtered, c]);
    }
  };

  const handleToggleGoal = (g: string) => {
    if (skincareGoals.includes(g)) {
      setSkincareGoals(skincareGoals.filter(x => x !== g));
    } else {
      setSkincareGoals([...skincareGoals, g]);
    }
  };

  const handleToggleRoutine = (r: string) => {
    if (routineSteps.includes(r)) {
      setRoutineSteps(routineSteps.filter(x => x !== r));
    } else {
      setRoutineSteps([...routineSteps, r]);
    }
  };

  const handleTogglePreference = (p: string) => {
    if (preferences.includes(p)) {
      setPreferences(preferences.filter(x => x !== p));
    } else {
      setPreferences([...preferences, p]);
    }
  };

  const handleAddSensitivity = () => {
    const trimmed = newSensitivity.trim();
    if (trimmed && !sensitivities.includes(trimmed)) {
      setSensitivities([...sensitivities, trimmed]);
      setNewSensitivity('');
    }
  };

  const handleRemoveSensitivity = (item: string) => {
    setSensitivities(sensitivities.filter(s => s !== item));
  };

  // Profile completion score
  const completionScore = calculateProfileCompletion({
    id: currentUser?.id || 'temp',
    name,
    email,
    role: currentUser?.role || 'user',
    ageRange,
    skinType,
    sensitivityLevel,
    concerns,
    skincareGoals,
    routineSteps,
    sensitivities,
    preferences,
    notificationsEnabled,
    onboardingCompleted: true,
    createdAt: currentUser?.createdAt || '2026-09-10'
  });

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaveError(null);
    setSaveSuccess(false);
    // The email address is not sent: it cannot be changed from this page.
    const result = await updateProfile({
      name: name.trim(),
      ageRange,
      bio,
      skinType,
      sensitivityLevel,
      concerns,
      skincareGoals,
      routineSteps,
      sensitivities,
      preferences,
      notificationsEnabled
    });
    setSaving(false);

    if (result.success) {
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3500);
    } else {
      setSaveError(result.error || 'Your changes could not be saved. Please try again.');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E6E0D5]">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
            <User className="w-3.5 h-3.5 text-[#748A70]" />
            <span>Account Profile &amp; Preferences</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            My Skin Profile &amp; Intelligence Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Keep your profile up to date.
          </p>
        </div>

        {/* Profile Completion Meter */}
        <div className="p-3.5 rounded-2xl bg-white border border-[#E6E0D5] shadow-xs flex items-center gap-3 shrink-0">
          <div className="w-10 h-10 rounded-full bg-[#34483A] text-white flex items-center justify-center font-bold text-xs">
            {completionScore}%
          </div>
          <div>
            <span className="text-[10px] text-[#777A70] uppercase font-bold tracking-wider block">Profile Score</span>
            <span className="text-xs font-bold text-[#34483A]">
              {completionScore === 100 ? 'Fully Detailed' : 'In Progress'}
            </span>
          </div>
        </div>
      </div>

      {/* Save Success Banner */}
      {saveSuccess && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2.5 animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>Profile changes saved to your account.</span>
        </div>
      )}
      {saveError && (
        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 flex items-center gap-2.5 animate-in fade-in">
          <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>{saveError}</span>
        </div>
      )}

      <form onSubmit={handleSaveProfile} className="space-y-6">
        
        {/* 1. Basic Information Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-bold text-[#34483A] pb-2 border-b border-[#E6E0D5] flex items-center gap-2">
            <User className="w-4 h-4 text-[#748A70]" />
            <span>Basic Personal Details</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#34483A] mb-1">
                Full Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34483A] mb-1">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                readOnly
                disabled
                title="Your email address is your login and cannot be changed here"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#EFEAE0] border border-[#E6E0D5] text-xs text-[#777A70] cursor-not-allowed"
              />
              <p className="text-[10px] text-[#777A70] mt-1">Your email is your login, so it cannot be changed here.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#34483A] mb-1">
                Age Range
              </label>
              <select
                value={ageRange}
                onChange={(e) => setAgeRange(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
              >
                {['Under 18', '18-24', '25-34', '35-44', '45-54', '55+'].map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34483A] mb-1">
                Account Role
              </label>
              <input
                type="text"
                disabled
                value={currentUser?.role === 'admin' ? 'Administrator' : 'Standard Member'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-gray-100 border border-gray-200 text-xs text-gray-500 cursor-not-allowed"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#34483A] mb-1">
              Short Bio / Skincare Journey Note (Optional)
            </label>
            <input
              type="text"
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              placeholder="e.g. Repairing my barrier"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>
        </div>

        {/* 2. Skin Classification & Sensitivity Card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-bold text-[#34483A] pb-2 border-b border-[#E6E0D5] flex items-center gap-2">
            <Droplets className="w-4 h-4 text-[#748A70]" />
            <span>Skin Classification &amp; Reactivity</span>
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#34483A] mb-1">
                Self-Reported Skin Type
              </label>
              <select
                value={skinType}
                onChange={(e) => setSkinType(e.target.value as SkinType)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
              >
                <option value="Oily">Oily (Enlarged pores, widespread shine)</option>
                <option value="Dry">Dry (Tight feel, minimal pores, flaky)</option>
                <option value="Combination">Combination (Oily T-zone, normal cheeks)</option>
                <option value="Normal">Normal (Balanced oil and moisture)</option>
                <option value="Sensitive">Sensitive (Easily reactive, stinging)</option>
                <option value="Not sure">Not sure (Rely on visual AI analysis)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#34483A] mb-1">
                Sensitivity Level
              </label>
              <select
                value={sensitivityLevel}
                onChange={(e) => setSensitivityLevel(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
              >
                <option value="Sensitive">Sensitive (Prone to reactions / redness)</option>
                <option value="Not sensitive">Not sensitive (Resilient skin)</option>
                <option value="Unsure">Unsure (Occasional reactivity)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 3. Skin Concerns & Objectives */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-bold text-[#34483A] pb-2 border-b border-[#E6E0D5] flex items-center gap-2">
            <Heart className="w-4 h-4 text-[#748A70]" />
            <span>Visible Concerns &amp; Skincare Goals</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[#34483A] mb-2">
              Primary Skin Concerns (Click to toggle)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableConcerns.map((c) => {
                const isSelected = concerns.includes(c);
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => handleToggleConcern(c)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#34483A] text-white border-[#34483A]'
                        : 'bg-[#F7F4EC]/60 text-[#29372D] border-[#E6E0D5] hover:border-[#A8B99F]'
                    }`}
                  >
                    {isSelected ? `✓ ${c}` : `+ ${c}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-[#34483A] mb-2">
              Primary Skincare Goals (Click to toggle)
            </label>
            <div className="flex flex-wrap gap-2">
              {availableGoals.map((g) => {
                const isSelected = skincareGoals.includes(g);
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => handleToggleGoal(g)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#748A70] text-white border-[#748A70]'
                        : 'bg-[#F7F4EC]/60 text-[#29372D] border-[#E6E0D5] hover:border-[#A8B99F]'
                    }`}
                  >
                    {isSelected ? `✓ ${g}` : `+ ${g}`}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* 4. Routine & Avoidance Preferences */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
          <h3 className="font-serif text-lg font-bold text-[#34483A] pb-2 border-b border-[#E6E0D5] flex items-center gap-2">
            <Layers className="w-4 h-4 text-[#748A70]" />
            <span>Daily Routine &amp; Avoidance Preferences</span>
          </h3>

          <div>
            <label className="block text-xs font-semibold text-[#34483A] mb-2">
              Active Daily Routine Steps
            </label>
            <div className="flex flex-wrap gap-2">
              {availableRoutine.map((r) => {
                const isSelected = routineSteps.includes(r);
                return (
                  <button
                    key={r}
                    type="button"
                    onClick={() => handleToggleRoutine(r)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-[#34483A] text-white border-[#34483A]'
                        : 'bg-[#F7F4EC]/60 text-[#29372D] border-[#E6E0D5] hover:border-[#A8B99F]'
                    }`}
                  >
                    {isSelected ? `✓ ${r}` : `+ ${r}`}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-[#34483A] mb-1.5">
              Flagged Ingredients (Avoid in Cosmetic Checks)
            </label>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {sensitivities.map((s) => (
                <span
                  key={s}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-900 border border-amber-200 text-xs font-medium"
                >
                  <span>{s}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSensitivity(s)}
                    className="hover:text-amber-700 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={newSensitivity}
                onChange={(e) => setNewSensitivity(e.target.value)}
                placeholder="Add ingredient (e.g. Essential Oils, SLS)"
                className="flex-1 px-3.5 py-2 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
              />
              <button
                type="button"
                onClick={handleAddSensitivity}
                className="px-4 py-2 rounded-xl bg-[#748A70] hover:bg-[#34483A] text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Add Avoidance
              </button>
            </div>
          </div>

          <div className="pt-2">
            <label className="block text-xs font-semibold text-[#34483A] mb-2">
              Formula Preferences
            </label>
            <div className="flex flex-wrap gap-2">
              {availablePreferences.map((p) => {
                const isSelected = preferences.includes(p);
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => handleTogglePreference(p)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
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
        </div>

        {/* Save CTA & Logout */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pt-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-xs sm:text-sm font-semibold shadow-md hover:shadow-lg transition-all cursor-pointer disabled:opacity-70"
          >
            <Save className="w-4 h-4 text-[#DCC9AE]" />
            <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-rose-700 hover:bg-rose-50 border border-rose-200 transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </div>

      </form>

      {/* Educational Notice */}
      <DisclaimerNotice compact />

    </div>
  );
};
