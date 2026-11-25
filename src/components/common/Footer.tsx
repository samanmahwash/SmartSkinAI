import React from 'react';
import { Link } from 'react-router-dom';
import { Logo } from './Logo';
import { ShieldCheck, Sparkles, BookOpen } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#F2EEE5] border-t border-[#E6E0D5] pt-14 pb-10 text-[#29372D]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">
          {/* Col 1: Branding & Project Identity */}
          <div className="md:col-span-1 space-y-4">
            <Logo size="md" showSubtitle />
            <p className="text-xs text-[#777A70] leading-relaxed">
              <strong>SmartSkin: AI Cosmetic &amp; Skincare Analyzer</strong> helps you analyze your skin and check products.
            </p>
            <div className="pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-medium bg-[#A8B99F]/20 text-[#34483A] border border-[#A8B99F]/40">
                <Sparkles className="w-3 h-3 text-[#748A70]" />
                Intelligent Skincare System
              </span>
            </div>
          </div>

          {/* Col 2: Core Capabilities */}
          <div>
            <h4 className="font-serif text-sm font-bold text-[#34483A] tracking-wider uppercase mb-4">
              Core Capabilities
            </h4>
            <ul className="space-y-2.5 text-xs text-[#777A70]">
              <li>
                <Link to="/analysis" className="hover:text-[#34483A] transition-colors">
                  Facial Zone Skin Analysis
                </Link>
              </li>
              <li>
                <Link to="/checker" className="hover:text-[#34483A] transition-colors">
                  Product Suitability Checker
                </Link>
              </li>
              <li>
                <Link to="/progress" className="hover:text-[#34483A] transition-colors">
                  Longitudinal Skin Progress
                </Link>
              </li>
              <li>
                <Link to="/products" className="hover:text-[#34483A] transition-colors">
                  Virtual Skincare Shelf
                </Link>
              </li>
              <li>
                <Link to="/tips" className="hover:text-[#34483A] transition-colors">
                  Daily Responsible Skin Tips
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Navigation & Admin */}
          <div>
            <h4 className="font-serif text-sm font-bold text-[#34483A] tracking-wider uppercase mb-4">
              Navigation
            </h4>
            <ul className="space-y-2.5 text-xs text-[#777A70]">
              <li>
                <Link to="/" className="hover:text-[#34483A] transition-colors">
                  Home Landing Page
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-[#34483A] transition-colors">
                  User &amp; Admin Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-[#34483A] transition-colors">
                  Create Account
                </Link>
              </li>
              <li>
                <Link to="/onboarding" className="hover:text-[#34483A] transition-colors">
                  First-Time Onboarding
                </Link>
              </li>
              <li>
                <Link to="/admin" className="hover:text-[#34483A] transition-colors">
                  Admin Management Portal
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 4: Responsible AI & Disclaimer */}
          <div className="space-y-3">
            <h4 className="font-serif text-sm font-bold text-[#34483A] tracking-wider uppercase mb-4 flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#748A70]" />
              Responsible Use
            </h4>
            <p className="text-xs text-[#777A70] leading-relaxed">
              Informational guidance only.
            </p>
            <div className="p-3 rounded-xl bg-white/70 border border-[#E6E0D5] text-[11px] text-[#777A70] leading-normal">
              <strong>Disclaimer:</strong> Educational use only. Not a medical device.
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-[#E6E0D5] flex flex-col sm:flex-row items-center justify-between text-xs text-[#777A70] gap-4">
          <p>© {new Date().getFullYear()} SmartSkinAI. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Evidence-Based Skin Intelligence</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
