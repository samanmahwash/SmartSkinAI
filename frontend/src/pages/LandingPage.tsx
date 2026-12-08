import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  ShieldCheck, 
  Camera, 
  Layers, 
  TrendingUp, 
  FlaskConical, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  ChevronDown, 
  ChevronUp, 
  Play, 
  Leaf, 
  Crosshair, 
  Scan, 
  BookOpen, 
  Clock, 
  Info,
  Check,
  ArrowDown
} from 'lucide-react';
import { Header } from '../components/common/Header';
import { Footer } from '../components/common/Footer';
import { HeroVisual3D } from '../components/landing/HeroVisual3D';
import { FeatureSlider } from '../components/landing/FeatureSlider';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { FacialZone } from '../types';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();

  // Accordion state for FAQ
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Interactive Facial Zone preview in Skin Intelligence section
  const [activeZone, setActiveZone] = useState<FacialZone>('Forehead');

  // Handle protected actions: navigate directly if authenticated, otherwise go to /login in the SAME tab
  const handleProtectedAction = (path: string) => {
    if (isAuthenticated) {
      navigate(path);
    } else {
      navigate('/login', { state: { from: path } });
    }
  };

  const toggleFaq = (index: number) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  const zoneData: Record<FacialZone, { title: string; observation: string; oiliness: string; redness: string; pores: string; tip: string }> = {
    'Forehead': {
      title: 'Forehead & Hairline Zone',
      observation: 'T-zone shine',
      oiliness: 'Elevated',
      redness: 'None',
      pores: 'Visible',
      tip: 'Water-gel, Niacinamide'
    },
    'Nose': {
      title: 'Nose & Nasal Crevices',
      observation: 'Visible pores, mild sebum',
      oiliness: 'Elevated',
      redness: 'Mild',
      pores: 'Prominent',
      tip: 'Gentle BHA'
    },
    'Left Cheek': {
      title: 'Left Malar Cheek Zone',
      observation: 'Balanced, smooth',
      oiliness: 'Moderate',
      redness: 'None',
      pores: 'Refined',
      tip: 'Ceramide NP, squalane'
    },
    'Right Cheek': {
      title: 'Right Malar Cheek Zone',
      observation: 'Faint redness',
      oiliness: 'Moderate',
      redness: 'Noticeable',
      pores: 'Refined',
      tip: 'Centella, Panthenol'
    },
    'Chin': {
      title: 'Chin & Jawline Perimeter',
      observation: 'Balanced, faint mark',
      oiliness: 'Moderate',
      redness: 'Mild',
      pores: 'Visible',
      tip: 'Gentle cleanser, barrier care'
    }
  };

  const steps = [
    {
      num: '01',
      title: 'Facial Image Capture',
      desc: 'Upload or snap a well-lit photo.'
    },
    {
      num: '02',
      title: 'Review Skin Insights',
      desc: 'See insights for 5 face zones.'
    },
    {
      num: '03',
      title: 'Decode Ingredients',
      desc: 'Check ingredients against your profile.'
    },
    {
      num: '04',
      title: 'Compare Over Time',
      desc: 'Compare results over time.'
    }
  ];

  const faqs = [
    {
      q: 'What is SmartSkinAI?',
      a: 'An AI skincare tool to analyze your skin, track changes, and check products.'
    },
    {
      q: 'How does the skin analysis feature work?',
      a: 'It checks shine, texture, and redness across five face zones.'
    },
    {
      q: 'Can SmartSkinAI diagnose a skin disease or condition?',
      a: 'No. It is informational only, not medical advice.'
    },
    {
      q: 'How does the product suitability checker evaluate formulas?',
      a: 'It compares ingredients against your skin profile and flags irritants.'
    },
    {
      q: 'Can I track changes in my skin over time?',
      a: 'Yes. Save analyses and compare them by date.'
    }
  ];

  return (
    <div className="min-h-screen bg-[#F7F4EC] text-[#29372D] flex flex-col relative overflow-x-hidden selection:bg-[#A8B99F]/30 selection:text-[#34483A]">
      <Header />

      {/* Decorative Botanical Leaf Silhouettes (Corner accents) */}
      <div className="absolute top-0 left-0 w-80 h-80 pointer-events-none opacity-40 -z-10 overflow-hidden">
        <svg viewBox="0 0 200 200" className="w-full h-full text-[#A8B99F]">
          <path d="M-20 -20 Q40 80 120 40 Q80 120 -20 160 Z" fill="currentColor" opacity="0.3" filter="blur(20px)" />
        </svg>
      </div>
      <div className="absolute top-96 right-0 w-96 h-96 pointer-events-none opacity-40 -z-10 overflow-hidden">
        <svg viewBox="0 0 200 200" className="w-full h-full text-[#DCC9AE]">
          <path d="M220 220 Q160 120 80 160 Q120 80 220 40 Z" fill="currentColor" opacity="0.4" filter="blur(30px)" />
        </svg>
      </div>

      {/* ======================================================== */}
      {/* SECTION B: HERO — "Your skin, decoded. Your care, reimagined." */}
      {/* ======================================================== */}
      {/* ======================================================== */}
      {/* SECTION B: HERO — "Your skin, decoded. Your care, reimagined." */}
      {/* ======================================================== */}
      <section className="relative pt-6 pb-12 md:pt-10 md:pb-18 overflow-hidden bg-[#F2ECE0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-10 lg:gap-8 xl:gap-12">
            
            {/* Left Column: Editorial Headline & Actions (Strictly isolated, z-20) */}
            <div className="w-full lg:w-[48%] xl:w-[46%] space-y-6 lg:pr-4 z-20 relative shrink-0">
              
              {/* Pill badge matching reference picture */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#E9E2D6] border border-[#DCC9AE] text-xs font-semibold text-[#34483A] shadow-xs">
                <Leaf className="w-3.5 h-3.5 text-[#748A70]" />
                <span className="tracking-wide uppercase text-[11px]">
                  Personal Skin Intelligence • SmartSkinAI
                </span>
              </div>

              {/* Exact Headline matching uploaded image */}
              <h1 className="font-serif text-4xl sm:text-5xl lg:text-[2.85rem] xl:text-[3.65rem] font-bold text-[#34483A] leading-[1.12] tracking-tight">
                Your skin,<br />
                <span className="italic text-[#748A70] font-medium">decoded.</span><br />
                Your care,<br />
                reimagined.
              </h1>

              {/* Supporting Copy */}
              <p className="text-base sm:text-lg text-[#777A70] leading-relaxed max-w-xl font-light">
                Analyze your skin, check ingredients, track progress.
              </p>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
                <button
                  type="button"
                  onClick={() => handleProtectedAction('/skin-analysis')}
                  className="inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-sm font-semibold bg-[#34483A] text-white hover:bg-[#29372D] shadow-md hover:shadow-lg transition-all group cursor-pointer"
                >
                  <span>Explore Your Skin</span>
                  <ArrowRight className="w-4 h-4 text-[#DCC9AE] group-hover:translate-x-1 transition-transform" />
                </button>

                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-sm font-medium text-[#34483A] bg-[#E9E2D6]/80 hover:bg-[#E9E2D6] border border-[#DCC9AE] transition-colors"
                >
                  <Play className="w-3.5 h-3.5 fill-[#34483A] text-[#34483A]" />
                  <span>See how it works</span>
                </a>
              </div>

              {/* Clinical Trust Notice */}
              <div className="pt-2 flex items-center gap-2 text-xs text-[#777A70]">
                <ShieldCheck className="w-4 h-4 text-[#748A70] shrink-0" />
                <span>Evidence-informed guidance</span>
              </div>

            </div>

            {/* Right Column: 3D Facial Orb Installation */}
            <div className="w-full lg:w-[52%] xl:w-[54%] flex items-center justify-center lg:justify-end relative z-10">
              <HeroVisual3D onSelectProtectedAction={handleProtectedAction} />

              {/* Scroll to discover vertical line indicator */}
              <div className="hidden 2xl:flex flex-col items-center gap-2 absolute -right-6 bottom-2 text-[#777A70] select-none z-20">
                <span className="text-[10px] tracking-widest uppercase font-medium rotate-90 origin-right translate-x-3 mb-8 text-[#777A70]">
                  Scroll to discover
                </span>
                <div className="w-px h-10 bg-[#DCC9AE]" />
                <a 
                  href="#feature-strip" 
                  aria-label="Scroll to discover features" 
                  className="w-7 h-7 rounded-full border border-[#DCC9AE] flex items-center justify-center text-[#748A70] hover:bg-[#E9E2D6] hover:border-[#748A70] transition-all hover:scale-110 shadow-xs"
                >
                  <ArrowDown className="w-3.5 h-3.5 animate-bounce" />
                </a>
              </div>

            </div>

          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* ======================================================== */}
      {/* SECTION C: FEATURE STRIP (Exact recreation from image)    */}
      {/* ======================================================== */}
      <section id="feature-strip" className="border-y border-[#DCC9AE] bg-[#EBE4D5]/85 py-7 select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 divide-y md:divide-y-0 md:divide-x divide-[#DCC9AE]">
            
            {/* Feature 1: Understand your skin */}
            <div 
              onClick={() => handleProtectedAction('/skin-analysis')}
              className="flex items-center gap-4 cursor-pointer pt-4 md:pt-0 group hover:opacity-95 transition-opacity"
            >
              <div className="w-12 h-12 rounded-full bg-white border border-[#DCC9AE] flex items-center justify-center text-[#34483A] shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                <Scan className="w-5 h-5 text-[#748A70]" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-[#34483A]">
                  Understand your skin
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed mt-0.5">
                  Detect visible concerns with AI-assisted analysis.
                </p>
              </div>
            </div>

            {/* Feature 2: Decode ingredients */}
            <div 
              onClick={() => handleProtectedAction('/product-checker')}
              className="flex items-center gap-4 cursor-pointer pt-4 md:pt-0 md:pl-8 group hover:opacity-95 transition-opacity"
            >
              <div className="w-12 h-12 rounded-full bg-white border border-[#DCC9AE] flex items-center justify-center text-[#34483A] shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                <Leaf className="w-5 h-5 text-[#748A70]" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-[#34483A]">
                  Decode ingredients
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed mt-0.5">
                  Know what's in your products.
                </p>
              </div>
            </div>

            {/* Feature 3: Track your progress */}
            <div 
              onClick={() => handleProtectedAction('/progress')}
              className="flex items-center gap-4 cursor-pointer pt-4 md:pt-0 md:pl-8 group hover:opacity-95 transition-opacity"
            >
              <div className="w-12 h-12 rounded-full bg-white border border-[#DCC9AE] flex items-center justify-center text-[#34483A] shrink-0 group-hover:scale-105 transition-transform shadow-xs">
                <TrendingUp className="w-5 h-5 text-[#748A70]" />
              </div>
              <div>
                <h3 className="font-serif text-base font-bold text-[#34483A]">
                  Track your progress
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed mt-0.5">
                  Track changes over time.
                </p>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION D: HOW IT WORKS                                   */}
      {/* ======================================================== */}
      <section id="how-it-works" className="py-20 bg-[#F7F4EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
              The Workflow
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#34483A] mt-2 mb-3">
              How SmartSkinAI Works
            </h2>
            <p className="text-sm text-[#777A70] font-light">
              Four simple steps.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step) => (
              <div
                key={step.num}
                className="bg-white rounded-3xl p-7 border border-[#E6E0D5] shadow-xs hover:shadow-md transition-all flex flex-col justify-between group hover:border-[#A8B99F]"
              >
                <div>
                  <span className="font-serif text-4xl font-bold text-[#DCC9AE] group-hover:text-[#748A70] transition-colors block mb-4">
                    {step.num}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-[#34483A] mb-2">
                    {step.title}
                  </h3>
                  <p className="text-xs text-[#777A70] leading-relaxed">
                    {step.desc}
                  </p>
                </div>
                <div className="mt-6 pt-3 border-t border-[#F2EEE5] flex items-center justify-between text-[11px] font-medium text-[#748A70]">
                  <span>Step {step.num} of 04</span>
                  <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              type="button"
              onClick={() => handleProtectedAction('/skin-analysis')}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full text-xs font-bold bg-[#34483A] text-white hover:bg-[#29372D] shadow-sm transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#DCC9AE]" />
              <span>Start Analysis Workflow</span>
            </button>
          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION E: SKIN INTELLIGENCE — Interactive Facial Zones   */}
      {/* ======================================================== */}
      <section id="skin-intelligence" className="py-20 bg-[#F2EEE5] border-t border-[#E6E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
              Facial Zone Segmentation
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#34483A] mt-2 mb-3">
              Interactive Skin Intelligence
            </h2>
            <p className="text-sm text-[#777A70] font-light">
              Select a zone.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#E6E0D5] shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              
              {/* Left Column: Interactive Face Diagram with Interactive Pins & Scanning Laser */}
              <div className="lg:col-span-5 relative flex flex-col items-center">
                <div className="relative w-64 sm:w-72 aspect-4/5 rounded-3xl bg-[#F7F4EC] border border-[#E6E0D5] p-4 flex items-center justify-center shadow-inner overflow-hidden">
                  
                  {/* Real-time Scanning Laser Line Animation */}
                  <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-[#748A70] to-transparent pointer-events-none animate-scan-laser shadow-[0_0_10px_rgba(116,138,112,0.85)] z-10" />

                  {/* Minimalist Facial Vector Contour */}
                  <svg viewBox="0 0 200 240" className="w-full h-full text-[#748A70]/40">
                    {/* Face outline */}
                    <path
                      d="M100 20 C160 20, 185 80, 180 150 C175 195, 140 225, 100 225 C60 225, 25 195, 20 150 C15 80, 40 20, 100 20 Z"
                      fill="none"
                      stroke="#34483A"
                      strokeWidth="2.5"
                    />
                    {/* Brow line */}
                    <path d="M55 75 Q75 68 90 75" stroke="#748A70" strokeWidth="2" fill="none" />
                    <path d="M110 75 Q125 68 145 75" stroke="#748A70" strokeWidth="2" fill="none" />
                    {/* Nose line */}
                    <path d="M100 85 L100 135 L90 142 H110" stroke="#748A70" strokeWidth="2" fill="none" />
                    {/* Lips */}
                    <path d="M80 175 Q100 185 120 175" stroke="#748A70" strokeWidth="2" fill="none" />
                  </svg>

                  {/* Interactive Zone Hotspot Markers with Radar Pings */}
                  {/* Forehead */}
                  <button
                    onClick={() => setActiveZone('Forehead')}
                    className={`absolute top-[22%] left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all shadow-xs z-20 cursor-pointer ${
                      activeZone === 'Forehead'
                        ? 'bg-[#34483A] text-white scale-110 ring-2 ring-[#748A70]'
                        : 'bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#748A70]'
                    }`}
                  >
                    {activeZone === 'Forehead' && (
                      <span className="absolute inset-0 rounded-full bg-[#748A70]/50 animate-radar-ping pointer-events-none" />
                    )}
                    Forehead
                  </button>

                  {/* Nose */}
                  <button
                    onClick={() => setActiveZone('Nose')}
                    className={`absolute top-[48%] left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all shadow-xs z-20 cursor-pointer ${
                      activeZone === 'Nose'
                        ? 'bg-[#34483A] text-white scale-110 ring-2 ring-[#748A70]'
                        : 'bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#748A70]'
                    }`}
                  >
                    {activeZone === 'Nose' && (
                      <span className="absolute inset-0 rounded-full bg-[#748A70]/50 animate-radar-ping pointer-events-none" />
                    )}
                    Nose
                  </button>

                  {/* Left Cheek */}
                  <button
                    onClick={() => setActiveZone('Left Cheek')}
                    className={`absolute top-[52%] left-[10%] px-2 py-1 rounded-full text-[10px] font-bold transition-all shadow-xs z-20 cursor-pointer ${
                      activeZone === 'Left Cheek'
                        ? 'bg-[#34483A] text-white scale-110 ring-2 ring-[#748A70]'
                        : 'bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#748A70]'
                    }`}
                  >
                    {activeZone === 'Left Cheek' && (
                      <span className="absolute inset-0 rounded-full bg-[#748A70]/50 animate-radar-ping pointer-events-none" />
                    )}
                    Left Cheek
                  </button>

                  {/* Right Cheek */}
                  <button
                    onClick={() => setActiveZone('Right Cheek')}
                    className={`absolute top-[52%] right-[10%] px-2 py-1 rounded-full text-[10px] font-bold transition-all shadow-xs z-20 cursor-pointer ${
                      activeZone === 'Right Cheek'
                        ? 'bg-[#34483A] text-white scale-110 ring-2 ring-[#748A70]'
                        : 'bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#748A70]'
                    }`}
                  >
                    {activeZone === 'Right Cheek' && (
                      <span className="absolute inset-0 rounded-full bg-[#748A70]/50 animate-radar-ping pointer-events-none" />
                    )}
                    Right Cheek
                  </button>

                  {/* Chin */}
                  <button
                    onClick={() => setActiveZone('Chin')}
                    className={`absolute bottom-[14%] left-1/2 -translate-x-1/2 px-2.5 py-1 rounded-full text-[10px] font-bold transition-all shadow-xs z-20 cursor-pointer ${
                      activeZone === 'Chin'
                        ? 'bg-[#34483A] text-white scale-110 ring-2 ring-[#748A70]'
                        : 'bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#748A70]'
                    }`}
                  >
                    {activeZone === 'Chin' && (
                      <span className="absolute inset-0 rounded-full bg-[#748A70]/50 animate-radar-ping pointer-events-none" />
                    )}
                    Chin
                  </button>

                </div>

                <div className="mt-3 text-[11px] text-[#777A70] flex items-center gap-1.5 select-none">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#748A70] animate-pulse" />
                  <span>Interactive Biometric Zone Mapping • Select a zone</span>
                </div>
              </div>

              {/* Right Column: Zone Insights Panel with Animated Biometric Meters */}
              <div className="lg:col-span-7 space-y-5">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold text-[#748A70] uppercase tracking-wider">
                      Selected Facial Zone
                    </span>
                    <span className="text-[10px] bg-emerald-100/90 text-emerald-800 px-2 py-0.5 rounded-full font-semibold border border-emerald-200 flex items-center gap-1">
                      <span className="w-1 h-1 rounded-full bg-emerald-600 animate-ping" />
                      AI Confidence: 94.8%
                    </span>
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-[#34483A]">
                    {zoneData[activeZone].title}
                  </h3>
                  <p className="text-xs text-[#777A70] mt-1.5 leading-relaxed">
                    {zoneData[activeZone].observation}
                  </p>
                </div>

                {/* Zone Metrics Grid with Animated Biometric Bars */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="p-3.5 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-center space-y-1.5">
                    <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Surface Oiliness</span>
                    <span className="text-xs font-bold text-[#34483A] block">{zoneData[activeZone].oiliness}</span>
                    <div className="w-full bg-[#E6E0D5] h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#748A70] h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: zoneData[activeZone].oiliness === 'Elevated' ? '85%' : zoneData[activeZone].oiliness === 'Moderate' ? '52%' : '25%' }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-center space-y-1.5">
                    <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Follicular Pores</span>
                    <span className="text-xs font-bold text-[#34483A] block">{zoneData[activeZone].pores}</span>
                    <div className="w-full bg-[#E6E0D5] h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#34483A] h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: zoneData[activeZone].pores === 'Prominent' ? '82%' : zoneData[activeZone].pores === 'Visible' ? '56%' : '20%' }}
                      />
                    </div>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-center space-y-1.5">
                    <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Visible Redness</span>
                    <span className="text-xs font-bold text-[#748A70] block">{zoneData[activeZone].redness}</span>
                    <div className="w-full bg-[#E6E0D5] h-1.5 rounded-full overflow-hidden">
                      <div 
                        className="bg-[#D9777F] h-full rounded-full transition-all duration-500 ease-out"
                        style={{ width: zoneData[activeZone].redness === 'Noticeable' ? '70%' : zoneData[activeZone].redness === 'Mild' ? '42%' : '12%' }}
                      />
                    </div>
                  </div>
                </div>

                {/* Practical Cosmetic Guidance */}
                <div className="p-4 rounded-2xl bg-[#F2EEE5]/60 border border-[#E6E0D5] text-xs space-y-1">
                  <div className="font-bold text-[#34483A] flex items-center gap-1.5 text-xs">
                    <Sparkles className="w-3.5 h-3.5 text-[#748A70]" />
                    <span>Non-Medical Care Strategy:</span>
                  </div>
                  <p className="text-[#777A70] leading-relaxed">
                    {zoneData[activeZone].tip}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => handleProtectedAction('/skin-analysis')}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors cursor-pointer"
                  >
                    <span>Analyze Your Own Facial Zones</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION E2: INTERACTIVE CAPABILITIES CAROUSEL / SLIDER   */}
      {/* ======================================================== */}
      <motion.section 
        initial={{ opacity: 0, y: 24 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: '-50px' }}
        transition={{ duration: 0.55 }}
        id="interactive-showcase" 
        className="py-20 bg-[#F7F4EC] border-t border-[#E6E0D5]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
              Explore Core Capabilities
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#34483A] mt-2 mb-3">
              Interactive System Showcase
            </h2>
            <p className="text-sm text-[#777A70] font-light">
              Our key tools.
            </p>
          </div>

          <FeatureSlider onSelectAction={handleProtectedAction} />

        </div>
      </motion.section>

      {/* ======================================================== */}
      {/* SECTION F: INGREDIENT INTELLIGENCE                       */}
      {/* ======================================================== */}
      <section id="product-match" className="py-20 bg-[#F2EEE5] border-t border-[#E6E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
              Formulation Science
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#34483A] mt-2 mb-3">
              Evidence-Based Ingredient Intelligence
            </h2>
            <p className="text-sm text-[#777A70] font-light">
              Ratings and cautions for each ingredient.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Card 1: Niacinamide */}
            <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs flex flex-col justify-between space-y-4 hover:border-[#A8B99F] transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Comedogenic: 0/5
                  </span>
                  <span className="text-[11px] text-[#777A70]">Vitamin B3</span>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#34483A]">
                  Niacinamide
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed">
                  Barrier support, oil balance, refined pores.
                </p>
              </div>
              <div className="pt-3 border-t border-[#F2EEE5] text-[11px] text-[#748A70] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Well-tolerated by combination &amp; oily skin</span>
              </div>
            </div>

            {/* Card 2: Salicylic Acid (BHA) */}
            <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs flex flex-col justify-between space-y-4 hover:border-[#A8B99F] transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-800 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                    Active Exfoliant (BHA)
                  </span>
                  <span className="text-[11px] text-[#777A70]">Lipid-Soluble</span>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#34483A]">
                  Salicylic Acid
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed">
                  Clears pores. May dry if overused.
                </p>
              </div>
              <div className="pt-3 border-t border-[#F2EEE5] text-[11px] text-amber-800 font-medium flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                <span>Caution for dry or easily sensitized barrier</span>
              </div>
            </div>

            {/* Card 3: Ceramide NP */}
            <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs flex flex-col justify-between space-y-4 hover:border-[#A8B99F] transition-all">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                    Comedogenic: 0/5
                  </span>
                  <span className="text-[11px] text-[#777A70]">Skin-Identical</span>
                </div>
                <h3 className="font-serif text-lg font-bold text-[#34483A]">
                  Ceramide NP
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed">
                  Locks in hydration, supports barrier.
                </p>
              </div>
              <div className="pt-3 border-t border-[#F2EEE5] text-[11px] text-[#748A70] font-medium flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Suitable for all skin types, including sensitive</span>
              </div>
            </div>

          </div>

          {/* Product Suitability Preview Sub-Block */}
          <div className="mt-12 bg-white rounded-3xl p-8 border border-[#E6E0D5] shadow-xs">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
              <div className="lg:col-span-7 space-y-3">
                <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
                  Live Product Suitability Preview
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#34483A]">
                  Know Before You Apply
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed">
                  Paste or upload an ingredient list.
                </p>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => handleProtectedAction('/product-checker')}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-full text-xs font-bold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors"
                  >
                    <FlaskConical className="w-3.5 h-3.5 text-[#DCC9AE]" />
                    <span>Check Product Suitability</span>
                  </button>
                </div>
              </div>

              {/* Sample Result Preview Box */}
              <div className="lg:col-span-5 p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#34483A]">Barrier Defense Cream</span>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    Recommended
                  </span>
                </div>
                <p className="text-[11px] text-[#777A70] font-mono leading-relaxed bg-white p-2.5 rounded-xl border border-[#E6E0D5]">
                  Aqua, Glycerin, Ceramide NP, Sodium Hyaluronate, Centella Asiatica, Panthenol...
                </p>
                <div className="text-[11px] text-[#748A70] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span>0 high-risk comedogenic or irritancy flags triggered</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION H & I: PROGRESS & VIRTUAL SHELF PREVIEWS         */}
      {/* ======================================================== */}
      <section className="py-20 bg-[#F2EEE5] border-t border-[#E6E0D5]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            
            {/* Left: Progress Story */}
            <div className="bg-white rounded-3xl p-8 border border-[#E6E0D5] shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
                  Longitudinal Tracking
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#34483A]">
                  Track Progress Over Time
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed">
                  Save and compare analyses.
                </p>

                {/* Sample Mini Comparison Cards */}
                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-center">
                    <span className="text-[10px] text-[#777A70] block font-medium">Session 1 (Sep 18)</span>
                    <span className="text-xs font-bold text-[#34483A]">3 Concerns Logged</span>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-center">
                    <span className="text-[10px] text-[#777A70] block font-medium">Session 2 (Oct 12)</span>
                    <span className="text-xs font-bold text-emerald-800">1 Concern (Calmer)</span>
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => handleProtectedAction('/progress')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors"
                >
                  <TrendingUp className="w-3.5 h-3.5 text-[#DCC9AE]" />
                  <span>Compare Skin Progress</span>
                </button>
              </div>
            </div>

            {/* Right: Virtual Skincare Shelf Preview */}
            <div className="bg-white rounded-3xl p-8 border border-[#E6E0D5] shadow-xs flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
                  Routine Organization
                </span>
                <h3 className="font-serif text-2xl font-bold text-[#34483A]">
                  Your Virtual Skincare Shelf
                </h3>
                <p className="text-xs text-[#777A70] leading-relaxed">
                  Keep all your products in one place.
                </p>

                {/* Sample Shelf Chips */}
                <div className="space-y-2 pt-2">
                  <div className="p-2.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#34483A]">Hydrating Cleanser</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800">
                      Using
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#34483A]">Clarifying BHA Liquid</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800">
                      Considering
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => handleProtectedAction('/my-products')}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors"
                >
                  <Layers className="w-3.5 h-3.5 text-[#DCC9AE]" />
                  <span>Open Skincare Shelf</span>
                </button>
              </div>
            </div>

          </div>

        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION J: ABOUT & RESPONSIBLE USE DISCLAIMER            */}
      {/* ======================================================== */}
      <section id="about" className="py-20 bg-[#F7F4EC]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
              Scientific Standards
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#34483A]">
              About SmartSkinAI Platform
            </h2>
          </div>

          <p className="text-xs sm:text-sm text-[#777A70] leading-relaxed text-center font-light">
            Skin analysis and ingredient checks in one app.
          </p>

          {/* Official Required Disclaimer Notice */}
          <div className="p-6 rounded-3xl bg-white border border-[#E6E0D5] text-xs text-[#777A70] space-y-2 shadow-xs">
            <h4 className="font-bold text-sm text-[#34483A] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#748A70]" />
              <span>Informational &amp; Responsible Use Disclaimer</span>
            </h4>
            <p className="leading-relaxed">
              Informational only. Not a medical tool.
            </p>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION K: FAQ ACCORDION                                 */}
      {/* ======================================================== */}
      <section className="py-20 bg-[#F2EEE5] border-t border-[#E6E0D5]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <span className="text-xs font-semibold text-[#748A70] tracking-widest uppercase">
              Got Questions?
            </span>
            <h2 className="font-serif text-3xl font-bold text-[#34483A] mt-2">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-3.5">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div
                  key={index}
                  className="bg-white rounded-2xl border border-[#E6E0D5] overflow-hidden transition-all shadow-xs"
                >
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-semibold text-sm text-[#34483A] hover:bg-[#F7F4EC]/50"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? (
                      <ChevronUp className="w-4 h-4 text-[#748A70] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#777A70] shrink-0" />
                    )}
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 pt-1 text-xs text-[#777A70] leading-relaxed border-t border-[#F2EEE5]">
                      {faq.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* SECTION L: CLOSING CTA & FOOTER                          */}
      {/* ======================================================== */}
      <section className="py-20 bg-[#34483A] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <span className="text-xs font-semibold text-[#A8B99F] tracking-widest uppercase">
            Start Your Journey
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold">
            A more informed skincare routine starts here.
          </h2>
          <p className="text-sm text-[#E9E2D6] max-w-xl mx-auto font-light leading-relaxed">
            Understand your skin. Check your products.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-4">
            <button
              type="button"
              onClick={() => handleProtectedAction('/skin-analysis')}
              className="px-8 py-3.5 rounded-full text-sm font-semibold bg-[#F7F4EC] text-[#34483A] hover:bg-white shadow-md transition-all flex items-center gap-2"
            >
              <span>Explore Your Skin</span>
              <ArrowRight className="w-4 h-4 text-[#748A70]" />
            </button>
            <Link
              to="/login"
              className="px-6 py-3.5 rounded-full text-sm font-medium text-white border border-[#A8B99F]/40 hover:bg-white/10 transition-colors"
            >
              Sign In to Account
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};
