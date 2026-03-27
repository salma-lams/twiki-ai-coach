export const COLORS = {
  bg:       '#080B10',
  bg2:      '#0C1018',
  card:     '#0F1520',
  card2:    '#141C2A',
  glassBd:  'rgba(255,255,255,0.08)',
  em:       '#10D9A0',
  emDim:    '#0A8F69',
  emGlow:   'rgba(16,217,160,0.15)',
  emGlow2:  'rgba(16,217,160,0.06)',
  gold:     '#F5C842',
  goldDark: '#C47D0E',
  text:     '#EEF2F8',
  sub:      '#8A9BB5',
  faint:    '#1E2A3A',
  red:      '#FF6B6B',
  blue:     '#4F9FFF',
  purple:   '#A78BFA',
  orange:   '#FB923C',
};

export const FONTS = {
  display:  'PlayfairDisplay_700Bold',
  displayR: 'PlayfairDisplay_400Regular',
  body:     'DMSans_400Regular',
  bodyM:    'DMSans_500Medium',
  bodyB:    'DMSans_700Bold',
};

export const RADIUS = {
  sm: 8, md: 14, lg: 18, xl: 24, xxl: 32, full: 999,
};

export const SPACING = {
  xs: 4, sm: 8, md: 16, lg: 24, xl: 32,
};

export const SHADOWS = {
  em: {
    shadowColor: '#10D9A0',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 10,
  },
  gold: {
    shadowColor: '#F5C842',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 10,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 6,
  },
};

// Free plan limits
export const FREE_LIMITS = {
  aiMessagesPerDay:    10,
  journalEntriesMonth: 5,
};
