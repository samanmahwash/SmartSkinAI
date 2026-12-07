import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Layers, 
  Plus, 
  Search, 
  Filter, 
  Trash2, 
  Edit3, 
  FlaskConical, 
  Sparkles, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Check, 
  X,
  Calendar,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { productService, ingredientService } from '../services/api';
import { UserProduct, ProductStatus, SuitabilityCategory } from '../types';
import { Modal } from '../components/common/Modal';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const MyProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [products, setProducts] = useState<UserProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | ProductStatus>('All');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<UserProduct | null>(null);

  // Form Fields
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [category, setCategory] = useState<UserProduct['category']>('Cleanser');
  const [status, setStatus] = useState<ProductStatus>('Using');
  const [ingredientsText, setIngredientsText] = useState('');
  const [notes, setNotes] = useState('');

  // Delete confirmation modal state
  const [productToDelete, setProductToDelete] = useState<UserProduct | null>(null);

  useEffect(() => {
    loadProducts();
  }, []);

  const loadProducts = () => {
    setProducts(productService.getAllProducts());
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setName('');
    setBrand('');
    setCategory('Cleanser');
    setStatus('Using');
    setIngredientsText('');
    setNotes('');
    setIsModalOpen(true);
  };

  const openEditModal = (product: UserProduct) => {
    setEditingProduct(product);
    setName(product.name);
    setBrand(product.brand);
    setCategory(product.category);
    setStatus(product.status);
    setIngredientsText(product.ingredientsText);
    setNotes(product.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !currentUser) return;

    let suitabilityOutcome: SuitabilityCategory | undefined = undefined;
    if (ingredientsText.trim()) {
      const evaluation = ingredientService.checkSuitability(name, ingredientsText, currentUser);
      suitabilityOutcome = evaluation.category;
    }

    if (editingProduct) {
      productService.updateProduct(editingProduct.id, {
        name: name.trim(),
        brand: brand.trim() || 'Unspecified Brand',
        category,
        status,
        ingredientsText,
        notes,
        lastSuitabilityResult: suitabilityOutcome || editingProduct.lastSuitabilityResult
      });
    } else {
      productService.addProduct({
        userId: currentUser.id,
        name: name.trim(),
        brand: brand.trim() || 'Unspecified Brand',
        category,
        status,
        ingredientsText,
        notes,
        lastSuitabilityResult: suitabilityOutcome
      });
    }

    setIsModalOpen(false);
    loadProducts();
  };

  const confirmDelete = () => {
    if (productToDelete) {
      productService.deleteProduct(productToDelete.id);
      setProductToDelete(null);
      loadProducts();
    }
  };

  const checkProductInSuitabilityTool = (product: UserProduct) => {
    navigate('/checker');
  };

  // Filter products
  const filteredProducts = products.filter((p) => {
    const matchesSearch = 
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.brand.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'All' || p.status === statusFilter;
    const matchesCategory = categoryFilter === 'All' || p.category === categoryFilter;
    return matchesSearch && matchesStatus && matchesCategory;
  });

  const categoriesList = ['All', 'Cleanser', 'Moisturizer', 'Sunscreen', 'Serum', 'Toner', 'Exfoliant', 'Treatment'];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-[#E6E0D5] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
            <Layers className="w-3.5 h-3.5 text-[#748A70]" />
            <span>Virtual Skincare Shelf</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
            My Skincare Routine &amp; Shelf
          </h1>
          <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
            Your skincare products.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#34483A] text-white text-xs font-semibold hover:bg-[#29372D] transition-colors shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4 text-[#DCC9AE]" />
          <span>Add Product to Shelf</span>
        </button>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white rounded-3xl p-4 sm:p-5 border border-[#E6E0D5] shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-[#777A70] absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by product or brand..."
            className="w-full pl-10 pr-4 py-2 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
          />
        </div>

        {/* Status Filters */}
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <span className="text-[11px] text-[#777A70] font-medium mr-1">Status:</span>
          {(['All', 'Using', 'Considering', 'Discontinued'] as const).map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                statusFilter === s
                  ? 'bg-[#34483A] text-white'
                  : 'bg-[#F2EEE5] text-[#29372D] hover:bg-[#E9E2D6]'
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        {/* Category Dropdown */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <span className="text-[11px] text-[#777A70] font-medium">Category:</span>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs font-medium text-[#29372D] focus:outline-none focus:border-[#748A70]"
          >
            {categoriesList.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>

      </div>

      {/* Products Grid */}
      {filteredProducts.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-[#E6E0D5] shadow-xs space-y-3">
          <Layers className="w-10 h-10 text-[#748A70] mx-auto mb-2" />
          <h3 className="font-serif text-lg font-bold text-[#34483A]">
            No Products Found
          </h3>
          <p className="text-xs text-[#777A70] max-w-sm mx-auto">
            {products.length === 0 
              ? 'No products yet.'
              : 'No matching products.'}
          </p>
          <button
            type="button"
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-[#34483A] text-white text-xs font-semibold mt-2"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Your First Product</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProducts.map((prod) => (
            <div
              key={prod.id}
              className="bg-white rounded-3xl p-6 border border-[#E6E0D5] shadow-xs hover:border-[#A8B99F] transition-all flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                {/* Status + Category Tag */}
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                    prod.status === 'Using'
                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      : prod.status === 'Considering'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-stone-100 text-stone-700 border border-stone-200'
                  }`}>
                    {prod.status}
                  </span>
                  <span className="text-[11px] text-[#777A70] bg-[#F7F4EC] px-2.5 py-0.5 rounded-full border border-[#E6E0D5]">
                    {prod.category}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-base font-bold text-[#34483A]">
                    {prod.name}
                  </h3>
                  <div className="text-xs text-[#777A70] font-medium">{prod.brand}</div>
                </div>

                {prod.notes && (
                  <p className="text-xs text-[#777A70] bg-[#F7F4EC] p-3 rounded-xl border border-[#E6E0D5] leading-relaxed line-clamp-2">
                    {prod.notes}
                  </p>
                )}

                {/* Suitability Result Badge */}
                {prod.lastSuitabilityResult && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-[11px] text-[#777A70]">Profile check:</span>
                    <span className={`font-semibold text-[11px] px-2 py-0.5 rounded-md ${
                      prod.lastSuitabilityResult === 'Recommended'
                        ? 'text-emerald-800 bg-emerald-50'
                        : prod.lastSuitabilityResult === 'Use with Caution'
                        ? 'text-amber-800 bg-amber-50'
                        : 'text-rose-800 bg-rose-50'
                    }`}>
                      {prod.lastSuitabilityResult}
                    </span>
                  </div>
                )}
              </div>

              {/* Bottom Actions */}
              <div className="pt-3 border-t border-[#E6E0D5] flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => checkProductInSuitabilityTool(prod)}
                  className="font-semibold text-[#748A70] hover:text-[#34483A] flex items-center gap-1"
                >
                  <FlaskConical className="w-3.5 h-3.5" />
                  <span>Check Ingredients</span>
                </button>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(prod)}
                    className="p-1.5 rounded-lg text-[#777A70] hover:text-[#34483A] hover:bg-[#F2EEE5]"
                    title="Edit Product"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setProductToDelete(prod)}
                    className="p-1.5 rounded-lg text-[#777A70] hover:text-rose-700 hover:bg-rose-50"
                    title="Remove from Shelf"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Skincare Product' : 'Add Product to Skincare Shelf'}
        subtitle="Catalog cosmetic products and test ingredient compatibility"
      >
        <form onSubmit={handleSaveProduct} className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Product Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Barrier Defense Calming Cream"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#34483A] mb-1">
                Brand / Laboratory
              </label>
              <input
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="e.g. DermaSoothe"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
              />
            </div>

            <div>
              <label className="block font-semibold text-[#34483A] mb-1">
                Product Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
              >
                {['Cleanser', 'Moisturizer', 'Sunscreen', 'Serum', 'Toner', 'Exfoliant', 'Mask', 'Treatment', 'Other'].map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Routine Status
            </label>
            <div className="flex gap-2">
              {(['Using', 'Considering', 'Discontinued'] as ProductStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border text-center transition-colors ${
                    status === s
                      ? 'bg-[#34483A] text-white border-[#34483A]'
                      : 'bg-[#F7F4EC] text-[#29372D] border-[#E6E0D5]'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Ingredients List (Comma-separated)
            </label>
            <textarea
              rows={3}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder="Aqua, Glycerin, Ceramide NP, Centella Asiatica Extract..."
              className="w-full p-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70] font-mono text-[11px]"
            />
          </div>

          <div>
            <label className="block font-semibold text-[#34483A] mb-1">
              Personal Usage Notes (Optional)
            </label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="e.g. Applied at night; lightweight finish."
              className="w-full p-3 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E6E0D5]">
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
              {editingProduct ? 'Save Changes' : 'Add to Shelf'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={productToDelete !== null}
        onClose={() => setProductToDelete(null)}
        title="Confirm Product Removal"
        maxWidth="sm"
      >
        <div className="space-y-4 text-xs">
          <p className="text-[#777A70] leading-relaxed">
            Are you sure you want to remove <strong>{productToDelete?.name}</strong> from your skincare shelf?
          </p>
          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setProductToDelete(null)}
              className="px-4 py-2 rounded-xl font-semibold text-[#777A70] hover:bg-[#F2EEE5]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDelete}
              className="px-5 py-2 rounded-xl font-semibold bg-rose-700 text-white hover:bg-rose-800"
            >
              Remove
            </button>
          </div>
        </div>
      </Modal>

      <DisclaimerNotice />
    </div>
  );
};
