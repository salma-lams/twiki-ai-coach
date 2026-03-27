import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, KeyboardAvoidingView, Platform, Alert, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { COLORS, FONTS, RADIUS, SPACING, SHADOWS } from '../theme';
import { AuthInput, GradientBtn } from '../components';
import { authService } from '../services/supabase';
import { useStore } from '../store';

function Logo() {
  return (
    <View style={styles.logoSection}>
      <LinearGradient colors={[COLORS.emDim, COLORS.em]} style={styles.logoGrad}>
        <Text style={{ fontSize: 36 }}>🌿</Text>
      </LinearGradient>
      <Text style={styles.logoTitle}>Twiki</Text>
      <Text style={styles.logoSub}>Your wellness journey starts here</Text>
    </View>
  );
}

// ── LOGIN ─────────────────────────────────────────────
export function LoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, setSession } = useStore();

  const login = async () => {
    if (!email || !pass) return Alert.alert('Error', 'Please fill in all fields');
    setLoading(true);
    try {
      const data = await authService.signIn(email, pass);
      setUser(data.user); setSession(data.session);
    } catch (e) { Alert.alert('Login Failed', e.message); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Logo />
        <View style={styles.form}>
          <Text style={styles.formTitle}>Welcome back</Text>
          <AuthInput label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
          <AuthInput label="Password" value={pass} onChangeText={setPass} placeholder="Your password" secureTextEntry />
          <TouchableOpacity onPress={() => navigation.navigate('ResetPassword')} style={styles.forgotBtn}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>
          <GradientBtn label={loading ? 'Signing in...' : 'Sign In'} onPress={login} loading={loading} style={styles.btn} />
          <View style={styles.divRow}>
            <View style={styles.div} /><Text style={styles.divText}>or</Text><View style={styles.div} />
          </View>
          {['G  Continue with Google', '🍎  Continue with Apple'].map(s => (
            <TouchableOpacity key={s} style={styles.socialBtn} activeOpacity={0.8}>
              <Text style={styles.socialText}>{s}</Text>
            </TouchableOpacity>
          ))}
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── SIGNUP ────────────────────────────────────────────
export function SignupScreen({ navigation }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const { setUser, setSession } = useStore();

  const signup = async () => {
    if (!name || !email || !pass) return Alert.alert('Error', 'Please fill in all fields');
    if (pass !== confirm) return Alert.alert('Error', 'Passwords do not match');
    if (pass.length < 6) return Alert.alert('Error', 'Password must be at least 6 characters');
    setLoading(true);
    try {
      const data = await authService.signUp(email, pass, name);
      setUser(data.user); setSession(data.session);
    } catch (e) { Alert.alert('Sign Up Failed', e.message); }
    finally { setLoading(false); }
  };

  return (
    <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Logo />
        <View style={styles.form}>
          <Text style={styles.formTitle}>Create account</Text>
          <AuthInput label="Full Name" value={name} onChangeText={setName} placeholder="Your name" autoCapitalize="words" />
          <AuthInput label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
          <AuthInput label="Password" value={pass} onChangeText={setPass} placeholder="Min. 6 characters" secureTextEntry />
          <AuthInput label="Confirm Password" value={confirm} onChangeText={setConfirm} placeholder="Repeat password" secureTextEntry />
          <GradientBtn label={loading ? 'Creating...' : 'Create Account'} onPress={signup} loading={loading} style={styles.btn} />
          <Text style={styles.terms}>
            By signing up you agree to our <Text style={{ color: COLORS.em }}>Terms</Text> and <Text style={{ color: COLORS.em }}>Privacy Policy</Text>
          </Text>
        </View>
        <View style={styles.footer}>
          <Text style={styles.footerText}>Already have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.footerLink}>Sign In</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

// ── RESET PASSWORD ────────────────────────────────────
export function ResetPasswordScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const reset = async () => {
    if (!email) return Alert.alert('Error', 'Please enter your email');
    setLoading(true);
    try { await authService.resetPassword(email); setSent(true); }
    catch (e) { Alert.alert('Error', e.message); }
    finally { setLoading(false); }
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginBottom: SPACING.lg }}>
          <Text style={{ color: COLORS.em, fontFamily: FONTS.bodyM, fontSize: 14 }}>← Back</Text>
        </TouchableOpacity>
        <View style={styles.logoSection}>
          <Text style={{ fontSize: 56 }}>🔑</Text>
          <Text style={styles.logoTitle}>Reset Password</Text>
          <Text style={styles.logoSub}>{sent ? 'Check your email for a reset link' : "We'll send you a reset link"}</Text>
        </View>
        <View style={styles.form}>
          {!sent ? (
            <>
              <AuthInput label="Email" value={email} onChangeText={setEmail} placeholder="you@example.com" keyboardType="email-address" />
              <GradientBtn label={loading ? 'Sending...' : 'Send Reset Link'} onPress={reset} loading={loading} style={styles.btn} />
            </>
          ) : (
            <View style={styles.successCard}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>✅</Text>
              <Text style={{ fontSize: 15, color: COLORS.text, fontFamily: FONTS.bodyM, textAlign: 'center' }}>Email sent! Check your inbox.</Text>
              <GradientBtn label="Back to Login" onPress={() => navigation.navigate('Login')} style={{ marginTop: SPACING.md }} />
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.bg },
  scroll: { flexGrow: 1, padding: SPACING.md, justifyContent: 'center' },
  logoSection: { alignItems: 'center', paddingVertical: SPACING.xl },
  logoGrad: {
    width: 80, height: 80, borderRadius: 24,
    alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    shadowColor: COLORS.em, shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.4, shadowRadius: 20, elevation: 12,
  },
  logoTitle: { fontSize: 30, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display, marginBottom: 6 },
  logoSub: { fontSize: 14, color: COLORS.sub, fontFamily: FONTS.body, textAlign: 'center' },
  form: {
    backgroundColor: COLORS.card, borderRadius: RADIUS.xl,
    borderWidth: 1, borderColor: COLORS.glassBd,
    padding: SPACING.lg, marginBottom: SPACING.md,
  },
  formTitle: { fontSize: 22, fontWeight: '700', color: COLORS.text, fontFamily: FONTS.display, marginBottom: SPACING.lg },
  btn: { borderRadius: RADIUS.lg, marginBottom: SPACING.md },
  forgotBtn: { alignSelf: 'flex-end', marginBottom: SPACING.md },
  forgotText: { fontSize: 13, color: COLORS.em, fontFamily: FONTS.bodyM },
  divRow: { flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md },
  div: { flex: 1, height: 1, backgroundColor: COLORS.glassBd },
  divText: { fontSize: 12, color: COLORS.sub, fontFamily: FONTS.body, marginHorizontal: SPACING.md },
  socialBtn: {
    backgroundColor: COLORS.card2, borderWidth: 1, borderColor: COLORS.glassBd,
    borderRadius: RADIUS.lg, paddingVertical: 13, alignItems: 'center', marginBottom: SPACING.sm,
  },
  socialText: { fontSize: 14, color: COLORS.text, fontFamily: FONTS.bodyM },
  footer: { flexDirection: 'row', justifyContent: 'center', paddingVertical: SPACING.md },
  footerText: { fontSize: 14, color: COLORS.sub, fontFamily: FONTS.body },
  footerLink: { fontSize: 14, color: COLORS.em, fontFamily: FONTS.bodyB },
  terms: { fontSize: 11, color: COLORS.sub, textAlign: 'center', fontFamily: FONTS.body, lineHeight: 18 },
  successCard: { alignItems: 'center', padding: SPACING.md },
});
