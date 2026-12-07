import React, { useState, useRef } from 'react';
import { 
  FlaskConical, 
  Upload, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  Sparkles, 
  BookmarkCheck
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ingredientService, productService } from '../services/api';
import { SuitabilityAnalysis, ParsedIngredientResult } from '../types';
import { DisclaimerNotice } from '../components/common/DisclaimerNotice';

export const ProductCheckerPage: React.FC = () => {
  const { currentUser } = useAuth();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [inputMode, setInputMode] = useState<'manual' | 'ocr'>('manual');
  const [productName, setProductName] = useState('');
  const [ingredientsText, setIngredientsText] = useState(
    'Aqua, Glycerin, Niacinamide, Sodium Hyaluronate, Ceramide NP, Phenoxyethanol'
  );
  
  // OCR Demo State
  const [ocrImage, setOcrImage] = useState<string | null>(null);
  const [isProcessingOcr, setIsProcessingOcr] = useState(false);

  // Analysis Result
  const [analysisResult, setAnalysisResult] = useState<SuitabilityAnalysis | null>(null);
  const [savedToShelf, setSavedToShelf] = useState(false);

  // Handle OCR simulation
  const handleOcrImageUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      setOcrImage(e.target?.result as string);
      setIsProcessingOcr(true);

      // Simulate OCR text parsing delay
      setTimeout(() => {
        setIsProcessingOcr(false);
        // Sample extracted text from common skincare label
        const extracted = 'Water, Centella Asiatica Extract, Glycerin, Ceramide NP, Squalane, Panthenol, Fragrance / Parfum';
        setIngredientsText(extracted);
        if (!productName) setProductName('Extracted Label Formula');
      }, 1400);
    };
    reader.readAsDataURL(file);
  };

  const handleRunSuitabilityCheck = () => {
    if (!ingredientsText.trim() || !currentUser) return;
    const result = ingredientService.checkSuitability(
      productName,
      ingredientsText,
      currentUser
    );
    setAnalysisResult(result);
    setSavedToShelf(false);
  };

  const handleSaveToMyProducts = () => {
    if (!analysisResult || !currentUser) return;

    productService.addProduct({
      userId: currentUser.id,
      name: productName.trim() || 'Checked Cosmetic Product',
      brand: 'Custom / Checked Formula',
      category: 'Treatment',
      ingredientsText: ingredientsText,
      status: 'Considering',
      notes: `Evaluated as ${analysisResult.category} for ${currentUser.skinType} skin.`,
      lastSuitabilityResult: analysisResult.category
    });

    setSavedToShelf(true);
  };

  // Sample quick presets for easy testing during demo viva
  const loadPreset = (presetName: string) => {
    if (presetName === 'gentle') {
      setProductName('Calming Moisture Cream');
      setIngredientsText('Aqua, Glycerin, Ceramide NP, Centella Asiatica Extract, Sodium Hyaluronate, Panthenol');
    } else if (presetName === 'active') {
      setProductName('Pore Clarifying BHA Toner');
      setIngredientsText('Water, Salicylic Acid, Butylene Glycol, Green Tea Extract, Sodium Hydroxide');
    } else if (presetName === 'fragrant') {
      setProductName('Luxury Perfumed Night Elixir');
      setIngredientsText('Water, Alcohol Denat, Isopropyl Myristate, Fragrance / Parfum, Limonene, Linalool');
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="pb-4 border-b border-[#E6E0D5]">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#A8B99F]/20 text-[#34483A] text-xs font-semibold mb-2 border border-[#A8B99F]/40">
          <FlaskConical className="w-3.5 h-3.5 text-[#748A70]" />
          <span>Cosmetic Product Suitability Checker</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#34483A]">
          Inspect Cosmetic Product Ingredients
        </h1>
        <p className="text-xs sm:text-sm text-[#777A70] mt-1 font-light">
          Check ingredients for your skin ({currentUser?.skinType || 'Combination'}).
        </p>
      </div>

      {/* Input Options Card */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-6">
        
        {/* Mode Tabs */}
        <div className="flex items-center justify-between pb-3 border-b border-[#E6E0D5]">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setInputMode('manual')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                inputMode === 'manual'
                  ? 'bg-[#34483A] text-white'
                  : 'bg-[#F7F4EC] text-[#29372D] hover:bg-[#F2EEE5]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              <span>Enter Text Manually</span>
            </button>

            <button
              type="button"
              onClick={() => setInputMode('ocr')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                inputMode === 'ocr'
                  ? 'bg-[#34483A] text-white'
                  : 'bg-[#F7F4EC] text-[#29372D] hover:bg-[#F2EEE5]'
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload Label Photo (OCR Scanner)</span>
            </button>
          </div>

          {/* Quick presets for viva testing */}
          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <span className="text-[#777A70] text-[11px]">Presets:</span>
            <button
              onClick={() => loadPreset('gentle')}
              className="px-2 py-0.5 rounded-md bg-[#F2EEE5] text-[11px] text-[#34483A] hover:bg-[#E9E2D6]"
            >
              Gentle
            </button>
            <button
              onClick={() => loadPreset('active')}
              className="px-2 py-0.5 rounded-md bg-[#F2EEE5] text-[11px] text-[#34483A] hover:bg-[#E9E2D6]"
            >
              Exfoliating
            </button>
            <button
              onClick={() => loadPreset('fragrant')}
              className="px-2 py-0.5 rounded-md bg-[#F2EEE5] text-[11px] text-[#34483A] hover:bg-[#E9E2D6]"
            >
              Sensitizing
            </button>
          </div>
        </div>

        {/* OCR Image Upload Flow */}
        {inputMode === 'ocr' && (
          <div className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] space-y-3">
            <input
              type="file"
              ref={fileInputRef}
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  handleOcrImageUpload(e.target.files[0]);
                }
              }}
            />

            {!ocrImage ? (
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-[#DCC9AE] rounded-2xl p-6 text-center cursor-pointer hover:bg-white transition-colors"
              >
                <Upload className="w-8 h-8 text-[#748A70] mx-auto mb-2" />
                <h4 className="text-xs font-bold text-[#34483A]">
                  Upload a label photo
                </h4>
                <p className="text-[11px] text-[#777A70] mt-1">
                  Text is extracted below. You can edit it.
                </p>
              </div>
            ) : (
              <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-[#E6E0D5]">
                <div className="flex items-center gap-3">
                  <img src={ocrImage} alt="Label" className="w-12 h-12 rounded-lg object-cover border" />
                  <div>
                    <div className="text-xs font-semibold text-[#34483A]">Label Photo Uploaded</div>
                    <div className="text-[10px] text-[#777A70]">
                      {isProcessingOcr ? 'Reading label...' : 'Done. Edit below if needed.'}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setOcrImage(null);
                    setIngredientsText('');
                  }}
                  className="text-xs text-rose-700 hover:underline"
                >
                  Remove
                </button>
              </div>
            )}
          </div>
        )}

        {/* Inputs Form */}
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#34483A] mb-1.5">
              Product Name (Optional)
            </label>
            <input
              type="text"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
              placeholder="e.g. CeraCare Barrier Defense Cream"
              className="w-full px-4 py-2.5 rounded-xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#34483A]">
                Ingredient List (Separated by commas)
              </label>
              <span className="text-[11px] text-[#777A70]">You can edit or correct names</span>
            </div>
            <textarea
              rows={4}
              value={ingredientsText}
              onChange={(e) => setIngredientsText(e.target.value)}
              placeholder="Aqua, Glycerin, Niacinamide, Sodium Hyaluronate..."
              className="w-full p-3.5 rounded-2xl bg-[#F7F4EC]/60 border border-[#E6E0D5] text-xs text-[#29372D] focus:outline-none focus:border-[#748A70] font-mono leading-relaxed"
            />
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <span className="text-[11px] text-[#777A70]">
              Profile: <strong>{currentUser?.skinType}</strong> • Sensitivities: {currentUser?.sensitivities.join(', ') || 'None'}
            </span>
            <button
              type="button"
              onClick={handleRunSuitabilityCheck}
              className="w-full sm:w-auto px-7 py-3 rounded-full bg-[#34483A] text-white text-xs font-bold hover:bg-[#29372D] shadow-sm transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-[#DCC9AE]" />
              <span>Evaluate Suitability</span>
            </button>
          </div>
        </div>

      </div>

      {/* Analysis Results Display */}
      {analysisResult && (
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#E6E0D5] shadow-xs space-y-6 animate-in fade-in duration-300">
          
          {/* Result Outcome Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[#E6E0D5]">
            <div>
              <span className="text-[10px] uppercase font-bold text-[#748A70] tracking-wider">
                Suitability Evaluation
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-[#34483A] mt-0.5">
                {analysisResult.productName}
              </h2>
            </div>

            {/* Suitability Badge with explicit color and text */}
            <div className="flex items-center gap-3">
              <span
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border ${
                  analysisResult.category === 'Recommended'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : analysisResult.category === 'Use with Caution'
                    ? 'bg-amber-50 text-amber-800 border-amber-300'
                    : 'bg-rose-50 text-rose-800 border-rose-300'
                }`}
              >
                {analysisResult.category === 'Recommended' && <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
                {analysisResult.category === 'Use with Caution' && <AlertTriangle className="w-4 h-4 text-amber-600" />}
                {analysisResult.category === 'Not Recommended' && <XCircle className="w-4 h-4 text-rose-600" />}
                <span>Category: {analysisResult.category}</span>
              </span>

              <button
                type="button"
                onClick={handleSaveToMyProducts}
                className="px-4 py-2 rounded-full border border-[#DCC9AE] text-xs font-semibold text-[#34483A] bg-[#F7F4EC] hover:bg-[#E9E2D6] transition-colors flex items-center gap-1.5"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-[#748A70]" />
                <span>{savedToShelf ? 'Saved in Shelf!' : 'Save to My Products'}</span>
              </button>
            </div>
          </div>

          {/* Explanation Summary */}
          <div className="p-4 rounded-2xl bg-[#F7F4EC] border border-[#E6E0D5] text-xs text-[#29372D] leading-relaxed">
            <h4 className="font-bold text-[#34483A] mb-1">Summary:</h4>
            <p>{analysisResult.summaryExplanation}</p>
          </div>

          {/* Pros & Cautions Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-2">
              <h4 className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                Good Matches:
              </h4>
              <ul className="text-xs text-emerald-950 space-y-1 pl-4 list-disc">
                {analysisResult.prosList.map((pro: string, idx: number) => (
                  <li key={idx}>{pro}</li>
                ))}
              </ul>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
              <h4 className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4 text-amber-700" />
                Cautions:
              </h4>
              {analysisResult.cautionList.length > 0 ? (
                <ul className="text-xs text-amber-950 space-y-1 pl-4 list-disc">
                  {analysisResult.cautionList.map((c: string, idx: number) => (
                    <li key={idx}>{c}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-amber-900/80 pl-1">
                  No flags for your skin.
                </p>
              )}
            </div>
          </div>

          {/* Recognized Ingredients Table */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold text-[#34483A] uppercase tracking-wider">
                Recognized Ingredients in Reference Library ({analysisResult.matchingIngredients.filter((m: ParsedIngredientResult) => m.isRecognized).length})
              </h4>
              <span className="text-[11px] text-[#777A70]">CIR &amp; Cosmetic Monograph References</span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-[#E6E0D5]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F2EEE5] text-[#34483A] border-b border-[#E6E0D5]">
                  <tr>
                    <th className="py-2.5 px-3.5 font-semibold">Ingredient</th>
                    <th className="py-2.5 px-3.5 font-semibold">Common Purpose</th>
                    <th className="py-2.5 px-3.5 font-semibold">Comedogenic / Irritancy</th>
                    <th className="py-2.5 px-3.5 font-semibold">Assessment Note</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E6E0D5] bg-white">
                  {analysisResult.matchingIngredients
                    .filter((item: ParsedIngredientResult) => item.isRecognized)
                    .map((item: ParsedIngredientResult, idx: number) => {
                      const ref = item.matchedReference;
                      return (
                        <tr key={idx} className="hover:bg-[#F7F4EC]/40">
                          <td className="py-2.5 px-3.5 font-medium text-[#34483A]">
                            {item.rawName}
                          </td>
                          <td className="py-2.5 px-3.5 text-[#777A70]">
                            {ref?.commonPurpose || 'Emollient / Texture additive'}
                          </td>
                          <td className="py-2.5 px-3.5">
                            <span className="text-[11px] font-medium text-[#748A70]">
                              C: {ref?.comedogenicRating ?? 0}/5 • I: {ref?.irritancyRating ?? 0}/5
                            </span>
                          </td>
                          <td className="py-2.5 px-3.5">
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              item.flagType === 'warning'
                                ? 'bg-rose-100 text-rose-800'
                                : item.flagType === 'caution'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-emerald-100 text-emerald-800'
                            }`}>
                              {item.reason || 'Gentle'}
                            </span>
                          </td>
                        </tr>
                      );
                    })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Unrecognized Ingredients Notice */}
          {analysisResult.unrecognizedIngredients.length > 0 && (
            <div className="p-4 rounded-2xl bg-[#F2EEE5]/60 border border-[#E6E0D5] text-xs space-y-1">
              <span className="font-semibold text-[#34483A]">Unrecognized Ingredient Tokens:</span>
              <p className="text-[11px] text-[#777A70]">
                {analysisResult.unrecognizedIngredients.join(', ')}
              </p>
              <p className="text-[10px] text-[#777A70] italic">
                * Not in our database. No flags raised.
              </p>
            </div>
          )}

        </div>
      )}

      <DisclaimerNotice />
    </div>
  );
};
