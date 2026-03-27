import React, { useState, useEffect, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, TextInput,
  StyleSheet, KeyboardAvoidingView, Platform, ActivityIndicator,
  Alert, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SPACING, SHADOWS, FREE_LIMITS } from '../theme';
import { useStore } from '../store';
import { todoService, journalService, chatService } from '../services/supabase';
import { aiService } from '../services/ai';
import { Card, GradientBtn, Pill, Checkbox, SectionTitle, EmptyState, Toggle, ProBanner } from '../components';

const MOODS = [
  { e: '😔', l: 'Low' }, { e: '😐', l: 'Okay' }, { e: '🙂', l: 'Good' },
  { e: '😊', l: 'Happy' }, { e: '🤩', l: 'Amazing' },
];

const TIPS = [
  { icon: '💧', bold: 'Stay hydrated.', text: 'Drink 2L of water today. Your brain is 75% water — hydration = focus + energy.' },
  { icon: '🧘', bold: 'Breathe deeply.', text: 'Take 5 slow breaths right now. It activates your nervous system\'s calm response.' },
  { icon: '🌅', bold: 'Start with intention.', text: 'Write one goal for today. People who write goals are 42% more likely to achieve them.' },
  { icon: '🚶', bold: 'Move your body.', text: 'A 10-minute walk boosts mood for up to 2 hours. No gym needed.' },
  { icon: '😴', bold: 'Protect your sleep.', text: 'Aim for 7-9 hours. Sleep is when your brain consolidates memories and heals.' },
];

const QUOTES = [
  { q: 'The secret of getting ahead is getting started.', a: 'Mark Twain' },
  { q: 'Take care of your body. It\'s the only place you have to live.', a: 'Jim Rohn' },
  { q: 'Small daily improvements lead to stunning results.', a: 'Robin Sharma' },
  { q: 'You don\'t have to be extreme, just consistent.', a: 'Unknown' },
  { q: 'Wellness is a journey, not a destination.', a: 'Unknown' },
];

// ══════════════════════════════════════════
// DASHBOARD
// ══════════════════════════════════════════
export function DashboardScreen({ navigation }) {
  const { user, profile, todos, setTodos, isPro, setShowPaywall, session, dailyMotivation, setDailyMotivation } = useStore();
  const [mood, setMood] = useState(null);
  const [moodSaved, setMoodSaved] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const tip = TIPS[new Date().getDate() % TIPS.length];
  const quote = QUOTES[new Date().getDate() % QUOTES.length];
  const done = todos.filter(t => t.done).length;
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0;
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });

  useEffect(() => { loadData(); loadMotivation(); }, []);

  const loadData = async () => {
    if (!user) return;
    try { setTodos(await todoService.getAll(user.id)); } catch (e) { console.error(e); }
  };

  const loadMotivation = async () => {
    if (dailyMotivation) return;
    try { setDailyMotivation(await aiService.getDailyMotivation(profile, session)); } catch (e) { console.error(e); }
  };

  const toggleTodo = async (id, currentDone) => {
    try {
      await todoService.toggle(id, !currentDone);
      useStore.getState().toggleTodo(id, !currentDone);
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const handleMood = (i) => { setMood(i); setMoodSaved(true); setTimeout(() => setMoodSaved(false), 2500); };
  const onRefresh = async () => { setRefreshing(true); await loadData(); setRefreshing(false); };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll}
      showsVerticalScrollIndicator={false}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={COLORS.em} />}>

      {/* Header */}
      <View style={styles.header}>
        <View style={{ flex: 1 }}>
          <Text style={styles.dateText}>{today}</Text>
          <Text style={styles.greetingText}>{greeting},{'\n'}
            <Text style={{ color: COLORS.em }}>{profile?.full_name?.split(' ')[0] || 'Friend'}</Text> 👋
          </Text>
          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
            <View style={styles.badge}>
              <Text style={{ fontSize: 12 }}>🔥</Text>
              <Text style={[styles.badgeText, { color: COLORS.gold }]}>{profile?.streak || 7}-day streak</Text>
            </View>
            <View style={[styles.badge, { borderColor: COLORS.em + '30', backgroundColor: COLORS.em + '10' }]}>
              <Text style={{ fontSize: 11 }}>✅</Text>
              <Text style={[styles.badgeText, { color: COLORS.em }]}>{pct}% today</Text>
            </View>
          </View>
        </View>
        <View style={styles.avatarBox}>
          <Text style={{ fontSize: 22 }}>{isPro ? '👑' : '👤'}</Text>
        </View>
      </View>

      {/* Daily Motivation */}
      {dailyMotivation && (
        <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
          <Card glow style={{ padding: SPACING.md }}>
            <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}>
              <Text style={{ fontSize: 20 }}>✨</Text>
              <Text style={styles.motivationText}>{dailyMotivation}</Text>
            </View>
          </Card>
        </View>
      )}

      {/* Mood Check-in */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <Card style={{ padding: SPACING.md }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
            <View>
              <Text style={styles.cardTitle}>How are you feeling?</Text>
              <Text style={styles.cardSub}>{moodSaved ? <Text style={{ color: COLORS.em }}>✓ Mood saved!</Text> : 'Tap to log your mood'}</Text>
            </View>
            {mood !== null && <Text style={{ fontSize: 28 }}>{MOODS[mood].e}</Text>}
          </View>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            {MOODS.map((m, i) => (
              <TouchableOpacity key={i} onPress={() => handleMood(i)} activeOpacity={0.7}
                style={[styles.moodBtn, mood === i && styles.moodBtnActive]}>
                <Text style={{ fontSize: 22 }}>{m.e}</Text>
                <Text style={[styles.moodLabel, mood === i && { color: COLORS.em }]}>{m.l}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </Card>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        {[
          { val: `${done}/${todos.length}`, lbl: 'Tasks Done', icon: '✅', color: COLORS.em },
          { val: `${profile?.streak || 7}`, lbl: 'Day Streak', icon: '🔥', color: COLORS.gold },
          { val: '2.1L', lbl: 'Water Today', icon: '💧', color: COLORS.blue },
        ].map((s, i) => (
          <View key={i} style={[styles.statCard, { backgroundColor: s.color + '12', borderColor: s.color + '25' }]}>
            <Text style={{ fontSize: 16, marginBottom: 4 }}>{s.icon}</Text>
            <Text style={[styles.statNum, { color: s.color }]}>{s.val}</Text>
            <Text style={styles.statLbl}>{s.lbl}</Text>
          </View>
        ))}
      </View>

      {/* Daily Quote */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <LinearGradient colors={['rgba(16,217,160,0.08)', 'rgba(79,159,255,0.05)']}
          style={styles.quoteCard}>
          <Text style={styles.quoteLabel}>✦ Daily Inspiration</Text>
          <Text style={styles.quoteText}>"{quote.q}"</Text>
          <Text style={styles.quoteAuthor}>— {quote.a}</Text>
        </LinearGradient>
      </View>

      {/* Tip */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <Card glow style={{ padding: SPACING.md }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 13 }}>
            <View style={styles.tipIcon}><Text style={{ fontSize: 20 }}>{tip.icon}</Text></View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tipLabel}>Today's Tip</Text>
              <Text style={styles.tipText}><Text style={{ color: COLORS.em, fontFamily: FONTS.bodyB }}>{tip.bold}</Text> {tip.text}</Text>
            </View>
          </View>
        </Card>
      </View>

      {/* Tasks */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <View style={styles.sectionRow}>
          <Text style={styles.sectionTitle}>Today's Tasks</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View style={styles.progressBar}><View style={[styles.progressFill, { width: `${pct}%` }]} /></View>
            <Text style={styles.progressPct}>{pct}%</Text>
          </View>
        </View>
        <Card style={{ overflow: 'hidden' }}>
          {todos.length === 0
            ? <EmptyState icon="✅" title="All clear!" sub="Add tasks to get started" />
            : todos.slice(0, 4).map((item, i) => (
              <TouchableOpacity key={item.id} onPress={() => toggleTodo(item.id, item.done)} activeOpacity={0.7}
                style={[styles.todoRow, i < Math.min(todos.length, 4) - 1 && styles.todoDivider]}>
                <Checkbox checked={item.done} onPress={() => toggleTodo(item.id, item.done)} />
                <Text style={[styles.todoText, item.done && styles.todoTextDone]} numberOfLines={1}>{item.text}</Text>
                <Pill label={item.category || 'general'} size={9}
                  color={item.category === 'mind' ? COLORS.blue : item.category === 'body' ? COLORS.em : COLORS.gold} />
              </TouchableOpacity>
            ))
          }
          {todos.length > 4 && (
            <TouchableOpacity onPress={() => navigation.navigate('Tasks')} style={styles.seeMore}>
              <Text style={styles.seeMoreText}>+{todos.length - 4} more tasks →</Text>
            </TouchableOpacity>
          )}
        </Card>
      </View>

      {/* Quick Actions */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <Text style={[styles.sectionTitle, { marginBottom: 10 }]}>Quick Actions</Text>
        <View style={styles.actionsGrid}>
          {[
            { icon: '🌿', title: 'Talk to Coach', sub: 'Ask anything wellness', screen: 'Coach', glow: true },
            { icon: '📖', title: 'Write Journal', sub: 'Reflect on your day', screen: 'Journal' },
            { icon: '✅', title: 'Add Task', sub: 'Stay productive', screen: 'Tasks' },
            { icon: '👤', title: 'My Profile', sub: 'View progress', screen: 'Profile' },
          ].map((a, i) => (
            <TouchableOpacity key={i} onPress={() => navigation.navigate(a.screen)} activeOpacity={0.8}
              style={[styles.actionCard, a.glow && styles.actionCardGlow]}>
              <Text style={{ fontSize: 24, marginBottom: 6 }}>{a.icon}</Text>
              <Text style={[styles.actionTitle, a.glow && { color: COLORS.em }]}>{a.title}</Text>
              <Text style={styles.actionSub}>{a.sub}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Pro upsell */}
      {!isPro && (
        <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl }}>
          <ProBanner onPress={() => setShowPaywall(true)} />
        </View>
      )}
    </ScrollView>
  );
}

// ══════════════════════════════════════════
// TODO SCREEN
// ══════════════════════════════════════════
export function TodoScreen() {
  const { user, todos, setTodos, addTodo, removeTodo, isPro, setShowPaywall, session } = useStore();
  const [input, setInput] = useState('');
  const [cat, setCat] = useState('general');
  const [filter, setFilter] = useState('all');
  const [aiLoading, setAiLoading] = useState(false);

  useEffect(() => { loadTodos(); }, []);

  const loadTodos = async () => {
    if (!user) return;
    try { setTodos(await todoService.getAll(user.id)); } catch (e) { console.error(e); }
  };

  const add = async () => {
    if (!input.trim()) return;
    try {
      const todo = await todoService.create(user.id, input.trim(), cat);
      addTodo(todo); setInput('');
    } catch (e) { Alert.alert('Error', e.message); }
  };

  const toggle = async (id, done) => {
    try { await todoService.toggle(id, !done); useStore.getState().toggleTodo(id, !done); }
    catch (e) { Alert.alert('Error', e.message); }
  };

  const del = (id) => {
    Alert.alert('Delete Task', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        try { await todoService.delete(id); removeTodo(id); } catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  };

  const aiSort = async () => {
    if (!isPro) { setShowPaywall(true); return; }
    if (todos.length === 0) return;
    setAiLoading(true);
    try {
      const sorted = await aiService.prioritizeTasks(todos, useStore.getState().session);
      if (sorted) {
        const reordered = sorted.map(s => todos.find(t => t.id == s.id)).filter(Boolean);
        setTodos(reordered);
      }
    } catch (e) { console.error(e); }
    setAiLoading(false);
  };

  const filtered = todos.filter(t => filter === 'all' ? true : filter === 'done' ? t.done : !t.done);
  const done = todos.filter(t => t.done).length;
  const pct = todos.length ? Math.round((done / todos.length) * 100) : 0;

  return (
    <View style={styles.screen}>
      <View style={styles.header}>
        <View>
          <Text style={styles.pageTitle}>My Tasks</Text>
          <Text style={styles.pageSub}>{done} of {todos.length} completed today</Text>
        </View>
        <TouchableOpacity onPress={aiSort} disabled={aiLoading} activeOpacity={0.85}>
          <LinearGradient colors={[COLORS.emDim, COLORS.em]} style={styles.aiSortBtn}>
            {aiLoading ? <ActivityIndicator color="#080B10" size="small" />
              : <Text style={styles.aiSortText}>{isPro ? '✨ AI Sort' : '🔒 AI Sort'}</Text>}
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Progress ring */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <Card style={{ padding: SPACING.md, flexDirection: 'row', alignItems: 'center', gap: 20 }}>
          <View style={{ position: 'relative', width: 68, height: 68, flexShrink: 0 }}>
            <View style={[styles.ringBg, { width: 68, height: 68 }]}>
              <Text style={styles.ringText}>{pct}%</Text>
            </View>
          </View>
          <View>
            <Text style={styles.cardTitle}>{pct === 100 ? 'All done! 🎉' : pct > 50 ? 'Great progress!' : 'Keep going!'}</Text>
            <Text style={styles.cardSub}>{todos.length - done} tasks remaining</Text>
          </View>
        </Card>
      </View>

      {/* Category + input */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <View style={{ flexDirection: 'row', gap: 6, marginBottom: 8 }}>
          {['mind', 'body', 'growth', 'general'].map(c => (
            <TouchableOpacity key={c} onPress={() => setCat(c)} activeOpacity={0.7}
              style={[styles.catBtn, cat === c && styles.catBtnActive]}>
              <Text style={[styles.catBtnText, cat === c && { color: COLORS.em }]}>{c}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <TextInput value={input} onChangeText={setInput} onSubmitEditing={add}
            placeholder="Add a task..." placeholderTextColor={COLORS.sub}
            style={styles.taskInput} returnKeyType="done" />
          <TouchableOpacity onPress={add} activeOpacity={0.85}>
            <LinearGradient colors={[COLORS.emDim, COLORS.em]} style={styles.addBtn}>
              <Text style={{ color: '#080B10', fontSize: 22, fontWeight: '700' }}>+</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* Filters */}
      <View style={{ flexDirection: 'row', gap: 6, paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        {['all', 'pending', 'done'].map(f => (
          <TouchableOpacity key={f} onPress={() => setFilter(f)}
            style={[styles.filterBtn, filter === f && styles.filterBtnActive]}>
            <Text style={[styles.filterText, filter === f && { color: COLORS.em }]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: SPACING.md, paddingBottom: 24 }}>
        {filtered.length === 0
          ? <EmptyState icon="🌟" title="Nothing here!" sub="Add a task above" />
          : (
            <Card style={{ overflow: 'hidden' }}>
              {filtered.map((item, i) => (
                <View key={item.id} style={[styles.todoRowFull, i < filtered.length - 1 && styles.todoDivider]}>
                  <Checkbox checked={item.done} onPress={() => toggle(item.id, item.done)} />
                  <Text style={[styles.todoText, { flex: 1 }, item.done && styles.todoTextDone]}>{item.text}</Text>
                  <Pill label={item.category || 'general'} size={9}
                    color={item.category === 'mind' ? COLORS.blue : item.category === 'body' ? COLORS.em : COLORS.gold} />
                  <TouchableOpacity onPress={() => del(item.id)} style={{ padding: 6 }}>
                    <Text style={{ color: COLORS.sub, fontSize: 14 }}>✕</Text>
                  </TouchableOpacity>
                </View>
              ))}
            </Card>
          )
        }
      </ScrollView>
    </View>
  );
}

// ══════════════════════════════════════════
// CHAT SCREEN
// ══════════════════════════════════════════
export function ChatScreen() {
  const { user, chatMessages, addChatMessage, setChatMessages, profile, session, isPro, aiMsgUsedToday, incrementAiMsg, setShowPaywall } = useStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const SUGG = ['How to sleep better?', 'Motivate me 💪', 'Quick workout?', 'I feel stressed'];
  const limitReached = !isPro && aiMsgUsedToday >= FREE_LIMITS.aiMessagesPerDay;
  const remaining = FREE_LIMITS.aiMessagesPerDay - aiMsgUsedToday;

  useEffect(() => { loadHistory(); }, []);

  const loadHistory = async () => {
    if (!user) return;
    try {
      const history = await chatService.getHistory(user.id);
      if (history.length === 0) {
        addChatMessage({ role: 'assistant', content: `Hello ${profile?.full_name?.split(' ')[0] || 'there'}! I'm Twiki, your wellness coach 🌿\n\nI'm here to support your journey. What's on your mind?` });
      } else {
        setChatMessages(history);
      }
    } catch (e) { console.error(e); }
  };

  const send = async (msg) => {
    const text = msg || input.trim();
    if (!text || loading) return;
    if (limitReached) { setShowPaywall(true); return; }

    setInput('');
    const userMsg = { role: 'user', content: text };
    addChatMessage(userMsg);
    incrementAiMsg();
    if (user) { try { await chatService.saveMessage(user.id, 'user', text); } catch (e) { console.error(e); } }

    setLoading(true);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 100);

    try {
      const allMsgs = useStore.getState().chatMessages;
      const aiText = await aiService.chat(allMsgs, profile, session);
      const aiMsg = { role: 'assistant', content: aiText };
      addChatMessage(aiMsg);
      if (user) { try { await chatService.saveMessage(user.id, 'assistant', aiText); } catch (e) { console.error(e); } }
    } catch (e) {
      addChatMessage({ role: 'assistant', content: "Connection issue, please try again! 🙏" });
    }
    setLoading(false);
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: true }), 150);
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      {/* Header */}
      <View style={styles.chatHeader}>
        <View style={styles.coachAvatar}><Text style={{ fontSize: 22 }}>🌿</Text></View>
        <View style={{ flex: 1 }}>
          <Text style={styles.pageTitle}>Twiki Coach</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <View style={styles.onlineDot} />
            <Text style={styles.onlineText}>Online · AI powered</Text>
          </View>
        </View>
        {!isPro && (
          <View style={styles.msgCounter}>
            <Text style={[styles.msgCounterText, remaining <= 3 && { color: COLORS.red }]}>
              {remaining} left
            </Text>
          </View>
        )}
      </View>

      {/* Messages */}
      <ScrollView ref={scrollRef} style={{ flex: 1 }} contentContainerStyle={styles.msgList} showsVerticalScrollIndicator={false}>
        {chatMessages.map((m, i) => (
          <View key={i} style={[styles.msgRow, m.role === 'user' ? styles.msgRowUser : styles.msgRowAI]}>
            {m.role === 'assistant' && <View style={styles.aiAvatar}><Text style={{ fontSize: 14 }}>🌿</Text></View>}
            <View style={[styles.bubble, m.role === 'user' ? styles.bubbleUser : styles.bubbleAI]}>
              <Text style={[styles.bubbleText, m.role === 'user' && { color: '#080B10', fontFamily: FONTS.bodyM }]}>
                {m.content || m.text}
              </Text>
            </View>
          </View>
        ))}
        {loading && (
          <View style={[styles.msgRow, styles.msgRowAI]}>
            <View style={styles.aiAvatar}><Text style={{ fontSize: 14 }}>🌿</Text></View>
            <View style={[styles.bubbleAI, { paddingVertical: 16 }]}>
              <View style={{ flexDirection: 'row', gap: 4 }}>
                {[0, 1, 2].map(i => (
                  <View key={i} style={{ width: 6, height: 6, borderRadius: 99, backgroundColor: COLORS.em, opacity: 0.6 }} />
                ))}
              </View>
            </View>
          </View>
        )}
        {limitReached && (
          <TouchableOpacity onPress={() => setShowPaywall(true)} style={styles.limitBanner}>
            <Text style={{ fontSize: 18 }}>👑</Text>
            <Text style={styles.limitText}>Daily limit reached — Upgrade Pro for unlimited</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Suggestions */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.suggRow}>
        {SUGG.map(s => (
          <TouchableOpacity key={s} onPress={() => send(s)} style={styles.suggChip}>
            <Text style={styles.suggText}>{s}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Input */}
      <View style={styles.chatInputRow}>
        <TextInput value={input} onChangeText={setInput} onSubmitEditing={() => send()}
          placeholder={limitReached ? 'Upgrade Pro to continue...' : 'Ask your coach...'}
          placeholderTextColor={COLORS.sub} style={styles.chatInput}
          multiline maxLength={500} editable={!limitReached} />
        <TouchableOpacity onPress={() => send()} disabled={loading || limitReached} activeOpacity={0.85}>
          <LinearGradient colors={[COLORS.emDim, COLORS.em]}
            style={[styles.sendBtn, (loading || limitReached) && { opacity: 0.4 }]}>
            <Text style={{ color: '#080B10', fontSize: 16 }}>➤</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

// ══════════════════════════════════════════
// JOURNAL SCREEN
// ══════════════════════════════════════════
export function JournalScreen() {
  const { user, journalEntries, setJournalEntries, addJournalEntry, isPro, setShowPaywall, session } = useStore();
  const [text, setText] = useState('');
  const [mood, setMood] = useState(3);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [pIdx, setPIdx] = useState(0);

  const FREE_LIMIT = FREE_LIMITS.journalEntriesMonth;
  const usedThisMonth = journalEntries.length;
  const limitReached = !isPro && usedThisMonth >= FREE_LIMIT;
  const remaining = FREE_LIMIT - usedThisMonth;

  const PROMPTS = [
    'What are you grateful for today?', 'What did you accomplish? 🏆',
    'How is your energy?', 'What do you want to let go of?', 'Describe one moment of joy.',
  ];

  useEffect(() => { loadEntries(); }, []);
  const loadEntries = async () => {
    if (!user) return;
    try { setJournalEntries(await journalService.getAll(user.id)); } catch (e) { console.error(e); }
  };

  const save = async () => {
    if (!text.trim()) return;
    if (limitReached) { setShowPaywall(true); return; }
    setSaving(true);
    let aiAnalysis = null;

    if (isPro) {
      setAnalyzing(true);
      try { aiAnalysis = await aiService.analyzeJournal(text, session); setAnalysis(aiAnalysis); }
      catch (e) { console.error(e); }
      setAnalyzing(false);
    }

    try {
      const entry = await journalService.create(user.id, text.trim(), mood, aiAnalysis);
      addJournalEntry(entry);
      setText(''); setSaved(true);
      setTimeout(() => { setSaved(false); setAnalysis(null); }, 3500);
    } catch (e) { Alert.alert('Error', e.message); }
    finally { setSaving(false); }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.pageTitle}>Journal 📖</Text>
          <Text style={styles.pageSub}>{journalEntries.length} reflections · Your private space 🌙</Text>
        </View>

        {/* Free usage */}
        {!isPro && (
          <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
            {limitReached ? (
              <TouchableOpacity onPress={() => setShowPaywall(true)} style={styles.limitReachedCard}>
                <Text style={{ fontSize: 20 }}>👑</Text>
                <View style={{ flex: 1 }}>
                  <Text style={styles.limitReachedTitle}>Monthly limit reached</Text>
                  <Text style={styles.limitReachedSub}>Upgrade Pro for unlimited entries · $5/mo</Text>
                </View>
                <Text style={{ color: COLORS.gold, fontSize: 14 }}>→</Text>
              </TouchableOpacity>
            ) : (
              <View style={styles.usageBar}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={styles.usageText}>
                    <Text style={{ color: remaining <= 2 ? COLORS.red : COLORS.em, fontFamily: FONTS.bodyB }}>{remaining}</Text>
                    {' '}free {remaining === 1 ? 'entry' : 'entries'} left this month
                  </Text>
                  <TouchableOpacity onPress={() => setShowPaywall(true)}>
                    <Text style={{ color: COLORS.gold, fontSize: 12, fontFamily: FONTS.bodyB }}>Go Pro 👑</Text>
                  </TouchableOpacity>
                </View>
                <View style={styles.usageTrack}>
                  <View style={[styles.usageFill, {
                    width: `${(usedThisMonth / FREE_LIMIT) * 100}%`,
                    backgroundColor: remaining <= 2 ? COLORS.red : COLORS.em,
                  }]} />
                </View>
              </View>
            )}
          </View>
        )}

        {/* Prompt */}
        <TouchableOpacity onPress={() => setPIdx(p => (p + 1) % PROMPTS.length)} activeOpacity={0.8}
          style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
          <Card glow style={{ flexDirection: 'row', alignItems: 'center', gap: 12, padding: SPACING.md }}>
            <Text style={{ fontSize: 18 }}>💭</Text>
            <Text style={styles.promptText} numberOfLines={1}>{PROMPTS[pIdx]}</Text>
            <Text style={{ color: COLORS.sub, fontSize: 16 }}>↻</Text>
          </Card>
        </TouchableOpacity>

        {/* Mood */}
        <View style={styles.moodRowJournal}>
          <Text style={styles.moodRowLabel}>Mood:</Text>
          {MOODS.map((m, i) => (
            <TouchableOpacity key={i} onPress={() => setMood(i)} activeOpacity={0.7}
              style={[styles.moodBtnSmall, mood === i && styles.moodBtnSmallActive]}>
              <Text style={{ fontSize: 22 }}>{m.e}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Textarea */}
        <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
          <TextInput value={text} onChangeText={setText}
            placeholder="Write freely — this is your safe space 🌿"
            placeholderTextColor={COLORS.sub} style={styles.journalTextArea}
            multiline numberOfLines={5} textAlignVertical="top"
            editable={!limitReached} />
        </View>

        {/* AI Analysis — Pro */}
        {analyzing && (
          <View style={styles.analyzingRow}>
            <ActivityIndicator color={COLORS.em} size="small" />
            <Text style={styles.analyzingText}>Analyzing with AI...</Text>
          </View>
        )}

        {isPro && analysis && (
          <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
            <Card glow style={{ padding: SPACING.md }}>
              <Text style={styles.analysisLabel}>✨ AI Insights</Text>
              <Text style={styles.analysisText}>{analysis.insights}</Text>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8, marginTop: 8 }}>
                <Text style={{ fontSize: 15 }}>💡</Text>
                <Text style={styles.analysisSugg}>{analysis.suggestion}</Text>
              </View>
              {analysis.affirmation && (
                <Text style={styles.analysisAffirm}>"{analysis.affirmation}"</Text>
              )}
            </Card>
          </View>
        )}

        {/* AI locked for free */}
        {!isPro && text.length > 10 && !limitReached && (
          <TouchableOpacity onPress={() => setShowPaywall(true)}
            style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
            <View style={styles.aiLockedCard}>
              <Text style={{ fontSize: 18 }}>🔒</Text>
              <View style={{ flex: 1 }}>
                <Text style={styles.aiLockedTitle}>AI Analysis — Pro only</Text>
                <Text style={styles.aiLockedSub}>Mood detection · Insights · Suggestions</Text>
              </View>
              <Text style={{ color: COLORS.gold, fontSize: 11, fontFamily: FONTS.bodyB }}>$5/mo →</Text>
            </View>
          </TouchableOpacity>
        )}

        {/* Save button */}
        <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.md }}>
          <TouchableOpacity onPress={save} disabled={saving || analyzing} activeOpacity={0.85}>
            <LinearGradient
              colors={limitReached ? ['#C47D0E', COLORS.gold] : saved ? ['#16A349', COLORS.em] : [COLORS.emDim, COLORS.em]}
              style={[styles.saveBtn, (saving || analyzing) && { opacity: 0.6 }]}>
              <Text style={styles.saveBtnText}>
                {limitReached ? '👑 Upgrade to Save More'
                  : saving ? 'Saving...' : saved ? '✓ Entry Saved!' : isPro ? 'Save & Analyze' : 'Save Entry'}
              </Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Past entries */}
        <View style={{ paddingHorizontal: SPACING.md }}>
          <SectionTitle title="Past Reflections" />
          {journalEntries.length === 0
            ? <EmptyState icon="📖" title="No entries yet" sub="Start writing above!" />
            : journalEntries.map((e, i) => (
              <Card key={e.id} style={{ padding: SPACING.md, marginBottom: 10 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Text style={{ fontSize: 18 }}>{MOODS[e.mood]?.e || '😊'}</Text>
                  <Text style={styles.entryDate}>
                    {new Date(e.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                  </Text>
                  {e.ai_analysis?.mood && isPro && (
                    <Pill label={e.ai_analysis.mood} size={9}
                      color={e.ai_analysis.mood === 'positive' ? COLORS.em : e.ai_analysis.mood === 'negative' ? COLORS.red : COLORS.gold} />
                  )}
                </View>
                <Text style={styles.entryText}>{e.text}</Text>
                {isPro && e.ai_analysis?.insights && (
                  <Text style={styles.entryInsight}>💡 {e.ai_analysis.insights}</Text>
                )}
                {!isPro && e.ai_analysis && (
                  <TouchableOpacity onPress={() => setShowPaywall(true)} style={styles.entryLocked}>
                    <Text style={{ fontSize: 12 }}>🔒</Text>
                    <Text style={styles.entryLockedText}>Unlock AI insight — Pro $5/mo</Text>
                  </TouchableOpacity>
                )}
              </Card>
            ))
          }
        </View>
        <View style={{ height: 24 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ══════════════════════════════════════════
// PROFILE SCREEN
// ══════════════════════════════════════════
export function ProfileScreen() {
  const { user, profile, isPro, setIsPro, setShowPaywall, clearAuth } = useStore();
  const [notif, setNotif] = useState(true);
  const [dark, setDark] = useState(true);

  const BADGES = [
    { e: '🔥', l: '7-Day Streak', c: COLORS.gold }, { e: '💧', l: 'Hydration Pro', c: COLORS.blue },
    { e: '🧘', l: 'Mindful Week', c: COLORS.em },   { e: '🏃', l: 'Active Month', c: COLORS.orange },
    { e: '📖', l: 'Journal Keeper', c: COLORS.purple }, { e: '⭐', l: 'Early Adopter', c: COLORS.gold },
  ];

  const signOut = () => {
    Alert.alert('Sign Out', 'Are you sure?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        try { const { authService } = require('../services/supabase'); await authService.signOut(); clearAuth(); }
        catch (e) { Alert.alert('Error', e.message); }
      }},
    ]);
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      <View style={styles.header}>
        <Text style={styles.pageTitle}>Profile</Text>
      </View>

      {/* Profile Hero */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <LinearGradient
          colors={isPro ? ['rgba(245,200,66,0.15)', 'rgba(196,125,14,0.08)'] : ['rgba(16,217,160,0.12)', 'rgba(79,159,255,0.06)']}
          style={styles.profileHero}>
          <View style={{ position: 'relative', marginBottom: 12 }}>
            <View style={[styles.profileAvatar, { borderColor: isPro ? COLORS.gold + '60' : COLORS.em + '50' }]}>
              <Text style={{ fontSize: 36 }}>👤</Text>
            </View>
            {isPro && (
              <View style={styles.proBadge}>
                <Text style={{ fontSize: 10 }}>👑</Text>
              </View>
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
            <Text style={styles.profileName}>{profile?.full_name || 'Friend'}</Text>
            {isPro && <View style={styles.proTag}><Text style={styles.proTagText}>PRO</Text></View>}
          </View>
          <Text style={styles.profileSub}>Wellness Journey · Day {profile?.streak || 7} 🔥</Text>
          <View style={styles.profileStats}>
            {[{ n: '32', l: 'Workouts' }, { n: `${profile?.streak || 7}`, l: 'Streak' }, { n: '12', l: 'Journals' }, { n: '85%', l: 'Goal' }].map((s, i) => (
              <View key={i} style={[styles.profileStat, i < 3 && { borderRightWidth: 1, borderRightColor: COLORS.glassBd }]}>
                <Text style={[styles.profileStatNum, { color: isPro ? COLORS.gold : COLORS.em }]}>{s.n}</Text>
                <Text style={styles.profileStatLbl}>{s.l}</Text>
              </View>
            ))}
          </View>
        </LinearGradient>
      </View>

      {/* Pro Status */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        {isPro ? (
          <View style={styles.proActiveCard}>
            <Text style={{ fontSize: 24 }}>👑</Text>
            <View style={{ flex: 1 }}>
              <Text style={styles.proActiveTitle}>Twiki Pro Active</Text>
              <Text style={styles.proActiveSub}>Next billing: Apr 14, 2026 · $5.00</Text>
            </View>
            <TouchableOpacity onPress={() => setIsPro(false)}
              style={{ borderWidth: 1, borderColor: COLORS.faint, borderRadius: 8, padding: 6 }}>
              <Text style={{ color: COLORS.sub, fontSize: 11, fontFamily: FONTS.bodyM }}>Manage</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <ProBanner onPress={() => setShowPaywall(true)} />
        )}
      </View>

      {/* Goals */}
      {profile?.goals?.length > 0 && (
        <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
          <SectionTitle title="My Goals" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {profile.goals.map(g => <Pill key={g} label={g} color={COLORS.em} />)}
          </View>
        </View>
      )}

      {/* Badges */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm }}>
        <SectionTitle title="Achievements 🏆" />
        <View style={styles.badgesGrid}>
          {BADGES.map((b, i) => (
            <Card key={i} style={styles.badgeCard}>
              <Text style={{ fontSize: 26, marginBottom: 4 }}>{b.e}</Text>
              <Text style={[styles.badgeLbl, { color: b.c }]}>{b.l}</Text>
            </Card>
          ))}
        </View>
      </View>

      {/* Settings */}
      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.md }}>
        <SectionTitle title="Settings" />
        <Card style={{ overflow: 'hidden' }}>
          {[
            { icon: '🔔', label: 'Notifications', toggle: true, val: notif, set: setNotif },
            { icon: '🌙', label: 'Dark Mode', toggle: true, val: dark, set: setDark },
            { icon: '⏰', label: 'Daily Reminder', right: '7:00 AM' },
            { icon: '🌍', label: 'Language', right: 'English' },
            { icon: '🔒', label: 'Privacy Policy', right: '→' },
            { icon: 'ℹ️', label: 'About Twiki v2.0', right: '→' },
          ].map((s, i, arr) => (
            <View key={i}>
              <View style={styles.settingRow}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                  <Text style={{ fontSize: 18 }}>{s.icon}</Text>
                  <Text style={styles.settingLabel}>{s.label}</Text>
                </View>
                {s.toggle ? <Toggle value={s.val} onChange={s.set} /> : <Text style={styles.settingRight}>{s.right}</Text>}
              </View>
              {i < arr.length - 1 && <View style={{ height: 1, backgroundColor: COLORS.faint, marginHorizontal: SPACING.md }} />}
            </View>
          ))}
        </Card>
      </View>

      <View style={{ paddingHorizontal: SPACING.md, paddingBottom: SPACING.xl }}>
        <TouchableOpacity onPress={signOut}
          style={{ borderWidth: 1, borderColor: COLORS.red + '40', borderRadius: RADIUS.lg, padding: 13, alignItems: 'center' }}>
          <Text style={{ fontSize: 15, fontWeight: '700', color: COLORS.red, fontFamily: FONTS.bodyB }}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

// ══════════════════════════════════════════
// SHARED STYLES
// ══════════════════════════════════════════
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { paddingBottom: 32 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', padding: SPACING.md, paddingTop: SPACING.lg },
  dateText: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 4 },
  greetingText: { fontSize: 24, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display, letterSpacing: -0.3, lineHeight: 30 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.gold + '15', borderWidth: 1, borderColor: COLORS.gold + '30', borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  badgeText: { fontSize: 11, fontWeight: '700', fontFamily: FONTS.bodyB },
  avatarBox: { width: 48, height: 48, borderRadius: 16, backgroundColor: COLORS.em + '20', borderWidth: 1.5, borderColor: COLORS.em + '40', alignItems: 'center', justifyContent: 'center' },
  motivationText: { flex: 1, fontSize: 13, color: COLORS.text, lineHeight: 20, fontFamily: FONTS.body, fontStyle: 'italic' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display },
  cardSub: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 2 },
  moodBtn: { flex: 1, backgroundColor: 'rgba(255,255,255,0.03)', borderWidth: 1.5, borderColor: 'rgba(255,255,255,0.06)', borderRadius: RADIUS.md, padding: 8, alignItems: 'center', gap: 4 },
  moodBtnActive: { backgroundColor: COLORS.em + '20', borderColor: COLORS.em + '70' },
  moodLabel: { fontSize: 8, color: COLORS.sub, fontFamily: FONTS.bodyM, fontWeight: '600', letterSpacing: 0.2 },
  statsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm },
  statCard: { flex: 1, borderWidth: 1, borderRadius: 16, padding: 12, alignItems: 'center' },
  statNum: { fontSize: 18, fontWeight: '700', fontFamily: FONTS.display, lineHeight: 22 },
  statLbl: { fontSize: 9, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 3, letterSpacing: 0.2 },
  quoteCard: { borderRadius: 18, borderWidth: 1, borderColor: COLORS.em + '20', padding: SPACING.md },
  quoteLabel: { fontSize: 10, color: COLORS.em, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', fontFamily: FONTS.bodyB, marginBottom: 8 },
  quoteText: { fontSize: 15, color: COLORS.text, fontFamily: FONTS.displayR, fontStyle: 'italic', lineHeight: 22, marginBottom: 8 },
  quoteAuthor: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body },
  tipIcon: { width: 40, height: 40, borderRadius: 12, backgroundColor: COLORS.emGlow, borderWidth: 1, borderColor: COLORS.em + '30', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  tipLabel: { fontSize: 10, color: COLORS.em, fontWeight: '700', letterSpacing: 1, textTransform: 'uppercase', fontFamily: FONTS.bodyB, marginBottom: 5 },
  tipText: { fontSize: 13, color: COLORS.text, lineHeight: 20, fontFamily: FONTS.body },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  sectionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display },
  progressBar: { height: 4, width: 60, backgroundColor: COLORS.faint, borderRadius: 99, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.em, borderRadius: 99 },
  progressPct: { fontSize: 11, color: COLORS.em, fontWeight: '700', fontFamily: FONTS.bodyB, width: 28 },
  todoRow: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: SPACING.md },
  todoRowFull: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: SPACING.md },
  todoDivider: { borderBottomWidth: 1, borderBottomColor: COLORS.faint },
  todoText: { fontSize: 14, color: COLORS.text, fontFamily: FONTS.body },
  todoTextDone: { color: COLORS.sub, textDecorationLine: 'line-through' },
  seeMore: { padding: SPACING.sm, borderTopWidth: 1, borderTopColor: COLORS.faint, alignItems: 'center' },
  seeMoreText: { fontSize: 12, color: COLORS.em, fontFamily: FONTS.bodyM },
  actionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  actionCard: { width: '47.5%', backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, borderRadius: 16, padding: 14 },
  actionCardGlow: { backgroundColor: COLORS.em + '12', borderColor: COLORS.em + '40' },
  actionTitle: { fontSize: 13, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.bodyB, marginBottom: 2 },
  actionSub: { fontSize: 10, color: COLORS.sub, fontFamily: FONTS.body },
  pageTitle: { fontSize: 24, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display, letterSpacing: -0.3 },
  pageSub: { fontSize: 13, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 3 },
  ringBg: { backgroundColor: COLORS.card2, borderRadius: 99, alignItems: 'center', justifyContent: 'center', borderWidth: 5, borderColor: COLORS.em },
  ringText: { fontSize: 15, fontWeight: '700', color: COLORS.em, fontFamily: FONTS.bodyB },
  aiSortBtn: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md },
  aiSortText: { fontSize: 13, fontWeight: '700', color: '#080B10', fontFamily: FONTS.bodyB },
  catBtn: { flex: 1, padding: 8, backgroundColor: COLORS.card, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.glassBd, alignItems: 'center' },
  catBtnActive: { borderColor: COLORS.em + '60', backgroundColor: COLORS.em + '12' },
  catBtnText: { fontSize: 10, color: COLORS.sub, fontFamily: FONTS.bodyM, textTransform: 'capitalize' },
  taskInput: { flex: 1, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.text, fontSize: 14, fontFamily: FONTS.body },
  addBtn: { width: 46, height: 46, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  filterBtn: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.glassBd },
  filterBtnActive: { borderColor: COLORS.em + '50', backgroundColor: COLORS.em + '10' },
  filterText: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.bodyM },
  chatHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: SPACING.md, paddingTop: SPACING.lg, borderBottomWidth: 1, borderBottomColor: COLORS.faint },
  coachAvatar: { width: 44, height: 44, borderRadius: 14, backgroundColor: COLORS.emGlow, borderWidth: 1, borderColor: COLORS.em + '40', alignItems: 'center', justifyContent: 'center' },
  onlineDot: { width: 6, height: 6, borderRadius: 99, backgroundColor: COLORS.em },
  onlineText: { fontSize: 11, color: COLORS.em, fontFamily: FONTS.body },
  msgCounter: { backgroundColor: COLORS.faint, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 4 },
  msgCounterText: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.bodyM },
  msgList: { padding: SPACING.md, gap: 12 },
  msgRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 8 },
  msgRowUser: { justifyContent: 'flex-end' },
  msgRowAI: { justifyContent: 'flex-start' },
  aiAvatar: { width: 30, height: 30, borderRadius: 10, backgroundColor: COLORS.emGlow, borderWidth: 1, borderColor: COLORS.em + '30', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  bubble: { maxWidth: '75%', borderRadius: 16, padding: 12, paddingHorizontal: 14 },
  bubbleUser: { backgroundColor: COLORS.em, borderBottomRightRadius: 4 },
  bubbleAI: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, borderBottomLeftRadius: 4 },
  bubbleText: { fontSize: 14, color: COLORS.text, lineHeight: 20, fontFamily: FONTS.body },
  limitBanner: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.gold + '15', borderWidth: 1, borderColor: COLORS.gold + '30', borderRadius: RADIUS.md, padding: 12, marginTop: 8 },
  limitText: { flex: 1, fontSize: 12, color: COLORS.text, fontFamily: FONTS.body },
  suggRow: { paddingHorizontal: SPACING.md, paddingVertical: 8, gap: 8 },
  suggChip: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, borderRadius: RADIUS.full, paddingHorizontal: 12, paddingVertical: 7 },
  suggText: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.body },
  chatInputRow: { flexDirection: 'row', gap: 8, padding: SPACING.md, paddingTop: 8, borderTopWidth: 1, borderTopColor: COLORS.faint, alignItems: 'flex-end' },
  chatInput: { flex: 1, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, borderRadius: RADIUS.xl, padding: SPACING.md, color: COLORS.text, fontSize: 14, maxHeight: 100, fontFamily: FONTS.body },
  sendBtn: { width: 46, height: 46, borderRadius: RADIUS.md, alignItems: 'center', justifyContent: 'center' },
  limitReachedCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.gold + '12', borderWidth: 1, borderColor: COLORS.gold + '35', borderRadius: RADIUS.lg, padding: 14 },
  limitReachedTitle: { fontSize: 13, fontWeight: '700', color: COLORS.gold, fontFamily: FONTS.bodyB },
  limitReachedSub: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 2 },
  usageBar: { backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.glassBd, padding: 12 },
  usageText: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.body },
  usageTrack: { height: 3, backgroundColor: COLORS.faint, borderRadius: 99, overflow: 'hidden' },
  usageFill: { height: '100%', borderRadius: 99 },
  promptText: { flex: 1, fontSize: 13, color: COLORS.text, fontFamily: FONTS.body, fontStyle: 'italic' },
  moodRowJournal: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: SPACING.md, paddingBottom: SPACING.sm },
  moodRowLabel: { fontSize: 13, color: COLORS.sub, fontFamily: FONTS.body },
  moodBtnSmall: { padding: 5, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: 'transparent' },
  moodBtnSmallActive: { borderColor: COLORS.em + '50', backgroundColor: COLORS.em + '10' },
  journalTextArea: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, borderRadius: RADIUS.lg, padding: SPACING.md, color: COLORS.text, fontSize: 14, lineHeight: 22, minHeight: 130, fontFamily: FONTS.body },
  analyzingRow: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', padding: 8, paddingHorizontal: SPACING.md },
  analyzingText: { fontSize: 12, color: COLORS.em, fontFamily: FONTS.body },
  analysisLabel: { fontSize: 11, color: COLORS.em, fontWeight: '700', fontFamily: FONTS.bodyB, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 8 },
  analysisText: { fontSize: 13, color: COLORS.text, lineHeight: 20, fontFamily: FONTS.body, marginBottom: 4 },
  analysisSugg: { flex: 1, fontSize: 12, color: COLORS.sub, lineHeight: 18, fontFamily: FONTS.body },
  analysisAffirm: { fontSize: 13, color: COLORS.gold, fontStyle: 'italic', fontFamily: FONTS.displayR, marginTop: 10, textAlign: 'center' },
  aiLockedCard: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.gold + '08', borderWidth: 1, borderColor: COLORS.gold + '25', borderRadius: RADIUS.md, padding: 12 },
  aiLockedTitle: { fontSize: 12, fontWeight: '700', color: COLORS.gold, fontFamily: FONTS.bodyB },
  aiLockedSub: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 1 },
  saveBtn: { paddingVertical: 14, borderRadius: RADIUS.lg, alignItems: 'center' },
  saveBtnText: { fontSize: 15, fontWeight: '700', color: '#080B10', fontFamily: FONTS.bodyB },
  entryDate: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body },
  entryText: { fontSize: 13, color: COLORS.text, lineHeight: 20, fontFamily: FONTS.body },
  entryInsight: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body, fontStyle: 'italic', borderTopWidth: 1, borderTopColor: COLORS.faint, paddingTop: 8, marginTop: 8 },
  entryLocked: { flexDirection: 'row', alignItems: 'center', gap: 6, borderTopWidth: 1, borderTopColor: COLORS.faint, paddingTop: 8, marginTop: 8 },
  entryLockedText: { fontSize: 11, color: COLORS.gold, fontFamily: FONTS.bodyM, fontWeight: '600' },
  profileHero: { borderRadius: RADIUS.xl, borderWidth: 1, borderColor: COLORS.em + '20', padding: SPACING.lg, alignItems: 'center' },
  profileAvatar: { width: 76, height: 76, borderRadius: 22, backgroundColor: COLORS.emGlow, borderWidth: 2, alignItems: 'center', justifyContent: 'center' },
  proBadge: { position: 'absolute', bottom: -4, right: -4, width: 22, height: 22, borderRadius: 99, backgroundColor: COLORS.gold, alignItems: 'center', justifyContent: 'center' },
  profileName: { fontSize: 22, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display },
  proTag: { backgroundColor: COLORS.gold, borderRadius: 99, paddingHorizontal: 8, paddingVertical: 2 },
  proTagText: { fontSize: 10, fontWeight: '700', color: '#080B10', fontFamily: FONTS.bodyB },
  profileSub: { fontSize: 13, color: COLORS.sub, fontFamily: FONTS.body, marginBottom: SPACING.lg },
  profileStats: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: COLORS.glassBd, paddingTop: SPACING.md, width: '100%' },
  profileStat: { flex: 1, alignItems: 'center' },
  profileStatNum: { fontSize: 18, fontWeight: '700', fontFamily: FONTS.display },
  profileStatLbl: { fontSize: 10, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 2 },
  proActiveCard: { flexDirection: 'row', alignItems: 'center', gap: 12, backgroundColor: COLORS.gold + '12', borderWidth: 1, borderColor: COLORS.gold + '30', borderRadius: RADIUS.lg, padding: SPACING.md },
  proActiveTitle: { fontSize: 14, fontWeight: '700', color: COLORS.gold, fontFamily: FONTS.bodyB },
  proActiveSub: { fontSize: 11, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 2 },
  badgesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  badgeCard: { width: '30.5%', alignItems: 'center', padding: 12 },
  badgeLbl: { fontSize: 10, fontFamily: FONTS.bodyM, fontWeight: '600', textAlign: 'center' },
  settingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: SPACING.md },
  settingLabel: { fontSize: 14, color: COLORS.text, fontFamily: FONTS.body },
  settingRight: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.body },
});
