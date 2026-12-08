import React, { useState, useEffect } from 'react';
import { 
  Database, 
  Plus, 
  Search, 
  Edit3, 
  Trash2, 
  Sparkles, 
  ShieldCheck, 
  BookOpen, 
  AlertTriangle, 
  Check, 
  X,
  Calendar
} from 'lucide-react';
import { ingredientService } from '../services/api';
import { IngredientReference, SkinType } from '../types';
import { Modal } from '../components/common/Modal';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const ManageIngredientsPage: React.FC = () => {
  const [ingredients, setIngredients] = useState<IngredientReference[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [comedogenicFilter, setComedogenicFilter] = useState<string>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<IngredientReference | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [commonPurpose, setCommonPurpose] = useState('');
  const [comedogenicRating, setComedogenicRating] = useState<number>(0);
  const [irritancyRating, setIrritancyRating] = useState<number>(0);
  const [cautionNotes, setCautionNotes] = useState('');
  const [sourceReference, setSourceReference] = useState('');
  const [suitableFor, setSuitableFor] = useState<SkinType[]>(['Combination', 'Normal']);
  const [cautionFor, setCautionFor] = useState<SkinType[]>([]);

  // Delete modal
  const [itemToDelete, setItemToDelete] = useState<IngredientReference | null>(null);

  const allSkinTypes: SkinType[] = ['Oily', 'Dry', 'Combination', 'Normal', 'Sensitive'];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    setIngredients(ingredientService.getAllIngredients());
  };

  const openAddModal = () => {
    setEditingItem(null);
    setName('');
    setCommonPurpose('');
    setComedogenicRating(0);
    setIrritancyRating(0);
    setCautionNotes('');
    setSourceReference('Cosmetic Ingredient Review (CIR) Compendium');
    setSuitableFor(['Combination', 'Normal']);
    setCautionFor([]);
    setIsModalOpen(true);
  };

  const openEditModal = (item: IngredientReference) => {
    setEditingItem(item);
    setName(item.name);
    setCommonPurpose(item.commonPurpose);
    setComedogenicRating(item.comedogenicRating);
    setIrritancyRating(item.irritancyRating);
    setCautionNotes(item.cautionNotes);
    setSourceReference(item.sourceReference);
    setSuitableFor(item.suitableForSkinTypes);
    setCautionFor(item.cautionForSkinTypes);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !commonPurpose.trim()) return;

    if (editingItem) {
      ingredientService.updateIngredient(editingItem.id, {
        name: name.trim(),
        commonPurpose: commonPurpose.trim(),
        comedogenicRating: Number(comedogenicRating),
        irritancyRating: Number(irritancyRating),
        cautionNotes: cautionNotes.trim(),
        sourceReference: sourceReference.trim(),
        suitableForSkinTypes: suitableFor,
        cautionForSkinTypes: cautionFor
      });
    } else {
      ingredientService.addIngredient({
        name: name.trim(),
        commonPurpose: commonPurpose.trim(),
        comedogenicRating: Number(comedogenicRating),
        irritancyRating: Number(irritancyRating),
        cautionNotes: cautionNotes.trim(),
        benefits: ['Cosmetic skin conditioning'],
        suitableForSkinTypes: suitableFor,
        cautionForSkinTypes: cautionFor,
        sourceReference: sourceReference.trim()
      });
    }

    setIsModalOpen(false);
    loadData();
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      ingredientService.deleteIngredient(itemToDelete.id);
      setItemToDelete(null);
      loadData();
    }
  };

  const toggleSuitable = (t: SkinType) => {
    if (suitableFor.includes(t)) {
      setSuitableFor(suitableFor.filter(x => x !== t));
    } else {
      setSuitableFor([...suitableFor, t]);
    }
  };

  const toggleCaution = (t: SkinType) => {
    if (cautionFor.includes(t)) {
      setCautionFor(cautionFor.filter(x => x !== t));
    } else {
      setCautionFor([...cautionFor, t]);
    }
  };

  const filteredIngredients = ingredients.filter((item) => {
    const matchesSearch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.commonPurpose.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.sourceReference.toLowerCase().includes(searchQuery.toLowerCase());
    
    let matchesComedogenic = true;
    if (comedogenicFilter === '0') matchesComedogenic = item.comedogenicRating === 0;
    else if (comedogenicFilter === '1-2') matchesComedogenic = item.comedogenicRating >= 1 && item.comedogenicRating <= 2;
    else if (comedogenicFilter === '3+') matchesComedogenic = item.comedogenicRating >= 3;

    return matchesSearch && matchesComedogenic;
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="pb-4 border-b border-[#E6E0D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#34483A] text-white text-xs font-semibold mb-2">
            <Database className="w-3.5 h-3.5 text-[#A8B99F]" />
            <span>Cosmetic Toxicology &amp; Formulation DB</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            Ingredient &amp; Reference Library
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Ingredient ratings and sources.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-[#DCC9AE]" />
          <span>Add Ingredient Entry</span>
        </button>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-3xl p-5 border border-[#E6E0D5] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by ingredient name, purpose, or source..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-[11px] text-[#777A70] font-medium">Comedogenic Score:</span>
          <select
            value={comedogenicFilter}
            onChange={(e) => setComedogenicFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs font-medium text-[#29372D] focus:outline-none focus:border-[#748A70]"
          >
            <option value="All">All Scores</option>
            <option value="0">Rating 0 (Non-comedogenic)</option>
            <option value="1-2">Rating 1 - 2 (Low / Mild)</option>
            <option value="3+">Rating 3 - 5 (Moderate / High)</option>
          </select>
        </div>
      </div>

      {/* Ingredients Table */}
      <div className="bg-white rounded-3xl border border-[#E6E0D5] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F2EEE5] text-[#34483A] border-b border-[#E6E0D5]">
              <tr>
                <th className="py-3 px-4 font-semibold">Ingredient &amp; Purpose</th>
                <th className="py-3 px-4 font-semibold">Comedogenic / Irritancy</th>
                <th className="py-3 px-4 font-semibold">Scientific Attribution Source</th>
                <th className="py-3 px-4 font-semibold">Caution Notes</th>
                <th className="py-3 px-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E0D5]">
              {filteredIngredients.map((item) => (
                <tr key={item.id} className="hover:bg-[#F7F4EC]/50 transition-colors">
                  <td className="py-3 px-4 max-w-xs">
                    <div className="font-semibold text-[#34483A]">{item.name}</div>
                    <div className="text-[11px] text-[#777A70] mt-0.5 line-clamp-1">{item.commonPurpose}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.comedogenicRating >= 3 
                          ? 'bg-rose-100 text-rose-800' 
                          : item.comedogenicRating >= 1 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        C: {item.comedogenicRating}/5
                      </span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.irritancyRating >= 3 
                          ? 'bg-rose-100 text-rose-800' 
                          : item.irritancyRating >= 1 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        I: {item.irritancyRating}/5
                      </span>
                    </div>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <p className="text-[11px] text-[#777A70] line-clamp-2">
                      {item.sourceReference}
                    </p>
                  </td>
                  <td className="py-3 px-4 max-w-xs">
                    <p className="text-[11px] text-[#777A70] line-clamp-2">
                      {item.cautionNotes || 'No cautions noted.'}
                    </p>
                  </td>
                  <td className="py-3 px-4 text-right space-x-1 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="p-1.5 rounded-lg text-[#748A70] hover:text-[#34483A] hover:bg-[#F2EEE5]"
                      title="Edit Entry"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setItemToDelete(item)}
                      className="p-1.5 rounded-lg text-[#777A70] hover:text-rose-700 hover:bg-rose-50"
                      title="Delete Entry"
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

      {/* Add / Edit Ingredient Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingItem ? 'Edit Ingredient Record' : 'Add New Cosmetic Ingredient Entry'}
        subtitle="Ensure attribution to credible published literature"
        maxWidth="xl"
      >
        <form onSubmit={handleSave} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Ingredient Name (INCI / Common) *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Zinc Oxide"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Common Cosmetic Purpose *
            </label>
            <input
              type="text"
              required
              value={commonPurpose}
              onChange={(e) => setCommonPurpose(e.target.value)}
              placeholder="e.g. Mineral UV filter and skin protectant"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#34483A] mb-1">
                Comedogenic Scale (0 - 5)
              </label>
              <select
                value={comedogenicRating}
                onChange={(e) => setComedogenicRating(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D]"
              >
                {[0, 1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} - {num === 0 ? 'Non-comedogenic' : num <= 2 ? 'Low likelihood' : 'Higher likelihood'}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-semibold text-[#34483A] mb-1">
                Irritancy Scale (0 - 5)
              </label>
              <select
                value={irritancyRating}
                onChange={(e) => setIrritancyRating(Number(e.target.value))}
                className="w-full px-3.5 py-2 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D]"
              >
                {[0, 1, 2, 3, 4, 5].map(num => (
                  <option key={num} value={num}>{num} - {num === 0 ? 'Minimal / None' : num <= 2 ? 'Low' : 'Noticeable'}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Scientific Reference Source Attribution *
            </label>
            <input
              type="text"
              required
              value={sourceReference}
              onChange={(e) => setSourceReference(e.target.value)}
              placeholder="e.g. CIR Compendium"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Caution Notes &amp; Specific Warnings
            </label>
            <textarea
              rows={3}
              value={cautionNotes}
              onChange={(e) => setCautionNotes(e.target.value)}
              placeholder="e.g. May dry skin at high concentration."
              className="w-full p-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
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
              {editingItem ? 'Save Record' : 'Create Record'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={itemToDelete !== null}
        onClose={() => setItemToDelete(null)}
        title="Confirm Removal"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#777A70] leading-relaxed">
            Are you sure you want to remove <strong>{itemToDelete?.name}</strong> from the ingredient reference database?
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setItemToDelete(null)}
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
