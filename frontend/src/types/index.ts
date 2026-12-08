// SmartSkinAI - TypeScript Types and Data Structures
// Simple, clean definitions designed for BSCS Final Year Project clarity

export type SkinType = 'Oily' | 'Dry' | 'Combination' | 'Normal' | 'Sensitive' | 'Not sure';

export type SkinConcern = 
  | 'Acne or pimples'
  | 'Blackheads'
  | 'Redness'
  | 'Dark spots or uneven-looking pigmentation'
  | 'Dryness'
  | 'Oiliness'
  | 'Uneven texture'
  | 'No major concern';

export type FacialZone = 'Forehead' | 'Nose' | 'Left Cheek' | 'Right Cheek' | 'Chin';

export type SuitabilityCategory = 'Recommended' | 'Use with Caution' | 'Not Recommended';

export type ProductStatus = 'Using' | 'Considering' | 'Discontinued';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: 'user' | 'admin';
  ageRange: string;
  bio?: string;
  skinType: SkinType;
  sensitivityLevel?: 'Sensitive' | 'Not sensitive' | 'Unsure';
  concerns: string[];
  skincareGoals?: string[];
  routineSteps?: string[];
  sensitivities: string[];
  preferences?: string[];
  notificationsEnabled: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
  // Set by the backend
  isActive?: boolean;
  emailVerified?: boolean;
}

export interface ZoneInsight {
  zone: FacialZone;
  observation: string;
  visibleAttribute: string;
  oilinessLevel: 'Low' | 'Moderate' | 'Elevated';
  poreAppearance: 'Refined' | 'Visible' | 'Prominent';
  rednessLevel: 'None' | 'Mild' | 'Noticeable';
}

export interface DetectedConcern {
  id: string;
  name: string;
  facialZone: FacialZone;
  severity: 'Mild' | 'Moderate' | 'Noticeable';
  explanation: string;
  generalSkincareTip: string;
}

export interface AnalysisRecord {
  id: string;
  userId: string;
  date: string;
  imageUrl: string;
  imageThumbnail?: string;
  skinTypeDetected: SkinType;
  overallSummary: string;
  zoneInsights: ZoneInsight[];
  detectedConcerns: DetectedConcern[];
  isDemoRecord: boolean;
}

export interface IngredientReference {
  id: string;
  name: string;
  commonPurpose: string;
  comedogenicRating: number; // 0 to 5
  irritancyRating: number; // 0 to 5
  cautionNotes: string;
  benefits: string[];
  suitableForSkinTypes: SkinType[];
  cautionForSkinTypes: SkinType[];
  sourceReference: string;
  lastUpdated: string;
}

export interface ParsedIngredientResult {
  rawName: string;
  matchedReference?: IngredientReference;
  isRecognized: boolean;
  flagType?: 'safe' | 'caution' | 'warning';
  reason?: string;
}

export interface SuitabilityAnalysis {
  productName: string;
  category: SuitabilityCategory;
  summaryExplanation: string;
  matchingIngredients: ParsedIngredientResult[];
  unrecognizedIngredients: string[];
  prosList: string[];
  cautionList: string[];
}

export interface UserProduct {
  id: string;
  userId: string;
  name: string;
  brand: string;
  category: 'Cleanser' | 'Moisturizer' | 'Sunscreen' | 'Serum' | 'Toner' | 'Exfoliant' | 'Mask' | 'Treatment' | 'Other';
  ingredientsText: string;
  notes?: string;
  status: ProductStatus;
  dateAdded: string;
  lastSuitabilityResult?: SuitabilityCategory;
}

export interface SkincareTip {
  id: string;
  title: string;
  category: 'General skincare habits' | 'Sunscreen reminders' | 'Gentle cleansing' | 'Moisturizing' | 'Patch testing' | 'Ingredient awareness' | 'Product usage reminders';
  content: string;
  practicalTip: string;
  isRead?: boolean;
  isBookmarked?: boolean;
}

export interface SystemNotice {
  id: string;
  title: string;
  date: string;
  type: 'info' | 'update' | 'guidance';
  content: string;
  active: boolean;
}
