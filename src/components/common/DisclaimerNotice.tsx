import React from 'react';
import { AlertCircle } from 'lucide-react';

interface DisclaimerNoticeProps {
  compact?: boolean;
  className?: string;
}

export const DisclaimerNotice: React.FC<DisclaimerNoticeProps> = ({ 
  compact = false,
  className = '' 
}) => {
  if (compact) {
    return (
      <div className={`p-2.5 rounded-xl bg-[#F2EEE5] border border-[#E6E0D5] text-xs text-[#777A70] flex items-center gap-2 ${className}`}>
        <AlertCircle className="w-4 h-4 text-[#748A70] shrink-0" />
        <span>
          <strong>Note:</strong> Informational only, not medical advice.
        </span>
      </div>
    );
  }

  return (
    <div className={`p-4 rounded-2xl bg-[#F2EEE5]/90 border border-[#E6E0D5] text-xs text-[#777A70] flex items-start gap-3 shadow-xs ${className}`}>
      <div className="w-7 h-7 rounded-lg bg-[#A8B99F]/20 text-[#34483A] flex items-center justify-center shrink-0 mt-0.5">
        <AlertCircle className="w-4 h-4 text-[#748A70]" />
      </div>
      <div className="leading-relaxed">
        <h4 className="font-semibold text-[#34483A] text-xs uppercase tracking-wider mb-1">
          Responsible Use
        </h4>
        <p>
          Cosmetic guidance only. Not a diagnosis or a substitute for a dermatologist.
        </p>
      </div>
    </div>
  );
};
