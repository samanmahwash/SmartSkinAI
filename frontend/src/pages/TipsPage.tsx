import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Bookmark, 
  BookmarkCheck, 
  X, 
  Sparkles 
} from 'lucide-react';
import { tipService } from '../services/api';
import { SkincareTip } from '../types';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const TipsPage: React.FC = () => {
  const [tips, setTips] = useState<SkincareTip[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dismissedIds, setDismissedIds] = useState<string[]>([]);
  const [reminderFrequency, setReminderFrequency] = useState<'Daily' | 'Weekly' | 'Disabled'>('Daily');

  const categories = [
    'All',
    'General skincare habits',
    'Sunscreen reminders',
    'Gentle cleansing',
    'Moisturizing',
    'Patch testing',
    'Ingredient awareness',
    'Product usage reminders'
  ];

  useEffect(() => {
    loadTips();
  }, []);

  const loadTips = () => {
    setTips(tipService.getAllTips());
  };

  const toggleBookmark = (id: string) => {
    tipService.toggleBookmark(id);
    loadTips();
  };

  const dismissTip = (id: string) => {
    setDismissedIds(prev => [...prev, id]);
  };

  const visibleTips = tips
    .filter(t => !dismissedIds.includes(t.id))
    .filter(t => selectedCategory === 'All' || t.category === selectedCategory);

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="pb-4 border-b border-[#E6E0D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
            <Bell className="w-3.5 h-3.5 text-[#748A70]" />
            <span>Educational Guidance</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            Daily Skin Alerts &amp; Responsible Tips
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Quick skincare habits.
          </p>
        </div>

        {/* Reminder Settings Pill */}
        <div className="flex items-center gap-2 bg-white px-3.5 py-2 rounded-2xl border border-[#E6E0D5] text-xs shrink-0 shadow-xs">
          <span className="text-[#777A70]">Routine Tips:</span>
          <select
            value={reminderFrequency}
            onChange={(e) => setReminderFrequency(e.target.value as any)}
            className="font-semibold text-[#34483A] bg-transparent focus:outline-none cursor-pointer"
          >
            <option value="Daily">Daily Frequency</option>
            <option value="Weekly">Weekly Summary</option>
            <option value="Disabled">Muted</option>
          </select>
        </div>
      </div>

      {/* Category Tabs */}
      <div className="flex flex-wrap gap-2 pb-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
              selectedCategory === cat
                ? 'bg-[#34483A] text-white shadow-xs'
                : 'bg-white text-[#29372D] border border-[#E6E0D5] hover:border-[#DCC9AE]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Tips Grid */}
      {visibleTips.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E6E0D5] shadow-xs space-y-3">
          <p className="text-xs text-[#777A70]">
            No tips found.
          </p>
          {dismissedIds.length > 0 && (
            <button
              onClick={() => setDismissedIds([])}
              className="text-xs font-semibold text-[#748A70] underline"
            >
              Restore dismissed tips
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {visibleTips.map((tip) => (
            <div
              key={tip.id}
              className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs hover:border-[#A8B99F] transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold text-[#748A70] uppercase tracking-wider bg-[#F7F4EC] px-2.5 py-1 rounded-full border border-[#E6E0D5]">
                    {tip.category}
                  </span>
                  
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleBookmark(tip.id)}
                      className={`p-1.5 rounded-lg transition-colors ${
                        tip.isBookmarked
                          ? 'text-[#748A70] bg-[#A8B99F]/20'
                          : 'text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5]'
                      }`}
                      title={tip.isBookmarked ? 'Bookmarked' : 'Bookmark Tip'}
                    >
                      {tip.isBookmarked ? (
                        <BookmarkCheck className="w-4 h-4" />
                      ) : (
                        <Bookmark className="w-4 h-4" />
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => dismissTip(tip.id)}
                      className="p-1.5 rounded-lg text-[#777A70] hover:text-rose-700 hover:bg-rose-50 transition-colors"
                      title="Dismiss Tip"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <h3 className="font-serif text-base font-bold text-[#34483A]">
                  {tip.title}
                </h3>

                <p className="text-xs text-[#777A70] leading-relaxed">
                  {tip.content}
                </p>
              </div>

              {/* Actionable Practical Guidance Box */}
              <div className="p-3.5 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs">
                <div className="font-semibold text-[#34483A] text-[11px] uppercase tracking-wider mb-1 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#748A70]" />
                  <span>Practical Routine Takeaway:</span>
                </div>
                <p className="text-[#29372D] text-xs leading-relaxed">
                  {tip.practicalTip}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Non-Medical Scope Clarification */}
      <div className="p-5 rounded-3xl bg-[#F2EEE5] border border-[#E6E0D5] text-xs text-[#777A70] space-y-1">
        <h4 className="font-bold text-[#34483A]">Note:</h4>
        <p className="leading-relaxed">
          General tips, not personalized.
        </p>
      </div>

      <DisclaimerNotice />
    </div>
  );
};
