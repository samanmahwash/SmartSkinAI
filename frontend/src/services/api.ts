// SmartSkinAI - Client API Service
// Accounts, login, email verification, password reset, the user profile and the admin user list
// all talk to the FastAPI backend (see backend/README.md) and are stored in the database.
// Skin analysis, shelf, ingredients and tips are still stored in the browser (prototype data).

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
  INITIAL_ANALYSIS_RECORDS, 
  INITIAL_PRODUCTS, 
  INITIAL_INGREDIENTS, 
  INITIAL_TIPS,
  evaluateProductSuitability
} from './demoData';

// Backend base URL (override with VITE_API_BASE_URL in frontend/.env)
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

// Fired when the server says the session is no longer valid (expired token, deactivated account...)
export const SESSION_EXPIRED_EVENT = 'smartskin:session-expired';

// Persistent client storage keys
const KEYS = {
  CURRENT_USER: 'smartskin_current_user',
  TOKEN: 'smartskin_token',
  REMEMBER: 'smartskin_remember',
  ANALYSIS_RECORDS: 'smartskin_analysis_records',
  PRODUCTS: 'smartskin_products',
  INGREDIENTS: 'smartskin_ingredients',
  TIPS: 'smartskin_tips'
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

// ============================================
// Login session (token + cached user)
// "Keep me signed in" ON  -> localStorage   (survives closing the browser)
// "Keep me signed in" OFF -> sessionStorage (ends when the tab is closed)
// ============================================
function tokenStore(): Storage | null {
  try {
    if (sessionStorage.getItem(KEYS.TOKEN)) return sessionStorage;
    if (localStorage.getItem(KEYS.TOKEN)) return localStorage;
  } catch {
    /* storage unavailable */
  }
  return null;
}

function getToken(): string | null {
  return tokenStore()?.getItem(KEYS.TOKEN) ?? null;
}
export function getAccessToken(): string | null {
  return getToken();
}

function clearSession(): void {
  for (const store of [localStorage, sessionStorage]) {
    try {
      store.removeItem(KEYS.TOKEN);
      store.removeItem(KEYS.CURRENT_USER);
    } catch {
      /* storage unavailable */
    }
  }
}

function saveSession(token: string, user: UserProfile, remember: boolean): void {
  clearSession();
  const store = remember ? localStorage : sessionStorage;
  store.setItem(KEYS.TOKEN, token);
  store.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  localStorage.setItem(KEYS.REMEMBER, remember ? '1' : '0');
}

// ============================================
// Backend request helper
// ============================================
interface ApiResult {
  ok: boolean;
  status: number; // 0 = the server could not be reached
  data: any;
}

async function apiRequest(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {}
): Promise<ApiResult> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  const token = options.auth ? getToken() : null;
  if (token) headers['Authorization'] = `Bearer ${token}`;

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      method: options.method || 'GET',
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    });
    let data: any = null;
    try {
      data = await response.json();
    } catch {
      /* empty body (e.g. 204) */
    }

    // A signed-in request was refused: the session is over, so sign out everywhere.
    if (token && response.status === 401) {
      clearSession();
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }

    return { ok: response.ok, status: response.status, data };
  } catch {
    return { ok: false, status: 0, data: null };
  }
}

// Turns any backend error into one readable sentence.
function errorMessage(res: ApiResult, fallback: string): string {
  if (res.status === 0) {
    return `Cannot reach the server at ${API_BASE_URL}. Make sure the backend is running.`;
  }
  const detail = res.data?.detail;
  if (typeof detail === 'string') return detail;
  if (detail && !Array.isArray(detail) && detail.message) {
    return detail.field ? `${detail.field}: ${detail.message}` : detail.message;
  }
  if (Array.isArray(detail) && detail[0]?.msg) return detail[0].msg;
  return fallback;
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
// Auth & User Profile Services (FastAPI backend)
// ============================================

export interface AuthResult {
  success: boolean;
  user?: UserProfile;
  error?: string;
}

// register() result: with email verification on there is NO user yet, only verificationRequired.
export interface RegisterResult extends AuthResult {
  verificationRequired?: boolean;
  message?: string;
  email?: string;
}

// Fields the backend accepts in PATCH /profile (email and role can never be changed here)
const PROFILE_FIELDS = [
  'name', 'ageRange', 'bio', 'skinType', 'sensitivityLevel',
  'concerns', 'skincareGoals', 'routineSteps', 'sensitivities', 'preferences',
  'notificationsEnabled'
] as const;

// Fields the backend accepts in POST /profile/onboarding
const ONBOARDING_FIELDS = [
  'name', 'ageRange', 'skinType', 'sensitivityLevel',
  'concerns', 'skincareGoals', 'routineSteps', 'sensitivities', 'preferences'
] as const;

function pick(source: Record<string, any>, fields: readonly string[]): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const field of fields) {
    if (field in source && source[field] !== undefined) out[field] = source[field];
  }
  return out;
}

export const authService = {
  // The signed-in user (cached from the server). Null unless there is a valid-looking session.
  getCurrentUser: (): UserProfile | null => {
    const store = tokenStore();
    if (!store) return null;
    try {
      const raw = store.getItem(KEYS.CURRENT_USER);
      return raw ? (JSON.parse(raw) as UserProfile) : null;
    } catch {
      return null;
    }
  },

  setCurrentUser: (user: UserProfile | null): void => {
    if (!user) {
      clearSession();
      return;
    }
    tokenStore()?.setItem(KEYS.CURRENT_USER, JSON.stringify(user));
  },

  isRememberMeOn: (): boolean => localStorage.getItem(KEYS.REMEMBER) !== '0',

  googleLogin: async (credential: string, rememberMe = true): Promise<AuthResult> => {
    const res = await apiRequest('/auth/google', { method: 'POST', body: { credential } });
    if (!res.ok) return { success: false, error: errorMessage(res, 'Google sign-in failed. Please try again.') };
    saveSession(res.data.accessToken, res.data.user, rememberMe);
    return { success: true, user: res.data.user };
  },

  login: async (email: string, password: string, rememberMe = true): Promise<AuthResult> => {
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      return { success: false, error: 'Please enter both your email and password.' };
    }

    const res = await apiRequest('/auth/login', {
      method: 'POST',
      body: { email: cleanEmail, password }
    });

    if (!res.ok) {
      // Includes "Please verify your email address first..." (403) for unverified sign-ups
      return { success: false, error: errorMessage(res, 'Sign in failed. Please try again.') };
    }

    saveSession(res.data.accessToken, res.data.user, rememberMe);
    return { success: true, user: res.data.user };
  },

  register: async (
    name: string, 
    email: string, 
    password: string, 
    skinType: string = 'Not sure', 
    sensitivity: string = 'Unsure'
  ): Promise<RegisterResult> => {
    const cleanEmail = email.trim().toLowerCase();

    const res = await apiRequest('/auth/register', {
      method: 'POST',
      body: {
        name: name.trim(),
        email: cleanEmail,
        password,
        skinType,
        sensitivityLevel: sensitivity
      }
    });

    if (!res.ok) {
      return { success: false, error: errorMessage(res, 'Could not create the account. Please try again.') };
    }

    if (res.data.verificationRequired) {
      // No account yet: it is created when the user opens the link we just emailed.
      // Do NOT sign the user in here.
      return {
        success: true,
        verificationRequired: true,
        message: res.data.message,
        email: res.data.email
      };
    }

    // Email verification switched off on the server: the account exists and we are signed in.
    saveSession(res.data.accessToken, res.data.user, true);
    return { success: true, user: res.data.user };
  },

  resendVerification: async (email: string): Promise<{ success: boolean; message: string }> => {
    const res = await apiRequest('/auth/resend-verification', {
      method: 'POST',
      body: { email: email.trim().toLowerCase() }
    });
    if (!res.ok) return { success: false, message: errorMessage(res, 'Could not resend the email.') };
    return { success: true, message: res.data?.message || 'A new verification link has been sent.' };
  },

  // "Forgot password?": emails a reset link (the answer is the same whether or not the email exists)
  forgotPassword: async (email: string): Promise<{ success: boolean; message: string }> => {
    const res = await apiRequest('/auth/forgot-password', {
      method: 'POST',
      body: { email: email.trim().toLowerCase() }
    });
    if (!res.ok) return { success: false, message: errorMessage(res, 'Could not send the reset email.') };
    return { success: true, message: res.data?.message || 'If an account exists for that email, a reset link has been sent.' };
  },

  // Sets a new password using the token from the reset email
  resetPassword: async (token: string, newPassword: string): Promise<{ success: boolean; message: string }> => {
    const res = await apiRequest('/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword }
    });
    if (!res.ok) return { success: false, message: errorMessage(res, 'Could not reset the password.') };
    return { success: true, message: res.data?.message || 'Your password has been updated.' };
  },

  // Re-reads the signed-in user from the server (signs out if the session has expired).
  refreshCurrentUser: async (): Promise<UserProfile | null> => {
    if (!getToken()) return null;
    const res = await apiRequest('/auth/me', { auth: true });
    if (!res.ok) return res.status === 401 ? null : authService.getCurrentUser();
    authService.setCurrentUser(res.data);
    return res.data;
  },

  logout: (): void => {
    clearSession();
  },

  // Saves profile changes to the database. Nothing changes on screen unless the server accepted it.
  updateProfile: async (changes: Partial<UserProfile>): Promise<AuthResult> => {
    const current = authService.getCurrentUser();
    if (!current || !getToken()) {
      return { success: false, error: 'Your session has ended. Please sign in again.' };
    }

    let path = '/profile';
    let method = 'PATCH';
    let body: Record<string, unknown>;

    if (changes.onboardingCompleted === true) {
      // The wizard finished: save everything and mark onboarding complete on the server.
      path = '/profile/onboarding';
      method = 'POST';
      body = pick({ ...current, ...changes }, ONBOARDING_FIELDS);
    } else {
      body = pick(changes, PROFILE_FIELDS);
      if (Object.keys(body).length === 0) return { success: true, user: current };
    }

    const res = await apiRequest(path, { method, body, auth: true });
    if (!res.ok) {
      return { success: false, error: errorMessage(res, 'Your changes could not be saved. Please try again.') };
    }
    authService.setCurrentUser(res.data);
    return { success: true, user: res.data };
  }
};

// ============================================
// Admin services (admin accounts only; the server enforces this)
// ============================================
export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  onboardingCompleted: number;
  bySkinType: Record<string, number>;
  avgCompletionPercent: number;
}

export const adminService = {
  // Loads every registered user from the database (pages of 200)
  listUsers: async (): Promise<{ success: boolean; users: UserProfile[]; error?: string }> => {
    const users: UserProfile[] = [];
    for (let skip = 0; skip < 10000; skip += 200) {
      const res = await apiRequest(`/admin/users?skip=${skip}&limit=200`, { auth: true });
      if (!res.ok) {
        return { success: false, users: [], error: errorMessage(res, 'Could not load users.') };
      }
      users.push(...res.data.items);
      if (users.length >= res.data.total || res.data.items.length === 0) break;
    }
    return { success: true, users };
  },

  getStats: async (): Promise<{ success: boolean; stats?: AdminStats; error?: string }> => {
    const res = await apiRequest('/admin/stats', { auth: true });
    if (!res.ok) return { success: false, error: errorMessage(res, 'Could not load statistics.') };
    return { success: true, stats: res.data };
  },

  setUserActive: async (userId: string, isActive: boolean): Promise<AuthResult> => {
    const res = await apiRequest(`/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: { isActive },
      auth: true
    });
    if (!res.ok) return { success: false, error: errorMessage(res, 'Could not change the account status.') };
    return { success: true, user: res.data };
  },

  deleteUser: async (userId: string): Promise<{ success: boolean; error?: string }> => {
    const res = await apiRequest(`/admin/users/${encodeURIComponent(userId)}`, {
      method: 'DELETE',
      auth: true
    });
    if (!res.ok) return { success: false, error: errorMessage(res, 'Could not delete the user.') };
    return { success: true };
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