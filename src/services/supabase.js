import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Mock Implementation for Testing ──────────────────
const MOCK_USER = {
  id: 'mock-user-123',
  email: 'tester@example.com',
  user_metadata: { full_name: 'Twiki Explorer' }
};

const MOCK_SESSION = {
  access_token: 'mock-token',
  user: MOCK_USER,
};

// ── Supabase Mock Client ─────────────────────────────
export const supabase = {
  auth: {
    getSession: async () => ({ data: { session: MOCK_SESSION } }),
    signInWithPassword: async ({ email }) => ({ data: { session: MOCK_SESSION, user: MOCK_USER }, error: null }),
    signUp: async ({ email }) => ({ data: { session: MOCK_SESSION, user: MOCK_USER }, error: null }),
    signOut: async () => ({ error: null }),
    onAuthStateChange: (callback) => {
      // Immediate callback with mock session
      setTimeout(() => callback('SIGNED_IN', MOCK_SESSION), 100);
      return { data: { subscription: { unsubscribe: () => {} } } };
    },
    resetPasswordForEmail: async () => ({ error: null }),
  },
  from: (table) => ({
    select: () => ({
      eq: () => ({
        single: async () => ({ data: table === 'profiles' ? { id: MOCK_USER.id, full_name: 'Twiki Explorer', is_pro: true } : null, error: null }),
        order: () => ({ ascending: false, limit: () => ({ data: [], error: null }) }),
        gte: () => ({ data: [], error: null, count: 0 }),
      }),
      order: () => ({ ascending: false, limit: () => ({ data: [], error: null }) }),
    }),
    insert: () => ({ select: () => ({ single: async () => ({ data: {}, error: null }) }) }),
    upsert: () => ({ select: () => ({ single: async () => ({ data: {}, error: null }) }) }),
    update: () => ({ eq: () => ({ select: () => ({ single: async () => ({ data: {}, error: null }) }) }) }),
    delete: () => ({ eq: async () => ({ error: null }) }),
  }),
};

// ── AUTH SERVICE ──────────────────────────────────────
export const authService = {
  signUp: async (email, password, name) => {
    console.log('Mock Signup:', email, name);
    return { user: MOCK_USER, session: MOCK_SESSION };
  },
  signIn: async (email, password) => {
    console.log('Mock SignIn:', email);
    return { user: MOCK_USER, session: MOCK_SESSION };
  },
  signOut: async () => { console.log('Mock SignOut'); },
  resetPassword: async (email) => { console.log('Mock Reset:', email); },
  getSession: async () => MOCK_SESSION,
};

// ── PROFILE SERVICE ───────────────────────────────────
export const profileService = {
  get: async (userId) => ({ id: userId, full_name: 'Twiki Explorer', streak: 5, goals: ['Health', 'Mindfulness'], is_pro: true }),
  upsert: async (userId, updates) => ({ id: userId, ...updates }),
};

// ── TODOS SERVICE ─────────────────────────────────────
export const todoService = {
  getAll: async (userId) => [
    { id: '1', text: 'Meditate for 10 mins', done: true, category: 'Mindfulness' },
    { id: '2', text: 'Drink 2L water', done: false, category: 'Health' },
    { id: '3', text: 'Write in journal', done: false, category: 'Habits' },
  ],
  create: async (userId, text, category) => ({ id: Math.random().toString(), text, category, done: false }),
  toggle: async (id, done) => ({ id, done }),
  delete: async (id) => {},
};

// ── JOURNAL SERVICE ───────────────────────────────────
export const journalService = {
  getAll: async (userId) => [
    { id: '1', text: 'Great day today! Felt very productive.', mood: 5, created_at: new Date().toISOString() },
  ],
  getMonthCount: async () => 1,
  create: async (userId, text, mood, aiAnalysis) => ({ id: Math.random().toString(), text, mood, ai_analysis: aiAnalysis }),
  delete: async (id) => {},
};

// ── CHAT SERVICE ──────────────────────────────────────
export const chatService = {
  getHistory: async (userId) => [
    { id: '1', role: 'assistant', content: 'Hello! I am Twiki, your wellness coach. How are you feeling today?' },
  ],
  saveMessage: async (userId, role, content) => ({ id: Math.random().toString(), role, content }),
  getTodayCount: async () => 1,
};
