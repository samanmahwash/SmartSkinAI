import React, { useState, useRef } from 'react';
import { Sparkles, Leaf, ArrowRight, Crosshair, Scan } from 'lucide-react';

interface HeroVisual3DProps {
  onSelectProtectedAction?: (target: string) => void;
}

export const HeroVisual3D: React.FC<HeroVisual3DProps> = ({ onSelectProtectedAction }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [rotate, setRotate] = useState({ x: 0, y: 0 });
  const [glare, setGlare] = useState({ x: 50, y: 50, opacity: 0 });
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  // Mouse move handler for interactive 3D perspective tilt & specular sheen
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;

    // Smooth tilt: up to ±7.5 degrees
    const rotateY = ((x - centerX) / centerX) * 7.5;
    const rotateX = -((y - centerY) / centerY) * 6.5;

    const glareX = (x / rect.width) * 100;
    const glareY = (y / rect.height) * 100;

    setRotate({ x: rotateX, y: rotateY });
    setGlare({ x: glareX, y: glareY, opacity: 0.55 });
  };

  const handleMouseLeave = () => {
    setRotate({ x: 0, y: 0 });
    setGlare(prev => ({ ...prev, opacity: 0 }));
    setActiveTooltip(null);
  };

  const toggleScan = () => {
    setIsScanning(!isScanning);
  };

  return (
    <div 
      className="relative w-full max-w-[540px] lg:max-w-[570px] mx-auto select-none py-2"
      style={{ perspective: '1200px' }}
    >
      {/* Interactive 3D Card with Dynamic Tilt */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        className="relative w-full aspect-[570/485] rounded-3xl transition-transform duration-300 ease-out will-change-transform group cursor-default"
        style={{
          transform: `rotateX(${rotate.x}deg) rotateY(${rotate.y}deg)`,
          transformStyle: 'preserve-3d',
        }}
      >
        {/* Soft Ambient Golden & Sage Halo Behind Artwork */}
        <div 
          className="absolute inset-4 rounded-full bg-gradient-to-tr from-[#A8B99F]/30 via-[#DCC9AE]/35 to-amber-100/40 blur-3xl pointer-events-none -z-10 animate-pulse-glow" 
          aria-hidden="true"
        />

        {/* Floating Masterpiece Artwork Container */}
        <div className="relative w-full h-full rounded-3xl overflow-visible animate-float-slow">
          
          {/* The Exact Reference Artwork Image */}
          <img
            src="/images/hero-art-seamless.png"
            alt="SmartSkinAI - Skin Intelligence Orb with Facial Zones and Ingredient Analysis"
            className="w-full h-full object-contain pointer-events-none drop-shadow-[0_20px_35px_rgba(41,55,45,0.12)]"
            loading="eager"
          />

          {/* Interactive Specular Sheen (Moves with cursor across spherical glass) */}
          <div 
            className="absolute inset-0 rounded-3xl pointer-events-none transition-opacity duration-500 ease-out mix-blend-overlay"
            style={{
              opacity: glare.opacity,
              background: `radial-gradient(circle 240px at ${glare.x}% ${glare.y}%, rgba(255,255,255,0.7) 0%, rgba(255,255,255,0.15) 40%, transparent 80%)`,
            }}
            aria-hidden="true"
          />

          {/* ======================================================== */}
          {/* Biometric Laser Scanning Beam Effect                     */}
          {/* ======================================================== */}
          <div className="absolute inset-x-8 h-1 bg-gradient-to-r from-transparent via-[#748A70] to-transparent pointer-events-none animate-scan-laser shadow-[0_0_14px_rgba(116,138,112,0.9)] z-15" />

          {/* Biometric Zone Target Landmarking Pins (Visible during active scan) */}
          {isScanning && (
            <div className="absolute inset-0 pointer-events-none z-20">
              {/* Forehead landmark */}
              <div className="absolute top-[28%] left-[48%] -translate-x-1/2 flex items-center gap-1.5 animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-[#748A70] ring-4 ring-white/60 shadow-xs" />
                <span className="text-[9px] font-mono bg-[#34483A]/90 text-white px-1.5 py-0.5 rounded shadow">
                  T-Zone: 78% Sebum
                </span>
              </div>

              {/* Nose landmark */}
              <div className="absolute top-[48%] left-[48%] -translate-x-1/2 flex items-center gap-1.5 animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-[#DCC9AE] ring-4 ring-white/60 shadow-xs" />
                <span className="text-[9px] font-mono bg-[#34483A]/90 text-white px-1.5 py-0.5 rounded shadow">
                  Nasal: Refined
                </span>
              </div>

              {/* Cheeks landmark */}
              <div className="absolute top-[52%] left-[34%] flex items-center gap-1.5 animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-4 ring-white/60 shadow-xs" />
                <span className="text-[9px] font-mono bg-[#34483A]/90 text-white px-1.5 py-0.5 rounded shadow">
                  Cheek: Balanced
                </span>
              </div>

              {/* Chin landmark */}
              <div className="absolute top-[72%] left-[47%] -translate-x-1/2 flex items-center gap-1.5 animate-pulse">
                <div className="w-2.5 h-2.5 rounded-full bg-[#748A70] ring-4 ring-white/60 shadow-xs" />
                <span className="text-[9px] font-mono bg-[#34483A]/90 text-white px-1.5 py-0.5 rounded shadow">
                  Chin: Normal
                </span>
              </div>
            </div>
          )}

          {/* ======================================================== */}
          {/* Animated Starlight Glints on the Glass Orbital Rings     */}
          {/* ======================================================== */}
          {/* Sparkle 1: Top Apex Ring */}
          <div 
            className="absolute top-[3%] left-[45%] pointer-events-none flex items-center justify-center animate-sparkle-twinkle"
            style={{ animationDuration: '2.4s' }}
          >
            <span className="text-white text-xs drop-shadow-[0_0_8px_rgba(255,255,255,0.9)] select-none">✦</span>
          </div>

          {/* Sparkle 2: Right Orbit Junction */}
          <div 
            className="absolute top-[35%] right-[19%] pointer-events-none flex items-center justify-center animate-sparkle-twinkle"
            style={{ animationDuration: '3.1s', animationDelay: '0.8s' }}
          >
            <span className="text-amber-100 text-sm drop-shadow-[0_0_10px_rgba(255,255,255,0.95)] select-none">✦</span>
          </div>

          {/* Sparkle 3: Left Arc Gleam */}
          <div 
            className="absolute top-[42%] left-[23%] pointer-events-none flex items-center justify-center animate-sparkle-twinkle"
            style={{ animationDuration: '2.8s', animationDelay: '1.4s' }}
          >
            <span className="text-emerald-100 text-xs drop-shadow-[0_0_8px_rgba(255,255,255,0.85)] select-none">✦</span>
          </div>

          {/* Sparkle 4: Bottom Glass Droplet */}
          <div 
            className="absolute bottom-[4%] left-[40%] pointer-events-none flex items-center justify-center animate-sparkle-twinkle"
            style={{ animationDuration: '3.5s', animationDelay: '1.9s' }}
          >
            <span className="text-white text-xs drop-shadow-[0_0_6px_rgba(255,255,255,0.9)] select-none">✦</span>
          </div>

          {/* ======================================================== */}
          {/* Interactive Clickable Hotspots for the 3 Reference Cards */}
          {/* ======================================================== */}
          
          {/* Hotspot 1: Skin Insights Card (Top Left) */}
          <button
            type="button"
            onClick={() => onSelectProtectedAction && onSelectProtectedAction('/skin-analysis')}
            onMouseEnter={() => setActiveTooltip('insights')}
            onMouseLeave={() => setActiveTooltip(null)}
            className="absolute top-[10%] left-[2%] w-[33%] h-[28%] rounded-2xl cursor-pointer focus:outline-none group/card z-20 transition-all hover:ring-2 hover:ring-[#748A70]/60 hover:bg-white/10"
            aria-label="View AI Skin Insights analysis"
          >
            {/* Live Interactive Hover Glow Pill */}
            <div className={`absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-[#34483A] text-white text-[10px] font-semibold tracking-wide shadow-lg transition-all duration-200 pointer-events-none flex items-center gap-1 ${activeTooltip === 'insights' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
              <Sparkles className="w-3 h-3 text-[#A8B99F]" />
              <span>Explore AI Analysis</span>
              <ArrowRight className="w-2.5 h-2.5 text-[#DCC9AE]" />
            </div>
          </button>

          {/* Hotspot 2: Facial Zones Card (Bottom Left) */}
          <button
            type="button"
            onClick={() => onSelectProtectedAction && onSelectProtectedAction('/skin-analysis')}
            onMouseEnter={() => setActiveTooltip('zones')}
            onMouseLeave={() => setActiveTooltip(null)}
            className="absolute top-[61%] left-[8%] w-[35%] h-[28%] rounded-2xl cursor-pointer focus:outline-none group/card z-20 transition-all hover:ring-2 hover:ring-[#748A70]/60 hover:bg-white/10"
            aria-label="Explore 5 Facial Zones mapping"
          >
            {/* Live Interactive Hover Glow Pill */}
            <div className={`absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-[#34483A] text-white text-[10px] font-semibold tracking-wide shadow-lg transition-all duration-200 pointer-events-none flex items-center gap-1 ${activeTooltip === 'zones' ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-1'}`}>
              <Crosshair className="w-3 h-3 text-[#A8B99F]" />
              <span>5-Zone Mapping</span>
              <ArrowRight className="w-2.5 h-2.5 text-[#DCC9AE]" />
            </div>
          </button>

          {/* Hotspot 3: Ingredient Match Card (Right) */}
          <button
            type="button"
            onClick={() => onSelectProtectedAction && onSelectProtectedAction('/product-checker')}
            onMouseEnter={() => setActiveTooltip('ingredients')}
            onMouseLeave={() => setActiveTooltip(null)}
            className="absolute top-[34%] left-[65%] w-[33%] h-[26%] rounded-2xl cursor-pointer focus:outline-none group/card z-20 transition-all hover:ring-2 hover:ring-[#748A70]/60 hover:bg-white/10"
            aria-label="Check Product Ingredients suitability"
          >
            {/* Live Interactive Hover Glow Pill */}
            <div className={`absolute -bottom-7 left-1/2 -translate-x-1/2 whitespace-nowrap px-2.5 py-1 rounded-full bg-[#34483A] text-white text-[10px] font-semibold tracking-wide shadow-lg transition-all duration-200 pointer-events-none flex items-center gap-1 ${activeTooltip === 'ingredients' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-1'}`}>
              <Leaf className="w-3 h-3 text-[#A8B99F]" />
              <span>Decode Formula</span>
              <ArrowRight className="w-2.5 h-2.5 text-[#DCC9AE]" />
            </div>
          </button>

        </div>
      </div>

      {/* Interactive Controls & Live Scan Toggle */}
      <div className="mt-4 flex flex-col sm:flex-row items-center justify-between gap-2.5 text-[11px] text-[#777A70] select-none px-2">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[#748A70] animate-ping" />
          <span className="font-medium text-[#34483A]">3D Orbital Experience:</span>
          <span className="hidden sm:inline">Move cursor for depth tilt</span>
        </div>

        <button
          type="button"
          onClick={toggleScan}
          className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
            isScanning
              ? 'bg-[#34483A] text-white ring-1 ring-[#748A70]'
              : 'bg-white text-[#34483A] border border-[#DCC9AE] hover:bg-[#F2EEE5]'
          }`}
        >
          <Scan className="w-3.5 h-3.5 text-[#748A70]" />
          <span>{isScanning ? 'Biometric Scan Active' : 'Toggle Landmark Scan'}</span>
        </button>
      </div>
    </div>
  );
};
