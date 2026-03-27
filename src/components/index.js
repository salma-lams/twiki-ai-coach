import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ActivityIndicator, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SPACING, SHADOWS } from '../theme';

export function Card({ children, style, glow, onPress }) {
  const W = onPress ? TouchableOpacity : View;
  return (
    <W onPress={onPress} activeOpacity={0.85} style={[styles.card, glow && styles.cardGlow, style]}>
      {children}
    </W>
  );
}

export function GradientBtn({ label, onPress, loading, disabled, style, gold }) {
  return (
    <TouchableOpacity onPress={onPress} disabled={disabled || loading} activeOpacity={0.85} style={style}>
      <LinearGradient
        colors={gold ? ['#C47D0E', COLORS.gold] : [COLORS.emDim, COLORS.em]}
        start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
        style={[styles.gradBtn, (disabled || loading) && { opacity: 0.5 }]}
      >
        {loading
          ? <ActivityIndicator color="#080B10" size="small" />
          : <Text style={[styles.gradBtnText, gold && { color: '#080B10' }]}>{label}</Text>
        }
      </LinearGradient>
    </TouchableOpacity>
  );
}

export function Pill({ label, color = COLORS.em, size = 10 }) {
  return (
    <View style={[styles.pill, { backgroundColor: color + '18', borderColor: color + '35' }]}>
      <Text style={[styles.pillText, { color, fontSize: size }]}>{label}</Text>
    </View>
  );
}

export function AuthInput({ label, value, onChangeText, placeholder, secureTextEntry, keyboardType, autoCapitalize }) {
  const [focused, setFocused] = useState(false);
  return (
    <View style={styles.inputGroup}>
      {label && <Text style={styles.inputLabel}>{label}</Text>}
      <TextInput
        value={value} onChangeText={onChangeText}
        placeholder={placeholder} placeholderTextColor={COLORS.sub}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType || 'default'}
        autoCapitalize={autoCapitalize || 'none'}
        autoCorrect={false}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={[styles.input, focused && styles.inputFocused]}
      />
    </View>
  );
}

export function Toggle({ value, onChange }) {
  return (
    <TouchableOpacity onPress={() => onChange(!value)} activeOpacity={0.8}
      style={[styles.toggle, value && styles.toggleOn]}>
      <View style={[styles.toggleThumb, value && styles.toggleThumbOn]} />
    </TouchableOpacity>
  );
}

export function Checkbox({ checked, onPress, size = 22 }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.7}
      style={[styles.checkbox, { width: size, height: size, borderRadius: size * 0.32 }, checked && styles.checkboxChecked]}>
      {checked && <Text style={{ color: '#080B10', fontSize: size * 0.55, fontWeight: '800' }}>✓</Text>}
    </TouchableOpacity>
  );
}

export function SectionTitle({ title, right, onRight }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {right && <TouchableOpacity onPress={onRight}><Text style={styles.sectionRight}>{right}</Text></TouchableOpacity>}
    </View>
  );
}

export function EmptyState({ icon, title, sub }) {
  return (
    <View style={styles.empty}>
      <Text style={styles.emptyIcon}>{icon}</Text>
      <Text style={styles.emptyTitle}>{title}</Text>
      {sub && <Text style={styles.emptySub}>{sub}</Text>}
    </View>
  );
}

export function ProBanner({ onPress }) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.85} style={styles.proBanner}>
      <LinearGradient colors={['#C47D0E', COLORS.gold]} style={styles.proBannerGrad}>
        <Text style={{ fontSize: 18 }}>👑</Text>
        <View style={{ flex: 1 }}>
          <Text style={styles.proBannerTitle}>Upgrade to Twiki Pro</Text>
          <Text style={styles.proBannerSub}>Unlimited AI · Deep analysis · $5/month</Text>
        </View>
        <Text style={{ color: '#080B10', fontSize: 16 }}>→</Text>
      </LinearGradient>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card, borderWidth: 1,
    borderColor: COLORS.glassBd, borderRadius: RADIUS.lg,
    ...SHADOWS.card,
  },
  cardGlow: {
    borderColor: COLORS.em + '35',
    shadowColor: COLORS.em, shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 16, elevation: 8,
  },
  gradBtn: {
    paddingVertical: 14, paddingHorizontal: 20,
    borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center',
  },
  gradBtnText: { fontSize: 15, fontWeight: '700', color: '#080B10', fontFamily: FONTS.bodyB },
  pill: { borderWidth: 1, borderRadius: RADIUS.full, paddingHorizontal: 10, paddingVertical: 3 },
  pillText: { fontWeight: '600', fontFamily: FONTS.bodyM },
  inputGroup: { marginBottom: SPACING.md },
  inputLabel: { fontSize: 13, color: COLORS.sub, fontFamily: FONTS.bodyM, marginBottom: 6 },
  input: {
    backgroundColor: COLORS.card2, borderWidth: 1, borderColor: COLORS.glassBd,
    borderRadius: RADIUS.md, padding: SPACING.md, color: COLORS.text,
    fontSize: 14, fontFamily: FONTS.body,
  },
  inputFocused: { borderColor: COLORS.em + '60' },
  toggle: {
    width: 46, height: 26, borderRadius: RADIUS.full,
    backgroundColor: COLORS.faint, justifyContent: 'center', padding: 3,
  },
  toggleOn: { backgroundColor: COLORS.emDim },
  toggleThumb: { width: 20, height: 20, borderRadius: RADIUS.full, backgroundColor: COLORS.sub, alignSelf: 'flex-start' },
  toggleThumbOn: { backgroundColor: COLORS.em, alignSelf: 'flex-end' },
  checkbox: { borderWidth: 2, borderColor: COLORS.em, alignItems: 'center', justifyContent: 'center' },
  checkboxChecked: { backgroundColor: COLORS.em },
  sectionRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: SPACING.sm },
  sectionTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display },
  sectionRight: { fontSize: 13, color: COLORS.em, fontFamily: FONTS.bodyM },
  empty: { alignItems: 'center', paddingVertical: 48 },
  emptyIcon: { fontSize: 44, marginBottom: 12 },
  emptyTitle: { fontSize: 17, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display, marginBottom: 6 },
  emptySub: { fontSize: 13, color: COLORS.sub, fontFamily: FONTS.body, textAlign: 'center' },
  proBanner: { borderRadius: RADIUS.lg, overflow: 'hidden', ...SHADOWS.gold },
  proBannerGrad: {
    flexDirection: 'row', alignItems: 'center', gap: 12,
    padding: SPACING.md, borderRadius: RADIUS.lg,
  },
  proBannerTitle: { fontSize: 14, fontWeight: '700', color: '#080B10', fontFamily: FONTS.bodyB },
  proBannerSub: { fontSize: 11, color: 'rgba(0,0,0,0.6)', fontFamily: FONTS.body, marginTop: 2 },
});
