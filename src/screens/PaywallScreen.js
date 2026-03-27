// src/screens/PaywallScreen.js — With Real Stripe Integration
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SPACING } from '../theme';
import { Card } from '../components';
import { stripeService } from '../services/stripe';
import { profileService } from '../services/supabase';
import { useStore } from '../store';

const PRO_FEATURES = [
  { e: '🤖', l: 'Unlimited AI Coach messages' },
  { e: '📊', l: 'Deep journal mood analysis' },
  { e: '✨', l: 'Smart task AI prioritization' },
  { e: '📈', l: 'Advanced analytics & charts' },
  { e: '🔔', l: 'Smart push notifications' },
  { e: '💾', l: 'Unlimited journal & history' },
  { e: '🎨', l: 'Exclusive Pro themes' },
  { e: '⚡', l: 'Priority AI response speed' },
];

export default function PaywallScreen({ onClose, onUpgrade }) {
  const { user, session, setIsPro } = useStore();
  const [loading, setLoading] = useState(false);

  const handleUpgrade = async () => {
    if (!user) return Alert.alert('Error', 'Please login first');
    setLoading(true);
    try {
      const { sessionId, result } = await stripeService.startCheckout(user.id, user.email, session);
      if (result.type !== 'cancel') {
        const success = await stripeService.verifyPayment(sessionId, session);
        if (success) {
          await profileService.upsert(user.id, { is_pro: true, pro_since: new Date().toISOString() });
          setIsPro(true);
          onUpgrade();
          Alert.alert('🎉 Welcome to Pro!', 'Your 7-day free trial has started!');
        } else {
          Alert.alert('Payment Issue', 'Not confirmed yet. Try again.');
        }
      }
    } catch (e) {
      Alert.alert('Error', e.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.closeRow}>
        <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
          <Text style={{ color: COLORS.sub, fontSize: 16 }}>✕</Text>
        </TouchableOpacity>
      </View>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <LinearGradient colors={['#C47D0E', COLORS.gold]} style={styles.heroIcon}>
            <Text style={{ fontSize: 32 }}>👑</Text>
          </LinearGradient>
          <Text style={styles.heroTitle}>Twiki <Text style={{ color: COLORS.gold }}>Pro</Text></Text>
          <Text style={styles.heroSub}>Unlock unlimited AI coaching and premium features.</Text>
        </View>
        <LinearGradient colors={['rgba(245,200,66,0.12)', 'rgba(245,200,66,0.05)']} style={styles.priceCard}>
          <View style={styles.priceRow}>
            <Text style={styles.priceDollar}>$</Text>
            <Text style={styles.priceNum}>5</Text>
            <Text style={styles.pricePer}>/month</Text>
          </View>
          <Text style={styles.priceSub}>Cancel anytime · No hidden fees</Text>
          <View style={styles.trialBadge}><Text style={styles.trialText}>🎁 7-day free trial</Text></View>
        </LinearGradient>
        <Text style={styles.featuresLabel}>Everything included:</Text>
        <View style={styles.featuresGrid}>
          {PRO_FEATURES.map((f, i) => (
            <Card key={i} style={styles.featureCard}>
              <Text style={{ fontSize: 20, marginBottom: 6 }}>{f.e}</Text>
              <Text style={styles.featureText}>{f.l}</Text>
            </Card>
          ))}
        </View>
        <Card style={styles.compareCard}>
          <View style={{ flexDirection: 'row' }}>
            <View style={styles.compareCol}>
              <Text style={[styles.compareHeader, { color: COLORS.sub }]}>FREE</Text>
              {['10 AI msgs/day', '5 journal/month', 'No AI analysis', 'Basic tasks'].map((t, i) => (
                <View key={i} style={styles.compareRow}><Text style={{ color: COLORS.red, fontSize: 11 }}>✕</Text><Text style={styles.compareText}>{t}</Text></View>
              ))}
            </View>
            <View style={[styles.compareCol, { borderLeftWidth: 1, borderLeftColor: COLORS.faint, paddingLeft: 16 }]}>
              <Text style={[styles.compareHeader, { color: COLORS.gold }]}>PRO 👑</Text>
              {['Unlimited AI', 'Unlimited journal', 'Full AI analysis', 'AI smart tasks'].map((t, i) => (
                <View key={i} style={styles.compareRow}><Text style={{ color: COLORS.em, fontSize: 11 }}>✓</Text><Text style={[styles.compareText, { color: COLORS.text }]}>{t}</Text></View>
              ))}
            </View>
          </View>
        </Card>
        <TouchableOpacity onPress={handleUpgrade} disabled={loading} activeOpacity={0.85}>
          <LinearGradient colors={['#C47D0E', COLORS.gold]} style={styles.ctaBtn}>
            {loading ? <ActivityIndicator color="#080B10" size="small" /> : (
              <>
                <Text style={styles.ctaBtnText}>🚀 Start Free Trial</Text>
                <Text style={styles.ctaBtnSub}>7 days free · then $5/month · Stripe secured 🔒</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>
        <View style={styles.trustRow}>
          {['🔒 Secure payment', '✅ Cancel anytime', '💳 Stripe powered'].map((t, i) => (
            <View key={i} style={styles.trustBadge}><Text style={styles.trustText}>{t}</Text></View>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bg },
  closeRow: { flexDirection: 'row', justifyContent: 'flex-end', padding: SPACING.md },
  closeBtn: { width: 34, height: 34, borderRadius: 99, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.glassBd, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: SPACING.md, paddingBottom: SPACING.xl },
  hero: { alignItems: 'center', marginBottom: SPACING.lg },
  heroIcon: { width: 76, height: 76, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: COLORS.gold, shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 12 },
  heroTitle: { fontSize: 26, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display, marginBottom: 8 },
  heroSub: { fontSize: 14, color: COLORS.sub, fontFamily: FONTS.body, textAlign: 'center', lineHeight: 21 },
  priceCard: { borderRadius: 24, borderWidth: 1, borderColor: COLORS.gold + '40', padding: SPACING.lg, alignItems: 'center', marginBottom: SPACING.lg },
  priceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  priceDollar: { fontSize: 14, color: COLORS.gold, fontFamily: FONTS.bodyB },
  priceNum: { fontSize: 48, fontWeight: '700', color: COLORS.gold, fontFamily: FONTS.display, lineHeight: 54 },
  pricePer: { fontSize: 15, color: COLORS.sub, fontFamily: FONTS.body },
  priceSub: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.body, marginTop: 6 },
  trialBadge: { marginTop: 12, backgroundColor: COLORS.gold + '20', borderRadius: 99, paddingHorizontal: 14, paddingVertical: 4, borderWidth: 1, borderColor: COLORS.gold + '40' },
  trialText: { fontSize: 12, color: COLORS.gold, fontFamily: FONTS.bodyB },
  featuresLabel: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.bodyM, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12 },
  featuresGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: SPACING.lg },
  featureCard: { width: '47.5%', alignItems: 'center', padding: 14 },
  featureText: { fontSize: 11, color: COLORS.text, fontFamily: FONTS.body, textAlign: 'center', lineHeight: 16 },
  compareCard: { padding: SPACING.md, marginBottom: SPACING.lg },
  compareCol: { flex: 1 },
  compareHeader: { fontSize: 11, fontWeight: '700', fontFamily: FONTS.bodyB, letterSpacing: 0.5, textTransform: 'uppercase', marginBottom: 12 },
  compareRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  compareText: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.body },
  ctaBtn: { paddingVertical: 18, borderRadius: 18, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.gold, shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 20, elevation: 12, marginBottom: 16, gap: 4 },
  ctaBtnText: { fontSize: 17, fontWeight: '700', color: '#080B10', fontFamily: FONTS.bodyB },
  ctaBtnSub: { fontSize: 11, color: 'rgba(0,0,0,0.6)', fontFamily: FONTS.body },
  trustRow: { flexDirection: 'row', gap: 6, justifyContent: 'center', flexWrap: 'wrap' },
  trustBadge: { backgroundColor: COLORS.card, borderRadius: 99, paddingHorizontal: 10, paddingVertical: 5, borderWidth: 1, borderColor: COLORS.glassBd },
  trustText: { fontSize: 10, color: COLORS.sub, fontFamily: FONTS.body },
});
