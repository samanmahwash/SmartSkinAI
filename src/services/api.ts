// SmartSkinAI - Client API & Demonstration Prototype Service
// Strictly frontend prototype designed for BSCS FYP clarity without external backend or Firebase dependencies

import { 
  UserProfile, 
  AnalysisRecord, 
  UserProduct, 
  IngredientReference, 
  SkincareTip,
  SuitabilityAnalysis,
  DetectedConcern
} from '../types';

import { 
  INITIAL_USER, 
  INITIAL_ADMIN, 
  DEMO_USERS_LIST, 
  INITIAL_ANALYSIS_RECORDS, 
  INITIAL_PRODUCTS, 
  INITIAL_INGREDIENTS, 
  INITIAL_TIPS,
  evaluateProductSuitability
} from './demoData';

// Base API configuration (Reserved for future Python FastAPI/Flask backend connection)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Persistent client storage keys
const KEYS = {
  CURRENT_USER: 'smartskin_current_user',
  USERS: 'smartskin_users',
  ANALYSIS_RECORDS: 'smartskin_analysis_records',
  PRODUCTS: 'smartskin_products',
  INGREDIENTS: 'smartskin_ingredients',
  TIPS: 'smartskin_tips',
  CREDENTIALS: 'smartskin_credentials'
};

// Helper to read localStorage with default fallback
function loadData<T>(key: string, defaultData: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return defaultData;
    return JSON.parse(raw);
  } catch (e) {
    console.warn(`Error reading ${key} from storage, using defaults.`, e);
    return defaultData;
  }
}

// Helper to save to localStorage
function saveData<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (e) {
    console.error(`Failed to persist ${key}`, e);
  }
}


// Prototype-only password handling: we store a SHA-256 hash (never the plain password).
// Real password hashing (bcrypt/argon2) will be done by the FastAPI backend later.
const ADMIN_EMAIL = 'admin@smartskin.ai';

async function hashPassword(email: string, password: string): Promise<string> {
  const data = new TextEncoder().encode(`${email}:${password}`);
  const buf = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function loadCredentials(): Record<string, string> {
  return loadData<Record<string, string>>(KEYS.CREDENTIALS, {});
}

function saveCredential(email: string, hash: string): void {
  const creds = loadCredentials();
  creds[email] = hash;
  saveData(KEYS.CREDENTIALS, creds);
}

/**
 * Calculates user skin profile completion percentage (0 - 100%)
 */
export function calculateProfileCompletion(user: UserProfile | null): number {
  if (!user) return 0;
  let score = 0;

  // Basic information (20%)
  if (user.name && user.name.trim().length > 0) score += 10;
  if (user.ageRange && user.ageRange.trim().length > 0) score += 10;

  // Skin classification & sensitivity (30%)
  if (user.skinType && user.skinType !== 'Not sure') score += 20;
  else if (user.skinType === 'Not sure') score += 10;
  if (user.sensitivityLevel) score += 10;

  // Skin Concerns (20%)
  if (user.concerns && user.concerns.length > 0 && !user.concerns.includes('No major concern')) {
    score += 20;
  } else if (user.concerns && user.concerns.includes('No major concern')) {
    score += 15;
  }

  // Skincare Goals (15%)
  if (user.skincareGoals && user.skincareGoals.length > 0) {
    score += 15;
  }

  // Routine steps or formula preferences (15%)
  if ((user.routineSteps && user.routineSteps.length > 0) || (user.sensitivities && user.sensitivities.length > 0) || (user.preferences && user.preferences.length > 0)) {
    score += 15;
  }

  return Math.min(100, score);
}

// ============================================
// Auth & User Profile Services (Client Storage Prototype)
// Note: Only a password hash is stored (prototype). Plain passwords are never saved.
// ============================================
export const authService = {
  getCurrentUser: (): UserProfile | null => {
    return loadData<UserProfile | null>(KEYS.CURRENT_USER, null);
  },

  setCurrentUser: (user: UserProfile | null): void => {
    if (user) {
      saveData(KEYS.CURRENT_USER, user);
    } else {
      localStorage.removeItem(KEYS.CURRENT_USER);
    }
  },

  login: async (email: string, password: string): Promise<{ success: boolean; user?: UserProfile; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return { success: false, error: 'Please enter both your email and password.' };
    }

    // Realistic frontend response delay
    await new Promise(resolve => setTimeout(resolve, 400));

    const allUsers = authService.getAllUsers();

    // Make sure the single built-in admin account exists
    if (cleanEmail === ADMIN_EMAIL && !allUsers.some(u => u.email.toLowerCase() === ADMIN_EMAIL)) {
      allUsers.push(INITIAL_ADMIN);
      saveData(KEYS.USERS, allUsers);
    }

    // Account must already exist (register first)
    const existing = allUsers.find(u => u.email.toLowerCase() === cleanEmail);
    if (!existing) {
      return { success: false, error: 'No account found with this email. Please register first.' };
    }

    // Verify password
    const hash = await hashPassword(cleanEmail, password);
    const creds = loadCredentials();
    if (creds[cleanEmail]) {
      if (creds[cleanEmail] !== hash) {
        return { success: false, error: 'Incorrect password. Please try again.' };
      }
    } else {
      // Older/demo account created before passwords existed: set password on first login
      saveCredential(cleanEmail, hash);
    }

    authService.setCurrentUser(existing);
    return { success: true, user: existing };
  },

  register: async (
    name: string, 
    email: string, 
    password: string, 
    skinType: any = 'Combination', 
    sensitivity = 'Unsure'
  ): Promise<{ success: boolean; user?: UserProfile; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const allUsers = authService.getAllUsers();

    if (allUsers.some(u => u.email.toLowerCase() === cleanEmail)) {
      return { success: false, error: 'An account with this email address already exists. Please sign in instead.' };
    }

    // Realistic registration latency
    await new Promise(resolve => setTimeout(resolve, 450));

    const isSystemAdmin = cleanEmail === ADMIN_EMAIL;

    const newProfile: UserProfile = {
      id: `usr_${Date.now()}`,
      name: name.trim(),
      email: cleanEmail,
      role: isSystemAdmin ? 'admin' : 'user',
      ageRange: '20-25',
      skinType: skinType,
      sensitivityLevel: sensitivity as any,
      concerns: [],
      skincareGoals: [],
      routineSteps: [],
      sensitivities: [],
      preferences: [],
      notificationsEnabled: true,
      onboardingCompleted: false, // Prompt newly registered user to complete onboarding wizard
      createdAt: new Date().toISOString().split('T')[0]
    };

    allUsers.push(newProfile);
    saveData(KEYS.USERS, allUsers);
    saveCredential(cleanEmail, await hashPassword(cleanEmail, password));
    authService.setCurrentUser(newProfile);
    return { success: true, user: newProfile };
  },

  loginDemoUser: (asAdmin = false): UserProfile => {
    const user = asAdmin ? INITIAL_ADMIN : INITIAL_USER;
    saveData(KEYS.CURRENT_USER, user);
    return user;
  },

  logout: (): void => {
    localStorage.removeItem(KEYS.CURRENT_USER);
  },

  updateProfile: (updatedData: Partial<UserProfile>): UserProfile => {
    const current = authService.getCurrentUser() || INITIAL_USER;
    const updated = { ...current, ...updatedData };
    saveData(KEYS.CURRENT_USER, updated);
    
    // Also update in all users list
    const allUsers = authService.getAllUsers();
    const idx = allUsers.findIndex(u => u.id === updated.id);
    if (idx !== -1) {
      allUsers[idx] = updated;
    } else {
      allUsers.push(updated);
    }
    saveData(KEYS.USERS, allUsers);
    
    return updated;
  },

  getAllUsers: (): UserProfile[] => {
    return loadData<UserProfile[]>(KEYS.USERS, DEMO_USERS_LIST);
  },

  saveUser: (newUser: UserProfile): void => {
    const list = authService.getAllUsers();
    const existingIndex = list.findIndex(u => u.id === newUser.id);
    if (existingIndex >= 0) {
      list[existingIndex] = newUser;
    } else {
      list.push(newUser);
    }
    saveData(KEYS.USERS, list);
  }
};

// ============================================
// Skin Analysis Records Services
// ============================================
export const analysisService = {
  getAllRecords: (): AnalysisRecord[] => {
    return loadData<AnalysisRecord[]>(KEYS.ANALYSIS_RECORDS, INITIAL_ANALYSIS_RECORDS);
  },

  getRecordById: (id: string): AnalysisRecord | undefined => {
    const all = analysisService.getAllRecords();
    return all.find(r => r.id === id);
  },

  addRecord: (record: AnalysisRecord): void => {
    const all = analysisService.getAllRecords();
    all.unshift(record);
    saveData(KEYS.ANALYSIS_RECORDS, all);
  },

  // Simulated AI inference with transparent FYP demonstration disclaimer
  simulateAnalysis: async (imageUrl: string, user: UserProfile): Promise<AnalysisRecord> => {
    // Simulate brief algorithmic processing latency
    await new Promise(resolve => setTimeout(resolve, 1800));

    const today = new Date().toISOString().split('T')[0];

    // Demo variation: pick 1 to 3 random concerns per analysis so progress charts show change
    const concernPool: Omit<DetectedConcern, 'id'>[] = [
      { name: 'T-Zone Shine', facialZone: 'Forehead', severity: 'Moderate', explanation: 'Active sebum in central face', generalSkincareTip: 'Water-based hydrator, Niacinamide' },
      { name: 'Localized Erythema (Redness)', facialZone: 'Right Cheek', severity: 'Mild', explanation: 'Mild flush on cheek', generalSkincareTip: 'Ceramides, Panthenol, Centella' },
      { name: 'Visible Pores', facialZone: 'Nose', severity: 'Mild', explanation: 'Slightly enlarged pores around the nose', generalSkincareTip: 'Gentle cleanser, Salicylic acid (low strength)' },
      { name: 'Minor Surface Mark', facialZone: 'Chin', severity: 'Mild', explanation: 'Faint mark on chin area', generalSkincareTip: 'Sunscreen daily, Vitamin C' }
    ];
    const concernCount = 1 + Math.floor(Math.random() * 3); // 1 to 3
    const pickedConcerns: DetectedConcern[] = [...concernPool]
      .sort(() => Math.random() - 0.5)
      .slice(0, concernCount)
      .map((c, i) => ({ ...c, id: `con_${Date.now()}_${i + 1}` }));

    const newRecord: AnalysisRecord = {
      id: `rec_${Date.now()}`,
      userId: user.id,
      date: today,
      imageUrl: imageUrl,
      skinTypeDetected: user.skinType !== 'Not sure' ? user.skinType : 'Combination',
      overallSummary: `${user.skinType && user.skinType !== 'Not sure' ? user.skinType : 'Combination'} profile · Forehead shine · Balanced cheeks`,
      zoneInsights: [
        {
          zone: 'Forehead',
          observation: 'Shine, visible pores',
          visibleAttribute: 'Slight sebum',
          oilinessLevel: user.skinType === 'Oily' || user.skinType === 'Combination' ? 'Elevated' : 'Moderate',
          poreAppearance: 'Visible',
          rednessLevel: 'None'
        },
        {
          zone: 'Nose',
          observation: 'Mild congestion',
          visibleAttribute: 'Sebum buildup',
          oilinessLevel: 'Elevated',
          poreAppearance: 'Visible',
          rednessLevel: 'Mild'
        },
        {
          zone: 'Left Cheek',
          observation: 'Hydrated, smooth',
          visibleAttribute: 'Calm, balanced',
          oilinessLevel: 'Moderate',
          poreAppearance: 'Refined',
          rednessLevel: user.skinType === 'Sensitive' ? 'Mild' : 'None'
        },
        {
          zone: 'Right Cheek',
          observation: 'Mild pink flush',
          visibleAttribute: 'Slight warmth',
          oilinessLevel: 'Moderate',
          poreAppearance: 'Refined',
          rednessLevel: user.concerns.includes('Redness') ? 'Noticeable' : 'Mild'
        },
        {
          zone: 'Chin',
          observation: 'Normal texture, faint mark',
          visibleAttribute: 'Minor surface mark',
          oilinessLevel: 'Moderate',
          poreAppearance: 'Visible',
          rednessLevel: 'Mild'
        }
      ],
      detectedConcerns: pickedConcerns,
      isDemoRecord: true
    };

    analysisService.addRecord(newRecord);
    return newRecord;
  }
};

// ============================================
// Virtual Skincare Shelf Services
// ============================================
export const productService = {
  getAllProducts: (): UserProduct[] => {
    return loadData<UserProduct[]>(KEYS.PRODUCTS, INITIAL_PRODUCTS);
  },

  addProduct: (product: Omit<UserProduct, 'id' | 'dateAdded'>): UserProduct => {
    const list = productService.getAllProducts();
    const newProduct: UserProduct = {
      ...product,
      id: `prod_${Date.now()}`,
      dateAdded: new Date().toISOString().split('T')[0]
    };
    list.unshift(newProduct);
    saveData(KEYS.PRODUCTS, list);
    return newProduct;
  },

  updateProduct: (id: string, updates: Partial<UserProduct>): UserProduct | null => {
    const list = productService.getAllProducts();
    const idx = list.findIndex(p => p.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    saveData(KEYS.PRODUCTS, list);
    return list[idx];
  },

  deleteProduct: (id: string): boolean => {
    const list = productService.getAllProducts();
    const filtered = list.filter(p => p.id !== id);
    saveData(KEYS.PRODUCTS, filtered);
    return true;
  }
};

// ============================================
// Ingredient Reference Database Services
// ============================================
export const ingredientService = {
  getAllIngredients: (): IngredientReference[] => {
    return loadData<IngredientReference[]>(KEYS.INGREDIENTS, INITIAL_INGREDIENTS);
  },

  addIngredient: (item: Omit<IngredientReference, 'id' | 'lastUpdated'>): IngredientReference => {
    const list = ingredientService.getAllIngredients();
    const newIngredient: IngredientReference = {
      ...item,
      id: `ing_${Date.now()}`,
      lastUpdated: new Date().toISOString().split('T')[0]
    };
    list.unshift(newIngredient);
    saveData(KEYS.INGREDIENTS, list);
    return newIngredient;
  },

  updateIngredient: (id: string, updates: Partial<IngredientReference>): IngredientReference | null => {
    const list = ingredientService.getAllIngredients();
    const idx = list.findIndex(i => i.id === id);
    if (idx === -1) return null;
    list[idx] = { 
      ...list[idx], 
      ...updates, 
      lastUpdated: new Date().toISOString().split('T')[0] 
    };
    saveData(KEYS.INGREDIENTS, list);
    return list[idx];
  },

  deleteIngredient: (id: string): boolean => {
    const list = ingredientService.getAllIngredients();
    const filtered = list.filter(i => i.id !== id);
    saveData(KEYS.INGREDIENTS, filtered);
    return true;
  },

  checkSuitability: (
    productName: string, 
    ingredientsText: string, 
    user: UserProfile
  ): SuitabilityAnalysis => {
    const ingredientsDb = ingredientService.getAllIngredients();
    return evaluateProductSuitability(productName, ingredientsText, user, ingredientsDb);
  }
};

// ============================================
// Daily Skin Tips Services
// ============================================
export const tipService = {
  getAllTips: (): SkincareTip[] => {
    return loadData<SkincareTip[]>(KEYS.TIPS, INITIAL_TIPS);
  },

  addTip: (tip: Omit<SkincareTip, 'id'>): SkincareTip => {
    const list = tipService.getAllTips();
    const newTip: SkincareTip = {
      ...tip,
      id: `tip_${Date.now()}`
    };
    list.unshift(newTip);
    saveData(KEYS.TIPS, list);
    return newTip;
  },

  updateTip: (id: string, updates: Partial<SkincareTip>): SkincareTip | null => {
    const list = tipService.getAllTips();
    const idx = list.findIndex(t => t.id === id);
    if (idx === -1) return null;
    list[idx] = { ...list[idx], ...updates };
    saveData(KEYS.TIPS, list);
    return list[idx];
  },

  deleteTip: (id: string): boolean => {
    const list = tipService.getAllTips();
    const filtered = list.filter(t => t.id !== id);
    saveData(KEYS.TIPS, filtered);
    return true;
  },

  toggleBookmark: (id: string): boolean => {
    const list = tipService.getAllTips();
    const item = list.find(t => t.id === id);
    if (item) {
      item.isBookmarked = !item.isBookmarked;
      saveData(KEYS.TIPS, list);
      return item.isBookmarked;
    }
    return false;
  }
};