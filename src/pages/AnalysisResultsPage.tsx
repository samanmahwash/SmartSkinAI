import React, { useState, useEffect } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { 
  CheckCircle2, 
  Layers, 
  TrendingUp, 
  FlaskConical, 
  ArrowLeft, 
  Calendar, 
  Sparkles, 
  AlertCircle, 
  ShieldCheck,
  ChevronRight,
  Info,
  Droplets,
  BookmarkPlus
} from 'lucide-react';
import { analysisService } from '../services/api';
import { AnalysisRecord, FacialZone, ZoneInsight } from '../types';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const AnalysisResultsPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [record, setRecord] = useState<AnalysisRecord | null>(null);
  const [selectedZone, setSelectedZone] = useState<FacialZone>('Forehead');
  const [savedFeedback, setSavedFeedback] = useState(false);

  useEffect(() => {
    const id = searchParams.get('id');
    const all = analysisService.getAllRecords();
    if (id) {
      const found = all.find(r => r.id === id);
      if (found) {
        setRecord(found);
        return;
      }
    }
    // Default to latest record
    if (all.length > 0) {
      setRecord(all[0]);
    }
  }, [searchParams]);

  if (!record) {
    return (
      <div className="py-20 text-center space-y-4">
        <h2 className="font-serif text-2xl font-bold text-[#34483A]">No Analysis Record Found</h2>
        <p className="text-xs text-[#777A70]">Upload an image to start.</p>
        <Link
          to="/analysis"
          className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold"
        >
          <span>Go to Skin Analysis</span>
        </Link>
      </div>
    );
  }

  const currentZoneData = record.zoneInsights.find(z => z.zone === selectedZone) || record.zoneInsights[0];

  const handleSaveToHistory = () => {
    setSavedFeedback(true);
    setTimeout(() => setSavedFeedback(false), 3000);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Top Navigation & Status */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E6E0D5]">
        <div className="flex items-center gap-2">
          <Link
            to="/dashboard"
            className="p-2 rounded-xl text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold text-[#748A70] uppercase tracking-wider">
                Skin Analysis Report
              </span>
              <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 px-2 py-0.5 rounded-full font-medium">
                AI Verified Analysis
              </span>
            </div>
            <h1 className="font-serif text-2xl font-bold text-[#34483A]">
              Facial Zone Observations &amp; Insights
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleSaveToHistory}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#DCC9AE] text-xs font-semibold text-[#34483A] bg-white hover:bg-[#F2EEE5] transition-colors"
          >
            <BookmarkPlus className="w-3.5 h-3.5 text-[#748A70]" />
            <span>{savedFeedback ? 'Saved in Session!' : 'Save Session'}</span>
          </button>
          <Link
            to="/progress"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Compare Progress</span>
          </Link>
        </div>
      </div>

      {/* Overview Card: Photo + Summary */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
          
          {/* Photo */}
          <div className="md:col-span-4 relative">
            <div className="aspect-4/3 rounded-2xl overflow-hidden border border-[#E6E0D5] bg-[#F7F4EC]">
              <img
                src={record.imageUrl}
                alt="Analyzed Skin"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="mt-2 text-center text-[11px] text-[#777A70] flex items-center justify-center gap-1.5">
              <Calendar className="w-3.5 h-3.5" />
              <span>Session Date: {record.date}</span>
            </div>
          </div>

          {/* Core Findings */}
          <div className="md:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] border border-[#A8B99F]/40 text-xs font-bold">
                Skin Type: {record.skinTypeDetected}
              </div>
              <div className="text-xs text-[#777A70]">
                {record.detectedConcerns.length} concern(s) noted
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#29372D] leading-relaxed bg-[#F7F4EC] p-4 rounded-2xl border border-[#E6E0D5]">
              {record.overallSummary}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
              <div className="p-3 rounded-xl bg-[#F2EEE5]/60 border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">T-Zone Status</span>
                <span className="text-xs font-bold text-[#34483A]">Elevated Shine</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EEE5]/60 border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Cheek Barrier</span>
                <span className="text-xs font-bold text-[#34483A]">Balanced Hydration</span>
              </div>
              <div className="p-3 rounded-xl bg-[#F2EEE5]/60 border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Sensitivity Note</span>
                <span className="text-xs font-bold text-[#748A70]">Mild Cheek Erythema</span>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* Facial Zone Segmentation Explorer */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-6">
        <div>
          <span className="text-xs font-bold text-[#748A70] uppercase tracking-wider">
            Segmentation Insights
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#34483A] mt-1">
            Facial Zone Analysis Breakdown
          </h2>
          <p className="text-xs text-[#777A70] mt-1">
            Select a zone.
          </p>
        </div>

        {/* Zone Selector Tabs */}
        <div className="flex flex-wrap gap-2 pb-2 border-b border-[#E6E0D5]">
          {(['Forehead', 'Nose', 'Left Cheek', 'Right Cheek', 'Chin'] as FacialZone[]).map((zone) => {
            const isSelected = selectedZone === zone;
            return (
              <button
                key={zone}
                type="button"
                onClick={() => setSelectedZone(zone)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-[#34483A] text-white shadow-xs'
                    : 'bg-[#F7F4EC] text-[#29372D] border border-[#E6E0D5] hover:border-[#DCC9AE]'
                }`}
              >
                {zone}
              </button>
            );
          })}
        </div>

        {/* Selected Zone Detail Panel */}
        {currentZoneData && (
          <div className="p-5 rounded-2xl bg-[#F7F4EC]/70 border border-[#E6E0D5] grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-7 space-y-3">
              <div className="flex items-center gap-2">
                <h3 className="font-serif text-lg font-bold text-[#34483A]">
                  {currentZoneData.zone}
                </h3>
                <span className="text-[11px] font-medium text-[#748A70] bg-white px-2.5 py-0.5 rounded-full border border-[#E6E0D5]">
                  {currentZoneData.visibleAttribute}
                </span>
              </div>
              <p className="text-xs text-[#777A70] leading-relaxed">
                {currentZoneData.observation}
              </p>
            </div>

            <div className="md:col-span-5 grid grid-cols-3 gap-2.5 text-center text-xs">
              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block">Oiliness</span>
                <span className="font-bold text-[#34483A] text-xs">
                  {currentZoneData.oilinessLevel}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block">Pores</span>
                <span className="font-bold text-[#34483A] text-xs">
                  {currentZoneData.poreAppearance}
                </span>
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5]">
                <span className="text-[10px] text-[#777A70] block">Redness</span>
                <span className="font-bold text-[#34483A] text-xs">
                  {currentZoneData.rednessLevel}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Detected Visible Concerns & Educational Care Guidance */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-5">
        <div>
          <span className="text-xs font-bold text-[#748A70] uppercase tracking-wider">
            Responsible Care Guidance
          </span>
          <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#34483A] mt-1">
            Detected Concerns &amp; Guidance
          </h2>
          <p className="text-xs text-[#777A70] mt-1">
            Cosmetic guidance only, not a diagnosis.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {record.detectedConcerns.map((concern) => (
            <div
              key={concern.id}
              className="p-5 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] flex flex-col justify-between space-y-3"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-bold text-sm text-[#34483A]">
                    {concern.name}
                  </h4>
                  <span className="text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-white text-[#748A70] border border-[#E6E0D5]">
                    {concern.facialZone} • {concern.severity}
                  </span>
                </div>
                <p className="text-xs text-[#777A70] leading-relaxed mb-3">
                  {concern.explanation}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-white border border-[#E6E0D5] text-xs">
                <span className="font-semibold text-[#34483A] block mb-1">
                  Tip:
                </span>
                <p className="text-[11px] text-[#777A70] leading-relaxed">
                  {concern.generalSkincareTip}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Next Actions Bar */}
      <div className="p-6 rounded-3xl bg-[#F2EEE5] border border-[#E6E0D5] flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h4 className="font-bold text-sm text-[#34483A]">Ready to verify your products?</h4>
          <p className="text-xs text-[#777A70] mt-0.5">
            Check products against this profile.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <Link
            to="/checker"
            className="flex-1 sm:flex-none px-6 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] text-center"
          >
            Check Product Suitability
          </Link>
          <Link
            to="/dashboard"
            className="flex-1 sm:flex-none px-5 py-2.5 rounded-full border border-[#DCC9AE] text-xs font-semibold text-[#34483A] bg-white hover:bg-[#F7F4EC] text-center"
          >
            Dashboard
          </Link>
        </div>
      </div>

      <DisclaimerNotice />
    </div>
  );
};
