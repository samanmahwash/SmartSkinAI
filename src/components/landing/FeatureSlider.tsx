import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Scan, 
  FlaskConical, 
  TrendingUp, 
  Layers, 
  ArrowRight, 
  ChevronLeft, 
  ChevronRight, 
  CheckCircle2, 
  AlertCircle, 
  ShieldCheck, 
  Sparkles,
  Camera
} from 'lucide-react';

interface FeatureSliderProps {
  onSelectAction: (path: string) => void;
}

export const FeatureSlider: React.FC<FeatureSliderProps> = ({ onSelectAction }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const slides = [
    {
      id: 'zones',
      tag: 'Computer Vision Analysis',
      title: '5-Zone Biometric Facial Mapping',
      subtitle: 'Surface Shine, Pore Visibility & Vascular Warmth',
      description: 'Upload a photo and get insights for 5 face zones.',
      icon: Scan,
      actionText: 'Explore Facial Zone Analysis',
      actionPath: '/skin-analysis',
      accentColor: '#748A70',
      badge: 'Active Vision Pipeline',
      visualContent: (
        <div className="bg-[#F7F4EC] rounded-2xl p-5 border border-[#E6E0D5] space-y-3.5 shadow-inner">
          <div className="flex items-center justify-between pb-2 border-b border-[#E6E0D5]">
            <span className="text-xs font-bold text-[#34483A]">Facial Zone Diagnostic Log</span>
            <span className="text-[10px] font-mono text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
              Confidence: 96.4%
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5]">
              <span className="text-[10px] text-[#777A70] block">Forehead Zone</span>
              <span className="font-bold text-[#34483A]">Sebum Sheen</span>
              <span className="text-[10px] text-amber-700 block font-mono">Elevated</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5]">
              <span className="text-[10px] text-[#777A70] block">Nasal Bridge</span>
              <span className="font-bold text-[#34483A]">Follicular Openings</span>
              <span className="text-[10px] text-[#748A70] block font-mono">Visible</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5]">
              <span className="text-[10px] text-[#777A70] block">Left Cheek</span>
              <span className="font-bold text-[#34483A]">Moisture Level</span>
              <span className="text-[10px] text-emerald-700 block font-mono">Balanced</span>
            </div>
            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5]">
              <span className="text-[10px] text-[#777A70] block">Right Cheek</span>
              <span className="font-bold text-[#34483A]">Surface Erythema</span>
              <span className="text-[10px] text-rose-700 block font-mono">Mild Flush</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white/80 border border-[#E6E0D5] flex items-center gap-2 text-[11px] text-[#777A70]">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#748A70] shrink-0" />
            <span>Maps 68 facial landmark coordinates under standard lighting</span>
          </div>
        </div>
      )
    },
    {
      id: 'checker',
      tag: 'Formulation Science',
      title: 'Cosmetic Formula Suitability Checker',
      subtitle: 'Comedogenic Indices & Personal Avoidance Cross-Reference',
      description: 'Paste an ingredient list to flag irritants and pore-cloggers.',
      icon: FlaskConical,
      actionText: 'Check Product Ingredients',
      actionPath: '/product-checker',
      accentColor: '#34483A',
      badge: 'INCI Database Engine',
      visualContent: (
        <div className="bg-[#F7F4EC] rounded-2xl p-5 border border-[#E6E0D5] space-y-3 shadow-inner">
          <div className="flex items-center justify-between pb-2 border-b border-[#E6E0D5]">
            <div className="text-xs font-bold text-[#34483A]">Barrier Repair Calming Serum</div>
            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-300">
              Recommended (94/100)
            </span>
          </div>

          <div className="space-y-2">
            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#34483A]">Ceramide NP</span>
                <span className="text-[10px] text-[#777A70] block">Barrier lipid replenishment</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Comedogenic: 0/5
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#34483A]">Niacinamide (Vitamin B3)</span>
                <span className="text-[10px] text-[#777A70] block">Sebum &amp; pore regulation</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Comedogenic: 0/5
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#34483A]">Centella Asiatica (Cica)</span>
                <span className="text-[10px] text-[#777A70] block">Soothes localized redness</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                Irritancy: 0/5
              </span>
            </div>
          </div>

          <div className="text-[11px] text-[#748A70] flex items-center gap-1.5 pt-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Zero flagged irritants detected for Sensitive profiles</span>
          </div>
        </div>
      )
    },
    {
      id: 'progress',
      tag: 'Longitudinal Visual Journal',
      title: 'Side-by-Side Skin Progress Tracking',
      subtitle: 'Compare Historical Sessions with Neutral Observations',
      description: 'Save analyses and compare changes over time.',
      icon: TrendingUp,
      actionText: 'Compare Skin Progress',
      actionPath: '/progress',
      accentColor: '#748A70',
      badge: 'Visual Timeline',
      visualContent: (
        <div className="bg-[#F7F4EC] rounded-2xl p-5 border border-[#E6E0D5] space-y-3.5 shadow-inner">
          <div className="flex items-center justify-between pb-2 border-b border-[#E6E0D5]">
            <span className="text-xs font-bold text-[#34483A]">Comparative Timeline Snapshot</span>
            <span className="text-[10px] text-[#777A70] font-mono">Interval: 24 Days</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="p-3 rounded-xl bg-white border border-[#E6E0D5] space-y-1.5 text-center">
              <span className="text-[10px] font-bold text-[#777A70] block uppercase tracking-wider">
                Session 1 • Sep 18
              </span>
              <div className="w-10 h-10 rounded-full bg-[#E9E2D6] mx-auto flex items-center justify-center text-xs font-bold text-[#34483A]">
                3
              </div>
              <span className="text-[11px] text-[#777A70] block">Elevated T-Zone Shine &amp; Cheek Redness</span>
            </div>

            <div className="p-3 rounded-xl bg-white border border-[#A8B99F] space-y-1.5 text-center shadow-xs">
              <span className="text-[10px] font-bold text-[#748A70] block uppercase tracking-wider">
                Session 2 • Oct 12
              </span>
              <div className="w-10 h-10 rounded-full bg-[#A8B99F]/20 text-[#34483A] mx-auto flex items-center justify-center text-xs font-bold">
                1
              </div>
              <span className="text-[11px] text-emerald-800 font-medium block">Calmed Malar Flush &amp; Balanced Sebum</span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
            <span className="text-[#777A70]">Barrier Health Score:</span>
            <span className="font-bold text-[#34483A]">+32% Improvement</span>
          </div>
        </div>
      )
    },
    {
      id: 'shelf',
      tag: 'Routine Management',
      title: 'Your Virtual Skincare Shelf',
      subtitle: 'Your products in one place',
      description: 'Organize your products and check new ones.',
      icon: Layers,
      actionText: 'Manage Skincare Shelf',
      actionPath: '/my-products',
      accentColor: '#34483A',
      badge: 'Product Organizer',
      visualContent: (
        <div className="bg-[#F7F4EC] rounded-2xl p-5 border border-[#E6E0D5] space-y-3 shadow-inner">
          <div className="flex items-center justify-between pb-2 border-b border-[#E6E0D5]">
            <span className="text-xs font-bold text-[#34483A]">Active Skincare Rotation</span>
            <span className="text-[10px] font-semibold text-[#748A70] bg-white px-2 py-0.5 rounded-full border border-[#DCC9AE]">
              5 Formulations
            </span>
          </div>

          <div className="space-y-2">
            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#34483A]">Gentle Hydrating Cleanser</span>
                <span className="text-[10px] text-[#777A70] block">Step 1 • Morning &amp; Evening</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                Active
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#34483A]">Ceramide Moisturizing Cream</span>
                <span className="text-[10px] text-[#777A70] block">Step 2 • Barrier Support</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                Active
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs">
              <div>
                <span className="font-semibold text-[#34483A]">Broad-Spectrum Fluid SPF 50+</span>
                <span className="text-[10px] text-[#777A70] block">Step 3 • UV Shield</span>
              </div>
              <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded">
                Daily AM
              </span>
            </div>
          </div>

          <div className="p-2.5 rounded-xl bg-white border border-[#E6E0D5] flex items-center justify-between text-xs text-[#777A70]">
            <span>Fragrance-Free Formulation Rate:</span>
            <span className="font-bold text-[#34483A]">100% Compliant</span>
          </div>
        </div>
      )
    }
  ];

  // Auto-advance slider every 6.5 seconds when not hovered
  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  const active = slides[currentSlide];

  return (
    <div 
      className="w-full bg-white rounded-[2.5rem] p-6 sm:p-10 lg:p-12 border border-[#E6E0D5] shadow-sm select-none"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      {/* Slider Header Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-[#E6E0D5]">
        <div className="flex flex-wrap items-center gap-2">
          {slides.map((s, idx) => {
            const Icon = s.icon;
            const isCurrent = currentSlide === idx;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => setCurrentSlide(idx)}
                className={`py-2 px-3.5 rounded-full text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer ${
                  isCurrent
                    ? 'bg-[#34483A] text-white shadow-xs'
                    : 'bg-[#F7F4EC] text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5]'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isCurrent ? 'text-[#DCC9AE]' : 'text-[#748A70]'}`} />
                <span>{s.title.split(' ')[0]} {s.title.split(' ')[1] || ''}</span>
              </button>
            );
          })}
        </div>

        {/* Prev / Next controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length)}
            className="w-8 h-8 rounded-full border border-[#DCC9AE] flex items-center justify-center text-[#748A70] hover:bg-[#F2EEE5] transition-colors cursor-pointer"
            aria-label="Previous capability"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setCurrentSlide((prev) => (prev + 1) % slides.length)}
            className="w-8 h-8 rounded-full border border-[#DCC9AE] flex items-center justify-center text-[#748A70] hover:bg-[#F2EEE5] transition-colors cursor-pointer"
            aria-label="Next capability"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Slide Presentation */}
      <div className="pt-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={active.id}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
          >
            {/* Left Content Column */}
            <div className="lg:col-span-7 space-y-4">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                  {active.tag}
                </span>
                <span className="text-[10px] font-semibold bg-[#F7F4EC] text-[#34483A] px-2.5 py-0.5 rounded-full border border-[#E6E0D5]">
                  {active.badge}
                </span>
              </div>

              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A] leading-snug">
                {active.title}
              </h3>

              <div className="text-xs sm:text-sm font-semibold text-[#748A70]">
                {active.subtitle}
              </div>

              <p className="text-xs sm:text-sm text-[#777A70] leading-relaxed font-light">
                {active.description}
              </p>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onSelectAction(active.actionPath)}
                  className="inline-flex items-center gap-2.5 px-6 py-3 rounded-full text-xs font-bold bg-[#34483A] hover:bg-[#29372D] text-white transition-all shadow-xs group cursor-pointer"
                >
                  <span>{active.actionText}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#DCC9AE] group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>

            {/* Right Visual Simulation Column */}
            <div className="lg:col-span-5">
              {active.visualContent}
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Progress Dots & Timeline Indicator */}
      <div className="mt-8 pt-6 border-t border-[#E6E0D5] flex items-center justify-between text-xs text-[#777A70]">
        <div className="flex items-center gap-2">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentSlide(idx)}
              className={`h-2 rounded-full transition-all cursor-pointer ${
                currentSlide === idx ? 'w-8 bg-[#34483A]' : 'w-2 bg-[#DCC9AE]'
              }`}
              aria-label={`Jump to slide ${idx + 1}`}
            />
          ))}
        </div>

        <span className="text-[11px] text-[#777A70]">
          {currentSlide + 1} / {slides.length}
        </span>
      </div>
    </div>
  );
};
