import { create } from 'zustand';

export const useStore = create((set, get) => ({
  // ── Auth ──────────────────────────────────
  user:    null,
  session: null,
  profile: null,
  isPro:   false,
  setUser:    (user)    => set({ user }),
  setSession: (session) => set({ session }),
  setProfile: (profile) => set({ profile }),
  setIsPro:   (isPro)   => set({ isPro }),
  clearAuth:  ()        => set({ user: null, session: null, profile: null, isPro: false }),

  // ── Todos ─────────────────────────────────
  todos: [],
  setTodos:   (todos) => set({ todos }),
  addTodo:    (todo)  => set(s => ({ todos: [todo, ...s.todos] })),
  toggleTodo: (id, done) => set(s => ({
    todos: s.todos.map(t => t.id === id ? { ...t, done } : t)
  })),
  removeTodo: (id) => set(s => ({ todos: s.todos.filter(t => t.id !== id) })),

  // ── Journal ───────────────────────────────
  journalEntries:     [],
  setJournalEntries:  (e)    => set({ journalEntries: e }),
  addJournalEntry:    (e)    => set(s => ({ journalEntries: [e, ...s.journalEntries] })),
  removeJournalEntry: (id)   => set(s => ({ journalEntries: s.journalEntries.filter(e => e.id !== id) })),

  // ── Chat ──────────────────────────────────
  chatMessages:    [],
  aiMsgUsedToday:  0,
  setChatMessages: (msgs) => set({ chatMessages: msgs }),
  addChatMessage:  (msg)  => set(s => ({ chatMessages: [...s.chatMessages, msg] })),
  incrementAiMsg:  ()     => set(s => ({ aiMsgUsedToday: s.aiMsgUsedToday + 1 })),
  clearChat:       ()     => set({ chatMessages: [] }),

  // ── Habits ────────────────────────────────
  habits:     [],
  setHabits:  (h)    => set({ habits: h }),
  addHabit:   (h)    => set(s => ({ habits: [...s.habits, h] })),
  removeHabit:(id)   => set(s => ({ habits: s.habits.filter(h => h.id !== id) })),

  // ── UI ────────────────────────────────────
  dailyMotivation:    null,
  setDailyMotivation: (m) => set({ dailyMotivation: m }),
  showPaywall:        false,
  setShowPaywall:     (v) => set({ showPaywall: v }),
}));
