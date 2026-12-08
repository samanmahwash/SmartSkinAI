import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Sparkles, 
  BookOpen, 
  Check, 
  X,
  AlertCircle
} from 'lucide-react';
import { tipService } from '../services/api';
import { SkincareTip } from '../types';
import { Modal } from '../components/common/Modal';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const ManageContentPage: React.FC = () => {
  const [tips, setTips] = useState<SkincareTip[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTip, setEditingTip] = useState<SkincareTip | null>(null);

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<SkincareTip['category']>('General skincare habits');
  const [content, setContent] = useState('');
  const [practicalTip, setPracticalTip] = useState('');

  // Delete modal
  const [tipToDelete, setTipToDelete] = useState<SkincareTip | null>(null);

  const categories: SkincareTip['category'][] = [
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

  const openAddModal = () => {
    setEditingTip(null);
    setTitle('');
    setCategory('General skincare habits');
    setContent('');
    setPracticalTip('');
    setIsModalOpen(true);
  };

  const openEditModal = (tip: SkincareTip) => {
    setEditingTip(tip);
    setTitle(tip.title);
    setCategory(tip.category);
    setContent(tip.content);
    setPracticalTip(tip.practicalTip);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;

    if (editingTip) {
      tipService.updateTip(editingTip.id, {
        title: title.trim(),
        category,
        content: content.trim(),
        practicalTip: practicalTip.trim()
      });
    } else {
      tipService.addTip({
        title: title.trim(),
        category,
        content: content.trim(),
        practicalTip: practicalTip.trim(),
        isRead: false,
        isBookmarked: false
      });
    }

    setIsModalOpen(false);
    loadTips();
  };

  const confirmDelete = () => {
    if (tipToDelete) {
      tipService.deleteTip(tipToDelete.id);
      setTipToDelete(null);
      loadTips();
    }
  };

  const filteredTips = tips.filter((t) => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.content.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'All' || t.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="pb-4 border-b border-[#E6E0D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34483A] text-white text-xs font-semibold mb-2">
            <FileText className="w-3.5 h-3.5 text-[#A8B99F]" />
            <span>Educational Content Management</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            Manage System Guidance &amp; Tips
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Publish skincare tips.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-[#DCC9AE]" />
          <span>Publish New Tip</span>
        </button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6E0D5] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tip title or body content..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-[11px] text-[#777A70] font-medium">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs font-medium text-[#29372D] focus:outline-none focus:border-[#748A70]"
          >
            <option value="All">All Categories</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Content Table */}
      <div className="bg-white rounded-3xl border border-[#E6E0D5] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2EEE5] text-[#34483A] border-b border-[#E6E0D5]">
              <tr>
                <th className="py-3 px-4 font-semibold">Title &amp; Practical Tip</th>
                <th className="py-3 px-4 font-semibold">Category</th>
                <th className="py-3 px-4 font-semibold">Content Summary</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D5]">
              {filteredTips.map((tip) => (
                <tr key={tip.id} className="hover:bg-[#F7F4EC]/50 transition-colors">
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-semibold text-[#34483A]">{tip.title}</div>
                    <div className="text-[11px] text-[#748A70] line-clamp-1 italic mt-0.5">
                      Tip: {tip.practicalTip}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#F7F4EC] text-[#34483A] border border-[#E6E0D5]">
                      {tip.category}
                    </span>
                  </td>
                  <td className="py-3 px-4 max-w-md">
                    <p className="text-xs text-[#777A70] line-clamp-2 leading-relaxed">
                      {tip.content}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(tip)}
                      className="p-1.5 rounded-lg text-[#748A70] hover:text-[#34483A] hover:bg-[#F2EEE5]"
                      title="Edit Content"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTipToDelete(tip)}
                      className="p-1.5 rounded-lg text-[#777A70] hover:text-rose-700 hover:bg-rose-50"
                      title="Delete Content"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Tip Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTip ? 'Edit Guidance Article' : 'Publish New Guidance Article'}
        subtitle="Ensure advice is responsible, practical, and non-medical"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Article / Tip Title *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Patch Testing Before Full Face Application"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as any)}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            >
              {categories.map(c => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Educational Body Content *
            </label>
            <textarea
              rows={4}
              required
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Explain the cosmetic principle clearly and responsibly..."
              className="w-full p-3.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70] leading-relaxed"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Actionable Takeaway
            </label>
            <textarea
              rows={2}
              value={practicalTip}
              onChange={(e) => setPracticalTip(e.target.value)}
              placeholder="e.g. Test behind the ear for 48 hours."
              className="w-full p-3.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-2 border-t border-[#E6E0D5]">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#777A70] hover:bg-[#F2EEE5]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 rounded-xl text-xs font-semibold bg-[#34483A] text-white hover:bg-[#29372D]"
            >
              {editingTip ? 'Update Content' : 'Publish Guidance'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={tipToDelete !== null}
        onClose={() => setTipToDelete(null)}
        title="Confirm Removal"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#777A70] leading-relaxed">
            Are you sure you want to remove <strong>{tipToDelete?.title}</strong> from system content?
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setTipToDelete(null)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-[#777A70] hover:bg-[#F2EEE5]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="px-5 py-2 rounded-xl text-xs font-semibold bg-rose-700 text-white hover:bg-rose-800"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>

      <DisclaimerNotice />
    </div>
  );
};
