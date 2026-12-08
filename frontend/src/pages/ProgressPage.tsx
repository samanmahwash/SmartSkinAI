import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  TrendingUp, 
  Calendar, 
  Camera, 
  Info
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  BarChart, 
  Bar
} from 'recharts';
import { analysisService } from '../services/api';
import { AnalysisRecord } from '../types';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const ProgressPage: React.FC = () => {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [selectedRecordAId, setSelectedRecordAId] = useState<string>('');
  const [selectedRecordBId, setSelectedRecordBId] = useState<string>('');

  useEffect(() => {
    const list = analysisService.getAllRecords();
    setRecords(list);
    if (list.length >= 2) {
      // Default: compare oldest with newest
      setSelectedRecordAId(list[list.length - 1].id);
      setSelectedRecordBId(list[0].id);
    } else if (list.length === 1) {
      setSelectedRecordAId(list[0].id);
      setSelectedRecordBId(list[0].id);
    }
  }, []);

  const recordA = records.find(r => r.id === selectedRecordAId);
  const recordB = records.find(r => r.id === selectedRecordBId);

  // Recharts timeline data from records
  const timelineData = records.slice().reverse().map((r, idx) => ({
    date: r.date,
    concernsCount: r.detectedConcerns.length,
    sessionName: `Session ${idx + 1}`
  }));

  // Neutral, responsible change observation calculation
  const getComparativeSummary = () => {
    if (!recordA || !recordB || recordA.id === recordB.id) {
      return 'Select two records to compare.';
    }

    const concernsA = recordA.detectedConcerns.length;
    const concernsB = recordB.detectedConcerns.length;

    if (concernsB < concernsA) {
      return `Concerns down: ${concernsA} → ${concernsB}. Calmer redness.`;
    } else if (concernsB > concernsA) {
      return `Concerns up: ${concernsA} → ${concernsB}. More shine or redness.`;
    } else {
      return `No clear change (${concernsA} in both). Stable.`;
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-[#E6E0D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
            <TrendingUp className="w-3.5 h-3.5 text-[#748A70]" />
            <span>Skin Progress &amp; Longitudinal Observation</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            Compare Saved Analysis Records
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Compare records side by side.
          </p>
        </div>

        <Link
          to="/analysis"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors shrink-0"
        >
          <Camera className="w-3.5 h-3.5" />
          <span>New Analysis</span>
        </Link>
      </div>

      {records.length < 2 ? (
        /* Empty State */
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E6E0D5] shadow-xs space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#F2EEE5] text-[#748A70] flex items-center justify-center mx-auto">
            <Calendar className="w-6 h-6" />
          </div>
          <h3 className="font-serif text-xl font-bold text-[#34483A]">
            Insufficient Records for Comparison
          </h3>
          <p className="text-xs text-[#777A70] max-w-md mx-auto leading-relaxed">
            Save at least two analyses to compare.
          </p>
          <div className="pt-2">
            <Link
              to="/analysis"
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold"
            >
              <Camera className="w-4 h-4" />
              <span>Perform Skin Analysis</span>
            </Link>
          </div>
        </div>
      ) : (
        <>
          {/* Record Selector Bar */}
          <div className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D5]">
              <span className="text-xs font-bold text-[#34483A]">Select Sessions to Compare</span>
              <span className="text-[11px] text-[#777A70]">{records.length} sessions logged</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#748A70] mb-1.5 uppercase tracking-wider">
                  Baseline Session (Record A):
                </label>
                <select
                  value={selectedRecordAId}
                  onChange={(e) => setSelectedRecordAId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs font-medium text-[#29372D] focus:outline-none focus:border-[#748A70]"
                >
                  {records.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.date} — {r.skinTypeDetected} Profile ({r.detectedConcerns.length} concerns)
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#748A70] mb-1.5 uppercase tracking-wider">
                  Follow-up Session (Record B):
                </label>
                <select
                  value={selectedRecordBId}
                  onChange={(e) => setSelectedRecordBId(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs font-medium text-[#29372D] focus:outline-none focus:border-[#748A70]"
                >
                  {records.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.date} — {r.skinTypeDetected} Profile ({r.detectedConcerns.length} concerns)
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Side-by-Side Photographic Comparison Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-[#34483A]">
                Visual Comparison Preview
              </h3>
              <span className="text-[11px] font-medium text-[#777A70] bg-[#F2EEE5] px-2.5 py-1 rounded-full">
                Side-by-Side View
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Record A */}
              {recordA && (
                <div className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#34483A]">Record A</span>
                    <span className="text-[11px] font-semibold text-[#748A70] bg-white px-2 py-0.5 rounded-full border border-[#E6E0D5]">
                      {recordA.date}
                    </span>
                  </div>

                  <div className="aspect-4/3 rounded-xl overflow-hidden border border-[#E6E0D5] bg-white">
                    <img
                      src={recordA.imageUrl}
                      alt="Record A"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-[#777A70]">
                    <div className="flex justify-between">
                      <span>Detected Profile:</span>
                      <strong className="text-[#34483A]">{recordA.skinTypeDetected}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Recorded Concerns:</span>
                      <strong className="text-[#34483A]">{recordA.detectedConcerns.length} noted</strong>
                    </div>
                    <p className="text-[11px] text-[#777A70] pt-1 border-t border-[#E6E0D5]">
                      {recordA.overallSummary}
                    </p>
                  </div>
                </div>
              )}

              {/* Record B */}
              {recordB && (
                <div className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#34483A]">Record B</span>
                    <span className="text-[11px] font-semibold text-[#748A70] bg-white px-2 py-0.5 rounded-full border border-[#E6E0D5]">
                      {recordB.date}
                    </span>
                  </div>

                  <div className="aspect-4/3 rounded-xl overflow-hidden border border-[#E6E0D5] bg-white">
                    <img
                      src={recordB.imageUrl}
                      alt="Record B"
                      className="w-full h-full object-cover"
                    />
                  </div>

                  <div className="space-y-1.5 text-xs text-[#777A70]">
                    <div className="flex justify-between">
                      <span>Detected Profile:</span>
                      <strong className="text-[#34483A]">{recordB.skinTypeDetected}</strong>
                    </div>
                    <div className="flex justify-between">
                      <span>Recorded Concerns:</span>
                      <strong className="text-[#34483A]">{recordB.detectedConcerns.length} noted</strong>
                    </div>
                    <p className="text-[11px] text-[#777A70] pt-1 border-t border-[#E6E0D5]">
                      {recordB.overallSummary}
                    </p>
                  </div>
                </div>
              )}

            </div>

            {/* Comparative Observation Banner */}
            <div className="p-5 rounded-2xl bg-[#F2EEE5] border border-[#E6E0D5] text-xs text-[#29372D] leading-relaxed">
              <div className="font-bold text-[#34483A] mb-1 flex items-center gap-1.5 text-xs">
                <Info className="w-4 h-4 text-[#748A70]" />
                <span>Summary:</span>
              </div>
              <p>{getComparativeSummary()}</p>
              <p className="text-[11px] text-[#777A70] mt-2 italic">
                * Note: Changes reflect observable attributes logged during separate photographic capture sessions. Environmental factors, ambient room lighting, and camera white balance may influence visual contrast.
              </p>
            </div>
          </div>

          {/* Timeline Chart using Recharts */}
          <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#34483A]">
                  Longitudinal Concern Frequency
                </h3>
                <p className="text-xs text-[#777A70]">
                  Concerns flagged per session.
                </p>
              </div>
              <span className="text-[10px] bg-[#A8B99F]/20 text-[#34483A] px-2.5 py-0.5 rounded-full font-semibold border border-[#A8B99F]/40">
                Data Visualization
              </span>
            </div>

            <div className="h-56 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timelineData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F2EEE5" />
                  <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#777A70' }} />
                  <YAxis domain={[0, 4]} allowDecimals={false} tick={{ fontSize: 11, fill: '#777A70' }} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#FFFFFF', 
                      borderRadius: '12px', 
                      borderColor: '#E6E0D5',
                      fontSize: '11px' 
                    }} 
                  />
                  <Bar 
                    dataKey="concernsCount" 
                    name="Logged Characteristics" 
                    fill="#748A70" 
                    radius={[6, 6, 0, 0]} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}

      <DisclaimerNotice />
    </div>
  );
};
