import { 
  UserProfile, 
  AnalysisRecord, 
  IngredientReference, 
  UserProduct, 
  SkincareTip, 
  SuitabilityAnalysis,
  ParsedIngredientResult,
  SuitabilityCategory
} from '../types';

// ==========================================
// 1. Initial Demonstration Users
// ==========================================
export const INITIAL_USER: UserProfile = {
  id: 'usr_001',
  name: 'Sara Ahmed',
  email: 'sara@example.com',
  role: 'user',
  ageRange: '20-25',
  skinType: 'Combination',
  sensitivityLevel: 'Sensitive',
  concerns: ['Acne or pimples', 'Redness', 'Uneven texture'],
  skincareGoals: ['Blemish & Acne Care', 'Skin Barrier Repair', 'Excess Oil Control'],
  routineSteps: ['Gentle Cleanser', 'Daily Moisturizer', 'Broad-Spectrum Sunscreen (SPF)'],
  sensitivities: ['Artificial Fragrance', 'High Alcohol Denat'],
  preferences: ['Fragrance-free', 'Alcohol-free'],
  notificationsEnabled: true,
  onboardingCompleted: true,
  createdAt: '2026-09-10',
};

export const INITIAL_ADMIN: UserProfile = {
  id: 'usr_admin',
  name: 'System Administrator',
  email: 'admin@smartskin.ai',
  role: 'admin',
  ageRange: '26-35',
  skinType: 'Normal',
  sensitivityLevel: 'Not sensitive',
  concerns: ['No major concern'],
  skincareGoals: ['Skin Barrier Repair', 'Deep Hydration'],
  routineSteps: ['Gentle Cleanser', 'Daily Moisturizer', 'Broad-Spectrum Sunscreen (SPF)'],
  sensitivities: [],
  preferences: [],
  notificationsEnabled: true,
  onboardingCompleted: true,
  createdAt: '2026-08-01',
};

export const DEMO_USERS_LIST: UserProfile[] = [
  INITIAL_USER,
  INITIAL_ADMIN,
  {
    id: 'usr_002',
    name: 'Hamza Khan',
    email: 'hamza.k@example.com',
    role: 'user',
    ageRange: '20-25',
    skinType: 'Oily',
    sensitivityLevel: 'Not sensitive',
    concerns: ['Oiliness', 'Blackheads'],
    skincareGoals: ['Excess Oil Control', 'Blemish & Acne Care'],
    routineSteps: ['Gentle Cleanser', 'Broad-Spectrum Sunscreen (SPF)'],
    sensitivities: ['Coconut Oil'],
    preferences: ['Non-comedogenic'],
    notificationsEnabled: false,
    onboardingCompleted: true,
    createdAt: '2026-09-15',
  },
  {
    id: 'usr_003',
    name: 'Ayesha Malik',
    email: 'ayesha.m@example.com',
    role: 'user',
    ageRange: '26-35',
    skinType: 'Dry',
    sensitivityLevel: 'Sensitive',
    concerns: ['Dryness', 'Dark spots or uneven-looking pigmentation'],
    skincareGoals: ['Deep Hydration', 'Even-Looking Tone'],
    routineSteps: ['Gentle Cleanser', 'Daily Moisturizer', 'Broad-Spectrum Sunscreen (SPF)'],
    sensitivities: ['Sodium Lauryl Sulfate'],
    preferences: ['Fragrance-free'],
    notificationsEnabled: true,
    onboardingCompleted: true,
    createdAt: '2026-09-22',
  },
  {
    id: 'usr_004',
    name: 'Zainab Fatima',
    email: 'zainab@example.com',
    role: 'user',
    ageRange: '18-20',
    skinType: 'Sensitive',
    sensitivityLevel: 'Sensitive',
    concerns: ['Redness'],
    skincareGoals: ['Skin Barrier Repair'],
    routineSteps: ['Gentle Cleanser'],
    sensitivities: ['Essential Oils', 'Fragrance'],
    preferences: ['Fragrance-free', 'Essential oil-free'],
    notificationsEnabled: true,
    onboardingCompleted: false,
    createdAt: '2026-10-02',
  }
];

// ==========================================
// 2. Ingredient Reference Database
// ==========================================
export const INITIAL_INGREDIENTS: IngredientReference[] = [
  {
    id: 'ing_01',
    name: 'Niacinamide (Vitamin B3)',
    commonPurpose: 'Antioxidant, sebum balance',
    comedogenicRating: 0,
    irritancyRating: 0,
    cautionNotes: 'Well tolerated; may sting above 10%',
    benefits: ['Supports barrier', 'Balances oil', 'Evens tone'],
    suitableForSkinTypes: ['Oily', 'Combination', 'Normal', 'Dry', 'Sensitive'],
    cautionForSkinTypes: [],
    sourceReference: 'Cosmetic Ingredient Review (CIR) Expert Panel, Journal of Cosmetic Dermatology',
    lastUpdated: '2026-05-12'
  },
  {
    id: 'ing_02',
    name: 'Hyaluronic Acid (Sodium Hyaluronate)',
    commonPurpose: 'Humectant, binds water',
    comedogenicRating: 0,
    irritancyRating: 0,
    cautionNotes: 'Very mild; pair with moisturizer in dry air',
    benefits: ['Deep hydration', 'Plumps skin', 'Non-comedogenic'],
    suitableForSkinTypes: ['Dry', 'Normal', 'Combination', 'Oily', 'Sensitive'],
    cautionForSkinTypes: [],
    sourceReference: 'International Journal of Biological Macromolecules; CIR Compendium',
    lastUpdated: '2026-04-20'
  },
  {
    id: 'ing_03',
    name: 'Salicylic Acid (Beta Hydroxy Acid - BHA)',
    commonPurpose: 'BHA exfoliant, clears pores',
    comedogenicRating: 0,
    irritancyRating: 2,
    cautionNotes: 'Overuse may dry or sting; avoid broken skin',
    benefits: ['Exfoliates pores', 'Reduces blackheads', 'Smooths texture'],
    suitableForSkinTypes: ['Oily', 'Combination'],
    cautionForSkinTypes: ['Dry', 'Sensitive'],
    sourceReference: 'FDA Cosmetics & Dermatology OTC Monograph 21 CFR Part 333',
    lastUpdated: '2026-06-01'
  },
  {
    id: 'ing_04',
    name: 'Ceramide NP',
    commonPurpose: 'Barrier-reinforcing lipid',
    comedogenicRating: 0,
    irritancyRating: 0,
    cautionNotes: 'Skin-identical; very well tolerated',
    benefits: ['Reduces water loss', 'Soothes barrier', 'Comforts dry skin'],
    suitableForSkinTypes: ['Dry', 'Sensitive', 'Normal', 'Combination'],
    cautionForSkinTypes: [],
    sourceReference: 'Journal of Investigative Dermatology, Clinical & Experimental Dermatology',
    lastUpdated: '2026-03-15'
  },
  {
    id: 'ing_05',
    name: 'Centella Asiatica Extract (Cica)',
    commonPurpose: 'Botanical soothing agent',
    comedogenicRating: 0,
    irritancyRating: 0,
    cautionNotes: 'Gentle; rare botanical sensitivity',
    benefits: ['Calms visible redness', 'Provides antioxidant support', 'Aids skin recovery'],
    suitableForSkinTypes: ['Sensitive', 'Combination', 'Dry', 'Oily', 'Normal'],
    cautionForSkinTypes: [],
    sourceReference: 'Phytomedicine Journal; CIR Botanical Review',
    lastUpdated: '2026-05-30'
  },
  {
    id: 'ing_06',
    name: 'Zinc Oxide',
    commonPurpose: 'Mineral UV filter',
    comedogenicRating: 1,
    irritancyRating: 0,
    cautionNotes: 'Non-irritating; may leave white cast',
    benefits: ['UVA/UVB protection', 'Calms irritation', 'Photostable'],
    suitableForSkinTypes: ['Sensitive', 'Normal', 'Combination', 'Oily', 'Dry'],
    cautionForSkinTypes: [],
    sourceReference: 'FDA Final Sunscreen Monograph; CIR Safety Assessment',
    lastUpdated: '2026-07-10'
  },
  {
    id: 'ing_07',
    name: 'Fragrance / Parfum',
    commonPurpose: 'Scent additive',
    comedogenicRating: 0,
    irritancyRating: 4,
    cautionNotes: 'Common irritant and allergen',
    benefits: ['Sensory cosmetic appeal'],
    suitableForSkinTypes: ['Normal'],
    cautionForSkinTypes: ['Sensitive', 'Dry'],
    sourceReference: 'EU Scientific Committee on Consumer Safety (SCCS) Allergen Guidelines',
    lastUpdated: '2026-02-14'
  },
  {
    id: 'ing_08',
    name: 'Alcohol Denat (Denatured Alcohol)',
    commonPurpose: 'Solvent, drying agent',
    comedogenicRating: 0,
    irritancyRating: 3,
    cautionNotes: 'May dry skin or disrupt barrier',
    benefits: ['Imparts quick-drying, weightless matte finish'],
    suitableForSkinTypes: ['Oily'],
    cautionForSkinTypes: ['Dry', 'Sensitive'],
    sourceReference: 'Contact Dermatitis Journal; CIR Cosmetic Solvent Report',
    lastUpdated: '2026-03-08'
  },
  {
    id: 'ing_09',
    name: 'Glycerin',
    commonPurpose: 'Humectant',
    comedogenicRating: 0,
    irritancyRating: 0,
    cautionNotes: 'Non-comedogenic, non-irritating',
    benefits: ['Long-lasting hydration', 'Supports barrier', 'Improves glide'],
    suitableForSkinTypes: ['Dry', 'Sensitive', 'Normal', 'Combination', 'Oily'],
    cautionForSkinTypes: [],
    sourceReference: 'CIR Safety Assessment of Glycerin & Related Polyols',
    lastUpdated: '2026-01-20'
  },
  {
    id: 'ing_10',
    name: 'Retinol (Vitamin A)',
    commonPurpose: 'Cell-turnover active',
    comedogenicRating: 0,
    irritancyRating: 4,
    cautionNotes: 'Introduce slowly; may flake; use SPF',
    benefits: ['Refines texture', 'Softens fine lines', 'Unclogs pores'],
    suitableForSkinTypes: ['Normal', 'Oily', 'Combination'],
    cautionForSkinTypes: ['Sensitive', 'Dry'],
    sourceReference: 'Journal of the American Academy of Dermatology (JAAD)',
    lastUpdated: '2026-08-01'
  },
  {
    id: 'ing_11',
    name: 'Isopropyl Myristate',
    commonPurpose: 'Silky emollient ester',
    comedogenicRating: 5,
    irritancyRating: 2,
    cautionNotes: 'Comedogenic; may clog pores',
    benefits: ['Silky cosmetic feel and rapid absorption'],
    suitableForSkinTypes: ['Dry'],
    cautionForSkinTypes: ['Oily', 'Combination'],
    sourceReference: 'Journal of Society of Cosmetic Chemists (Kligman Comedogenicity Scales)',
    lastUpdated: '2026-01-11'
  },
  {
    id: 'ing_12',
    name: 'Sodium Lauryl Sulfate (SLS)',
    commonPurpose: 'Strong foaming cleanser',
    comedogenicRating: 0,
    irritancyRating: 4,
    cautionNotes: 'Strips lipids; may sting',
    benefits: ['High lather and cleansing power'],
    suitableForSkinTypes: [],
    cautionForSkinTypes: ['Dry', 'Sensitive', 'Combination'],
    sourceReference: 'Toxicological Review & Contact Dermatitis Literature',
    lastUpdated: '2026-04-18'
  }
];

// ==========================================
// 3. Demo Skin Analysis History Records
// ==========================================
export const INITIAL_ANALYSIS_RECORDS: AnalysisRecord[] = [
  {
    id: 'rec_002',
    userId: 'usr_001',
    date: '2026-10-12',
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=600&q=80',
    skinTypeDetected: 'Combination',
    overallSummary: 'T-zone shine · Balanced cheeks · Mild right-cheek redness',
    zoneInsights: [
      {
        zone: 'Forehead',
        observation: 'Mild shine, light congestion',
        visibleAttribute: 'Slight oil',
        oilinessLevel: 'Elevated',
        poreAppearance: 'Visible',
        rednessLevel: 'None'
      },
      {
        zone: 'Nose',
        observation: 'Visible pores, moderate shine',
        visibleAttribute: 'Mild sebum',
        oilinessLevel: 'Elevated',
        poreAppearance: 'Prominent',
        rednessLevel: 'Mild'
      },
      {
        zone: 'Left Cheek',
        observation: 'Hydrated, smooth',
        visibleAttribute: 'Balanced',
        oilinessLevel: 'Moderate',
        poreAppearance: 'Refined',
        rednessLevel: 'None'
      },
      {
        zone: 'Right Cheek',
        observation: 'Minor pinkness',
        visibleAttribute: 'Faint redness',
        oilinessLevel: 'Moderate',
        poreAppearance: 'Refined',
        rednessLevel: 'Mild'
      },
      {
        zone: 'Chin',
        observation: 'Small blemish trace',
        visibleAttribute: 'Minor mark',
        oilinessLevel: 'Moderate',
        poreAppearance: 'Visible',
        rednessLevel: 'Mild'
      }
    ],
    detectedConcerns: [
      {
        id: 'c_01',
        name: 'T-Zone Oiliness',
        facialZone: 'Forehead',
        severity: 'Moderate',
        explanation: 'Sheen on forehead and nose',
        generalSkincareTip: 'Gentle gel cleanser, light hydration'
      },
      {
        id: 'c_02',
        name: 'Mild Cheek Redness',
        facialZone: 'Right Cheek',
        severity: 'Mild',
        explanation: 'Faint flush on cheek',
        generalSkincareTip: 'Centella, Panthenol, Ceramides'
      }
    ],
    isDemoRecord: true
  },
  {
    id: 'rec_001',
    userId: 'usr_001',
    date: '2026-09-18',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
    skinTypeDetected: 'Combination',
    overallSummary: 'T-zone shine · Redness on both cheeks',
    zoneInsights: [
      {
        zone: 'Forehead',
        observation: 'Noticeable sheen, minor texture',
        visibleAttribute: 'High oil',
        oilinessLevel: 'Elevated',
        poreAppearance: 'Prominent',
        rednessLevel: 'Mild'
      },
      {
        zone: 'Nose',
        observation: 'Enlarged pores, shine',
        visibleAttribute: 'Sebum accumulation',
        oilinessLevel: 'Elevated',
        poreAppearance: 'Prominent',
        rednessLevel: 'Mild'
      },
      {
        zone: 'Left Cheek',
        observation: 'Pink flush, slight dryness',
        visibleAttribute: 'Mild redness',
        oilinessLevel: 'Low',
        poreAppearance: 'Refined',
        rednessLevel: 'Noticeable'
      },
      {
        zone: 'Right Cheek',
        observation: 'Redness, rough patches',
        visibleAttribute: 'Uneven texture, redness',
        oilinessLevel: 'Low',
        poreAppearance: 'Refined',
        rednessLevel: 'Noticeable'
      },
      {
        zone: 'Chin',
        observation: 'Two blemishes, moderate shine',
        visibleAttribute: 'Congestion',
        oilinessLevel: 'Elevated',
        poreAppearance: 'Prominent',
        rednessLevel: 'Noticeable'
      }
    ],
    detectedConcerns: [
      {
        id: 'c_03',
        name: 'Cheek Surface Redness',
        facialZone: 'Left Cheek',
        severity: 'Moderate',
        explanation: 'Redness across both cheeks',
        generalSkincareTip: 'Avoid harsh scrubs and fragrance'
      },
      {
        id: 'c_04',
        name: 'Chin Congestion',
        facialZone: 'Chin',
        severity: 'Moderate',
        explanation: 'Small blemishes along chin',
        generalSkincareTip: 'Gentle BHA spot care (1-2%)'
      }
    ],
    isDemoRecord: true
  }
];

// ==========================================
// 4. Initial Virtual Shelf Skincare Products
// ==========================================
export const INITIAL_PRODUCTS: UserProduct[] = [
  {
    id: 'prod_01',
    userId: 'usr_001',
    name: 'Gentle Foaming Hydrating Cleanser',
    brand: 'CeraCare Laboratories',
    category: 'Cleanser',
    ingredientsText: 'Aqua, Glycerin, Ceramide NP, Sodium Hyaluronate, Niacinamide, Cocamidopropyl Betaine',
    notes: 'Gentle AM cleanser',
    status: 'Using',
    dateAdded: '2026-09-12',
    lastSuitabilityResult: 'Recommended'
  },
  {
    id: 'prod_02',
    userId: 'usr_001',
    name: 'Barrier Defense Calming Cream',
    brand: 'DermaSoothe',
    category: 'Moisturizer',
    ingredientsText: 'Water, Centella Asiatica Extract, Glycerin, Ceramide NP, Squalane, Panthenol',
    notes: 'Soothing night cream',
    status: 'Using',
    dateAdded: '2026-09-15',
    lastSuitabilityResult: 'Recommended'
  },
  {
    id: 'prod_03',
    userId: 'usr_001',
    name: 'Mineral Sheer Fluid SPF 50',
    brand: 'SunElegance',
    category: 'Sunscreen',
    ingredientsText: 'Zinc Oxide, Titanium Dioxide, Water, Cyclopentasiloxane, Glycerin, Niacinamide',
    notes: 'Daily mineral SPF',
    status: 'Using',
    dateAdded: '2026-09-20',
    lastSuitabilityResult: 'Recommended'
  },
  {
    id: 'prod_04',
    userId: 'usr_001',
    name: 'Clarifying BHA Pore Refining Liquid',
    brand: 'AcuPure',
    category: 'Exfoliant',
    ingredientsText: 'Water, Salicylic Acid, Butylene Glycol, Green Tea Extract, Sodium Hydroxide',
    notes: '2 nights/week, T-zone only',
    status: 'Considering',
    dateAdded: '2026-10-01',
    lastSuitabilityResult: 'Use with Caution'
  },
  {
    id: 'prod_05',
    userId: 'usr_001',
    name: 'Fragrant Luxury Glow Serum',
    brand: 'VelvetGlow Paris',
    category: 'Serum',
    ingredientsText: 'Water, Alcohol Denat, Isopropyl Myristate, Fragrance / Parfum, Limonene, Linalool',
    notes: 'Fragrance + alcohol caused tingling',
    status: 'Discontinued',
    dateAdded: '2026-08-25',
    lastSuitabilityResult: 'Not Recommended'
  }
];

// ==========================================
// 5. Daily Skincare Tips and Responsible Guidance
// ==========================================
export const INITIAL_TIPS: SkincareTip[] = [
  {
    id: 'tip_01',
    title: 'Morning Sunscreen Consistency',
    category: 'Sunscreen reminders',
    content: 'UV passes through clouds and glass. Wear SPF 30+ daily.',
    practicalTip: 'Two finger-lengths for face and neck.',
    isRead: false,
    isBookmarked: true
  },
  {
    id: 'tip_02',
    title: 'The Golden Rule of Patch Testing',
    category: 'Patch testing',
    content: 'New products can trigger reactions.',
    practicalTip: 'Test on inner forearm for 48 hours.',
    isRead: true,
    isBookmarked: false
  },
  {
    id: 'tip_03',
    title: 'Avoid the "Squeaky Clean" Illusion',
    category: 'Gentle cleansing',
    content: 'Tight, squeaky skin means a stripped barrier.',
    practicalTip: 'Use lukewarm water and a sulfate-free cleanser.',
    isRead: false,
    isBookmarked: true
  },
  {
    id: 'tip_04',
    title: 'Seal Moisture on Damp Skin',
    category: 'Moisturizing',
    content: 'Humectants work best on damp skin.',
    practicalTip: 'Pat dry, then moisturize right away.',
    isRead: false,
    isBookmarked: false
  },
  {
    id: 'tip_05',
    title: 'Decoding Synthetic Fragrances in Skincare',
    category: 'Ingredient awareness',
    content: 'Fragrance is a top cause of contact irritation.',
    practicalTip: 'Check for fragrance, limonene, linalool.',
    isRead: false,
    isBookmarked: false
  },
  {
    id: 'tip_06',
    title: 'One Active at a Time',
    category: 'Product usage reminders',
    content: 'Layering actives can overwhelm skin.',
    practicalTip: 'Alternate actives on different days.',
    isRead: true,
    isBookmarked: false
  },
  {
    id: 'tip_07',
    title: 'Consistent Sleep and Pillowcase Hygiene',
    category: 'General skincare habits',
    content: 'Bedding transfers oil and residue to skin.',
    practicalTip: 'Change pillowcases weekly.',
    isRead: false,
    isBookmarked: false
  }
];

// ==========================================
// 6. Suitability Checker Engine (Transparent Rules)
// ==========================================
export function evaluateProductSuitability(
  productName: string,
  rawIngredientsText: string,
  userProfile: UserProfile,
  referenceDb: IngredientReference[] = INITIAL_INGREDIENTS
): SuitabilityAnalysis {
  // 1. Split raw text by commas or semicolons
  const rawList = rawIngredientsText
    .split(/[,;\n]/)
    .map(i => i.trim())
    .filter(i => i.length > 0);

  const parsedResults: ParsedIngredientResult[] = [];
  const unrecognized: string[] = [];
  const pros: string[] = [];
  const cautions: string[] = [];

  let cautionCount = 0;
  let warningCount = 0;

  for (const item of rawList) {
    const cleanItem = item.toLowerCase();

    // Match against reference DB
    const matched = referenceDb.find(ref => {
      const refName = ref.name.toLowerCase();
      return cleanItem.includes(refName) || 
             refName.includes(cleanItem) ||
             (refName.includes('(') && cleanItem.includes(refName.split('(')[0].trim().toLowerCase()));
    });

    if (matched) {
      let flag: 'safe' | 'caution' | 'warning' = 'safe';
      let reason = matched.commonPurpose;

      // Check against user reported sensitivities
      const matchesSensitivity = userProfile.sensitivities.some(sens => 
        matched.name.toLowerCase().includes(sens.toLowerCase()) ||
        sens.toLowerCase().includes(matched.name.toLowerCase())
      );

      if (matchesSensitivity) {
        flag = 'warning';
        reason = `Your listed sensitivity`;
        cautions.push(`${matched.name}: on your avoid list`);
        warningCount += 2;
      } 
      // Check comedogenic rating if user has Oily or Combination skin
      else if ((userProfile.skinType === 'Oily' || userProfile.skinType === 'Combination') && matched.comedogenicRating >= 4) {
        flag = 'warning';
        reason = `Comedogenic ${matched.comedogenicRating}/5`;
        cautions.push(`${matched.name}: comedogenic ${matched.comedogenicRating}/5`);
        warningCount += 1;
      }
      // Check irritancy rating if user has Sensitive or Dry skin
      else if ((userProfile.skinType === 'Sensitive' || userProfile.skinType === 'Dry') && matched.irritancyRating >= 3) {
        flag = 'caution';
        reason = `Irritancy ${matched.irritancyRating}/5`;
        cautions.push(`${matched.name}: may dry or irritate`);
        cautionCount += 1;
      }
      // Check if specifically cautious for this skin type
      else if (matched.cautionForSkinTypes.includes(userProfile.skinType)) {
        flag = 'caution';
        reason = `Caution: ${matched.cautionNotes}`;
        cautions.push(`${matched.name}: ${matched.cautionNotes}`);
        cautionCount += 1;
      } else {
        // Helpful ingredient
        if (matched.suitableForSkinTypes.includes(userProfile.skinType) || matched.benefits.length > 0) {
          pros.push(`${matched.name}: ${matched.benefits[0] || matched.commonPurpose}`);
        }
      }

      parsedResults.push({
        rawName: item,
        matchedReference: matched,
        isRecognized: true,
        flagType: flag,
        reason
      });
    } else {
      unrecognized.push(item);
      parsedResults.push({
        rawName: item,
        isRecognized: false
      });
    }
  }

  // Determine overall category
  let category: SuitabilityCategory = 'Recommended';
  let summary = 'Good match for your skin profile.';

  if (warningCount >= 2 || (warningCount >= 1 && cautionCount >= 1)) {
    category = 'Not Recommended';
    summary = 'Flagged ingredients for your skin profile.';
  } else if (warningCount === 1 || cautionCount >= 1) {
    category = 'Use with Caution';
    summary = 'Mostly suitable; patch test first.';
  }

  if (pros.length === 0 && cautions.length === 0) {
    pros.push('Gentle standard ingredients');
  }

  return {
    productName: productName.trim() || 'Cosmetic Formula',
    category,
    summaryExplanation: summary,
    matchingIngredients: parsedResults,
    unrecognizedIngredients: unrecognized,
    prosList: pros,
    cautionList: cautions
  };
}
