import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Camera, 
  FlaskConical, 
  TrendingUp, 
  Plus, 
  Calendar, 
  Layers, 
  Bell, 
  CheckCircle2, 
  ArrowRight, 
  Sparkles, 
  ShieldCheck,
  ChevronRight,
  Droplets,
  AlertCircle,
  HelpCircle,
  Clock
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid 
} from 'recharts';
import { useAuth } from '../context/AuthContext';
import { analysisService, productService, tipService, calculateProfileCompletion } from '../services/api';
import { AnalysisRecord, UserProduct, SkincareTip } from '../types';

export const DashboardPage: React.FC = () => {
  const { currentUser } = useAuth();

  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [products, setProducts] = useState<UserProduct[]>([]);
  const [tips, setTips] = useState<SkincareTip[]>([]);

  useEffect(() => {
    setRecords(analysisService.getAllRecords());
    setProducts(productService.getAllProducts());
    setTips(tipService.getAllTips().slice(0, 3));
  }, []);

  const latestRecord = records[0];
  const completionScore = calculateProfileCompletion(currentUser);

  // Chart data for progress preview
  const progressChartData = [
    { date: 'Sep 18', concernsObserved: 3, oilinessIndex: 4, barrierStability: 2 },
    { date: 'Sep 28', concernsObserved: 2, oilinessIndex: 3, barrierStability: 3 },
    { date: 'Oct 05', concernsObserved: 2, oilinessIndex: 3, barrierStability: 4 },
    { date: 'Oct 12', concernsObserved: 1, oilinessIndex: 2, barrierStability: 4 },
  ];

  const currentDateFormatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      
      {/* Welcome Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-[#E6E0D5]">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-[#748A70] uppercase tracking-wider mb-1">
            <Calendar className="w-3.5 h-3.5" />
            <span>{currentDateFormatted}</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            Good day, {currentUser?.name || 'Skincare Explorer'}
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Your skin overview.
          </p>
        </div>

        {/* Self-reported skin profile tags */}
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="px-3.5 py-2 rounded-2xl bg-white border border-[#E6E0D5] shadow-xs">
            <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Reported Skin Type</span>
            <span className="text-xs font-bold text-[#34483A]">{currentUser?.skinType || 'Combination'}</span>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-white border border-[#E6E0D5] shadow-xs">
            <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Sensitivity</span>
            <span className="text-xs font-bold text-[#748A70]">{currentUser?.sensitivityLevel || 'Sensitive'}</span>
          </div>
          <div className="px-3.5 py-2 rounded-2xl bg-white border border-[#E6E0D5] shadow-xs">
            <span className="text-[10px] text-[#777A70] block uppercase tracking-wider">Active Shelf</span>
            <span className="text-xs font-bold text-[#34483A]">{products.length} Products</span>
          </div>
        </div>
      </div>

      {/* Profile Completion Callout Banner (if < 100% or onboarding not done) */}
      {completionScore < 100 && (
        <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-[#A8B99F]/20 via-[#DCC9AE]/25 to-amber-50/50 border border-[#DCC9AE] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 shadow-2xs">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#34483A] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs">
              {completionScore}%
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-xs sm:text-sm font-bold text-[#34483A]">
                  Complete Your Skincare Baseline Profile
                </h3>
                <span className="text-[10px] font-semibold text-[#748A70] bg-white px-2 py-0.5 rounded-full border border-[#DCC9AE]">
                  Recommended
                </span>
              </div>
              <p className="text-xs text-[#777A70] font-light mt-0.5">
                Add concerns and goals for better ratings.
              </p>
            </div>
          </div>
          <Link
            to="/onboarding"
            className="px-5 py-2.5 rounded-full bg-[#34483A] hover:bg-[#29372D] text-white text-xs font-semibold transition-colors shrink-0 flex items-center justify-center gap-1.5 shadow-xs"
          >
            <span>Complete Profile Wizard</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}

      {/* Primary Actions Grid */}
      <div>
        <h2 className="text-xs font-bold text-[#748A70] uppercase tracking-wider mb-3">
          Primary Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <Link
            to="/analysis"
            className="p-5 rounded-3xl bg-[#34483A] text-white hover:bg-[#29372D] transition-all shadow-sm hover:shadow group flex flex-col justify-between h-36"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-white/10 flex items-center justify-center">
                <Camera className="w-5 h-5 text-[#DCC9AE]" />
              </div>
              <ArrowRight className="w-4 h-4 text-[#A8B99F] group-hover:translate-x-1 transition-transform" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Start Skin Analysis</h3>
              <p className="text-[11px] text-[#E9E2D6] font-light mt-0.5">Upload photo &amp; inspect 5 facial zones</p>
            </div>
          </Link>

          <Link
            to="/checker"
            className="p-5 rounded-3xl bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#A8B99F] hover:shadow-xs transition-all group flex flex-col justify-between h-36"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#A8B99F]/20 flex items-center justify-center">
                <FlaskConical className="w-5 h-5 text-[#748A70]" />
              </div>
              <ArrowRight className="w-4 h-4 text-[#777A70] group-hover:translate-x-1 transition-transform" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Check Product Suitability</h3>
              <p className="text-[11px] text-[#777A70] mt-0.5">Inspect formula against your profile</p>
            </div>
          </Link>

          <Link
            to="/progress"
            className="p-5 rounded-3xl bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#A8B99F] hover:shadow-xs transition-all group flex flex-col justify-between h-36"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#DCC9AE]/30 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-[#748A70]" />
              </div>
              <ArrowRight className="w-4 h-4 text-[#777A70] group-hover:translate-x-1 transition-transform" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Compare Skin Progress</h3>
              <p className="text-[11px] text-[#777A70] mt-0.5">Review side-by-side date records</p>
            </div>
          </Link>

          <Link
            to="/products"
            className="p-5 rounded-3xl bg-white text-[#34483A] border border-[#E6E0D5] hover:border-[#A8B99F] hover:shadow-xs transition-all group flex flex-col justify-between h-36"
          >
            <div className="flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-[#E9E2D6] flex items-center justify-center">
                <Layers className="w-5 h-5 text-[#34483A]" />
              </div>
              <Plus className="w-4 h-4 text-[#777A70] group-hover:scale-110 transition-transform" />
            </div>
            <div>
              <h3 className="font-semibold text-sm">Add Skincare Product</h3>
              <p className="text-[11px] text-[#777A70] mt-0.5">Manage virtual routine shelf</p>
            </div>
          </Link>
        </div>
      </div>

      {/* Main Grid: Latest Analysis & Mini Progress Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Latest Analysis Card (7 cols) */}
        <div className="lg:col-span-7 bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E0D5]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-[#A8B99F]/20 flex items-center justify-center text-[#748A70]">
                  <Camera className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#34483A]">Latest Skin Analysis Record</h3>
                  <div className="text-[10px] text-[#777A70]">
                    {latestRecord ? `Recorded on ${latestRecord.date}` : 'No previous records'}
                  </div>
                </div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                Active Profile Record
              </span>
            </div>

            {latestRecord ? (
              <div className="pt-4 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <img
                    src={latestRecord.imageUrl}
                    alt="Latest Analysis"
                    className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-[#E6E0D5] shrink-0"
                  />
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-[#34483A]">
                        Detected Profile:
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#34483A] text-white text-[11px] font-medium">
                        {latestRecord.skinTypeDetected}
                      </span>
                    </div>
                    <p className="text-xs text-[#777A70] leading-relaxed line-clamp-3">
                      {latestRecord.overallSummary}
                    </p>
                  </div>
                </div>

                {/* Facial Zones quick chips */}
                <div className="pt-2">
                  <span className="text-[11px] font-semibold text-[#34483A] block mb-2">
                    Zone Observations Snapshot:
                  </span>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-xs">
                    {latestRecord.zoneInsights.map((zone) => (
                      <div key={zone.zone} className="p-2 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5]">
                        <span className="text-[10px] text-[#777A70] block">{zone.zone}</span>
                        <span className="text-[11px] font-semibold text-[#34483A] capitalize">
                          {zone.visibleAttribute.split(' ')[0]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="py-12 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-[#F7F4EC] border border-[#E6E0D5] flex items-center justify-center mx-auto text-[#748A70]">
                  <Camera className="w-6 h-6" />
                </div>
                <div className="max-w-sm mx-auto">
                  <h4 className="text-xs font-bold text-[#34483A]">No Skin Scans Recorded Yet</h4>
                  <p className="text-xs text-[#777A70] mt-1 font-light">
                    Upload a photo to get your first analysis.
                  </p>
                </div>
                <Link
                  to="/analysis"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D] transition-colors shadow-xs"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Start First Skin Analysis</span>
                </Link>
              </div>
            )}
          </div>

          <div className="pt-4 border-t border-[#E6E0D5] flex items-center justify-between mt-4">
            <span className="text-[11px] text-[#777A70]">
              Total Records: {records.length}
            </span>
            <Link
              to="/analysis/results"
              className="text-xs font-semibold text-[#748A70] hover:text-[#34483A] flex items-center gap-1"
            >
              <span>View Full Analysis Report</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Progress Preview Mini Chart (5 cols) */}
        <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D5]">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#748A70]" />
                <h3 className="text-sm font-bold text-[#34483A]">Observed Concern Trends</h3>
              </div>
              <span className="text-[10px] text-[#777A70] bg-[#F2EEE5] px-2 py-0.5 rounded-full">
                Timeline History
              </span>
            </div>

            <p className="text-xs text-[#777A70] mt-3 mb-4 font-light">
              Your trend over time.
            </p>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={progressChartData} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F2EEE5" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#777A70' }} />
                  <YAxis domain={[0, 5]} tick={{ fontSize: 11, fill: '#777A70' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#FFFFFF', 
                      borderRadius: '12px', 
                      borderColor: '#E6E0D5',
                      fontSize: '11px' 
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="concernsObserved" 
                    name="Concerns Logged"
                    stroke="#748A70" 
                    strokeWidth={2.5} 
                    dot={{ r: 4, fill: '#34483A' }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="pt-3 border-t border-[#E6E0D5] flex items-center justify-between">
            <span className="text-[11px] text-[#777A70]">Comparative timeline</span>
            <Link
              to="/progress"
              className="text-xs font-semibold text-[#748A70] hover:text-[#34483A] flex items-center gap-1"
            >
              <span>Side-by-Side Comparison</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

      </div>

      {/* Skincare Shelf & Responsible Daily Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Virtual Skincare Shelf Summary (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D5] mb-4">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#748A70]" />
              <h3 className="text-sm font-bold text-[#34483A]">My Skincare Shelf</h3>
            </div>
            <Link
              to="/products"
              className="text-xs font-semibold text-[#748A70] hover:text-[#34483A]"
            >
              View All ({products.length})
            </Link>
          </div>

          {products.length > 0 ? (
            <div className="space-y-2.5">
              {products.slice(0, 3).map((prod) => (
                <div
                  key={prod.id}
                  className="p-3 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] flex items-center justify-between"
                >
                  <div>
                    <div className="text-xs font-semibold text-[#34483A]">{prod.name}</div>
                    <div className="text-[11px] text-[#777A70]">{prod.brand} • {prod.category}</div>
                  </div>
                  <div className="text-right">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      prod.lastSuitabilityResult === 'Recommended'
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        : prod.lastSuitabilityResult === 'Use with Caution'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-rose-50 text-rose-800 border border-rose-200'
                    }`}>
                      {prod.lastSuitabilityResult || 'Unchecked'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="py-8 text-center space-y-2">
              <p className="text-xs text-[#777A70]">
                Add a product to check it.
              </p>
            </div>
          )}

          <div className="pt-4 mt-2">
            <Link
              to="/products"
              className="w-full py-2.5 rounded-xl border border-[#DCC9AE] text-[#34483A] text-xs font-semibold hover:bg-[#F2EEE5] transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add New Product to Shelf</span>
            </Link>
          </div>
        </div>

        {/* Daily Responsible Skin Tips (6 cols) */}
        <div className="lg:col-span-6 bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs">
          <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D5] mb-4">
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#748A70]" />
              <h3 className="text-sm font-bold text-[#34483A]">Daily Skincare Guidance</h3>
            </div>
            <Link
              to="/tips"
              className="text-xs font-semibold text-[#748A70] hover:text-[#34483A]"
            >
              Explore All Tips
            </Link>
          </div>

          <div className="space-y-3">
            {tips.map((tip) => (
              <div
                key={tip.id}
                className="p-3.5 rounded-2xl bg-[#F2EEE5]/60 border border-[#E6E0D5] text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#34483A]">{tip.title}</span>
                  <span className="text-[10px] text-[#748A70] font-medium uppercase tracking-wider">
                    {tip.category.split(' ')[0]}
                  </span>
                </div>
                <p className="text-[11px] text-[#777A70] leading-relaxed">
                  {tip.content}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
