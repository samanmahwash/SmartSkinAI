import React, { useState } from 'react';
import { Leaf } from 'lucide-react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  showWordmark?: boolean;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = '', 
  size = 'md',
  showSubtitle = false,
  showWordmark = true
}) => {
  const [imageError, setImageError] = useState(false);

  const emblemSizes = {
    sm: 'h-8 w-8',
    md: 'h-10 w-10',
    lg: 'h-12 w-12',
  };

  const textSizes = {
    sm: 'text-base',
    md: 'text-xl',
    lg: 'text-2xl',
  };

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {!imageError ? (
        <div className={`${emblemSizes[size]} rounded-full overflow-hidden shrink-0 flex items-center justify-center`}>
          <img
            src="/images/logo-icon-exact.png"
            alt="SmartSkinAI"
            className="w-full h-full object-cover scale-105"
            onError={() => setImageError(true)}
          />
        </div>
      ) : (
        <div className={`${emblemSizes[size]} rounded-full bg-[#34483A] text-white flex items-center justify-center shrink-0 shadow-xs`}>
          <Leaf className="w-5 h-5 text-[#A8B99F]" />
        </div>
      )}

      {showWordmark && (
        <div className="flex flex-col">
          <span className={`font-serif font-bold tracking-tight text-[#29372D] ${textSizes[size]} leading-none`}>
            SmartSkin<span className="text-[#748A70]">AI</span>
          </span>
          {showSubtitle && (
            <span className="text-[10px] tracking-wider text-[#777A70] uppercase font-medium mt-0.5">
              Analyze • Understand • Care
            </span>
          )}
        </div>
      )}
    </div>
  );
};
