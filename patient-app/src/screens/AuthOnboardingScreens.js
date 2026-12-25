import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Image, KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, BrandLogo, Card, PrimaryButton, SecondaryButton } from '../components/UI';
import { authService } from '../services/authService';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

export function SplashScreen({ onFinish }) {
  useEffect(() => {
    const t = setTimeout(onFinish, 1400);
    return () => clearTimeout(t);
  }, [onFinish]);

  return (
    <View style={styles.splash}>
      <View style={styles.splashCard}>
        <BrandLogo size={88} />
        <AppText style={styles.splashTitle}>HealCare</AppText>
        <AppText style={styles.splashSub}>Your Health, Our Priority</AppText>
      </View>
      <AppText style={styles.splashFoot}>PATIENT CARE ECOSYSTEM</AppText>
    </View>
  );
}

export function OnboardingScreen({ onDone }) {
  return (
    <ScrollView contentContainerStyle={styles.welcomeScroll} style={styles.welcomeContainer} showsVerticalScrollIndicator={false}>
      <View style={styles.skipRow}>
        <BrandLogo size={38} />
        <TouchableOpacity onPress={onDone} style={styles.skipPill}>
          <AppText style={styles.skipText}>Skip</AppText>
        </TouchableOpacity>
      </View>

      <View style={styles.welcomeHero}>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <AppText style={styles.welcomeTitle}>Your Health{'\n'}Our Priority</AppText>
          <AppText style={styles.welcomeDesc}>Advanced healthcare for a better and healthier you.</AppText>
          <PrimaryButton label="Get Started →" onPress={onDone} style={{ marginTop: 18, alignSelf: 'flex-start', paddingHorizontal: 22 }} />
        </View>
        <Image source={require('../../assets/hero-doctor.jpg')} style={styles.welcomeImg} resizeMode="cover" />
      </View>

      <Card style={styles.trustedCard}>
        <View>
          <AppText style={styles.trustedLbl}>Trusted by</AppText>
          <AppText style={styles.trustedVal}>2M+ Users</AppText>
        </View>
        <View style={styles.avatarStack}>
          <Image source={require('../../assets/doctor-rajesh.jpg')} style={styles.stackImg} />
          <Image source={require('../../assets/doctor-priya.jpg')} style={[styles.stackImg, { marginLeft: -10 }]} />
          <View style={[styles.stackPlus, { marginLeft: -10 }]}>
            <AppText style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 13 }}>+</AppText>
          </View>
        </View>
      </Card>

      <View style={styles.featureRow}>
        {[
          { icon: '🩺', label: 'Find Doctors', bg: COLORS.tealSoft },
          { icon: '📅', label: 'Book\nAppointment', bg: COLORS.skySoft },
          { icon: '💬', label: '24/7\nSupport', bg: COLORS.indigoSoft },
        ].map((f) => (
          <Card key={f.label} style={styles.featureCard} onPress={onDone}>
            <View style={[styles.featureIcon, { backgroundColor: f.bg }]}>
              <AppText style={{ fontSize: 20 }}>{f.icon}</AppText>
            </View>
            <AppText style={styles.featureLabel}>{f.label}</AppText>
          </Card>
        ))}
      </View>
    </ScrollView>
  );
}

export function OtpLoginScreen({ onAuthenticated }) {
  const [mode, setMode] = useState('email'); // 'email' | 'phone'
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('9876543210');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [devHint, setDevHint] = useState('');
  const [statusNote, setStatusNote] = useState('');
  const [loading, setLoading] = useState(false);
  const [offlineFallback, setOfflineFallback] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const t = setTimeout(() => setCooldown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const handleSendOtp = async () => {
    setError('');
    setStatusNote('');
    setOfflineFallback(false);

    if (mode === 'email') {
      const cleanedEmail = email.trim().toLowerCase();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanedEmail)) {
        setError('Enter a valid email address.');
        return;
      }
      setLoading(true);
      try {
        const res = await authService.sendEmailOtp(cleanedEmail);
        setOtpSent(true);
        setCooldown(res?.data?.cooldownSeconds || 30);
        if (res?.data?.emailSent) {
          setDevHint('');
          setStatusNote(`OTP sent to ${cleanedEmail}. Check your inbox/spam.`);
        } else if (res?.data?.devOtp) {
          setDevHint(`Dev OTP: ${res.data.devOtp}`);
          setOtp(String(res.data.devOtp));
        }
      } catch (err) {
        if (err?.status === 0 || err?.status === 503) {
          setOfflineFallback(true);
          setError('Backend is not reachable right now. Continue in Demo Preview.');
        } else {
          setError(err?.message || 'Failed to send Email OTP.');
        }
      } finally {
        setLoading(false);
      }
      return;
    }

    const cleaned = phone.replace(/\D/g, '');
    if (!/^[6-9]\d{9}$/.test(cleaned)) {
      setError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    setLoading(true);
    try {
      const res = await authService.sendOtp(cleaned);
      setOtpSent(true);
      setCooldown(res?.data?.cooldownSeconds || 30);
      if (res?.data?.devOtp) {
        setDevHint(`Dev OTP: ${res.data.devOtp}`);
        setOtp(String(res.data.devOtp));
      } else {
        setDevHint('');
      }
    } catch (err) {
      if (err?.status === 0 || err?.status === 503) {
        setOfflineFallback(true);
        setError('Backend/MongoDB is not reachable right now. Start backend or continue in Demo Preview.');
      } else {
        setError(err?.message || 'Failed to send OTP.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async () => {
    if (!/^\d{4,6}$/.test(otp.trim())) {
      setError('Enter the 4-digit OTP.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      if (mode === 'email') {
        const cleanedEmail = email.trim().toLowerCase();
        const res = await authService.verifyEmailOtp(cleanedEmail, otp.trim());
        const data = res?.data || {};
        onAuthenticated({
          email: cleanedEmail,
          phone: data.user?.phone || '',
          token: data.token || null,
          refreshToken: data.refreshToken || null,
          user: data.user || null,
          isNewUser: Boolean(data.isNewUser),
        });
      } else {
        const cleaned = phone.replace(/\D/g, '');
        const res = await authService.verifyOtp(cleaned, otp.trim());
        const data = res?.data || {};
        onAuthenticated({
          phone: cleaned,
          token: data.token || null,
          refreshToken: data.refreshToken || null,
          user: data.user || null,
          isNewUser: Boolean(data.isNewUser),
        });
      }
    } catch (err) {
      if (err?.status === 0 || err?.status === 503) {
        setOfflineFallback(true);
        setError('Backend/MongoDB unavailable. You can still preview offline.');
      } else {
        setError(err?.message || 'Invalid or expired OTP.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.authScroll}>
        <View style={styles.authBrand}>
          <BrandLogo size={54} />
          <AppText style={styles.authTitle}>Welcome to HealCare</AppText>
          <AppText style={styles.authSub}>Sign in with Email OTP (Nodemailer) or Mobile OTP to access your care dashboard.</AppText>
        </View>

        <Card>
          <View style={styles.modeSwitch}>
            {[
              { key: 'email', label: 'Email OTP' },
              { key: 'phone', label: 'Mobile OTP' },
            ].map((tab) => (
              <TouchableOpacity
                key={tab.key}
                onPress={() => { setMode(tab.key); setOtpSent(false); setOtp(''); setError(''); setStatusNote(''); setDevHint(''); }}
                style={[styles.modeTab, mode === tab.key && styles.modeTabActive]}
              >
                <AppText style={[styles.modeTabTxt, mode === tab.key && styles.modeTabTxtActive]}>{tab.label}</AppText>
              </TouchableOpacity>
            ))}
          </View>

          {mode === 'email' ? (
            <>
              <AppText style={styles.label}>Email Address</AppText>
              <TextInput
                style={styles.input}
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
                placeholder="you@gmail.com"
                placeholderTextColor={COLORS.textMuted}
              />
            </>
          ) : (
            <>
              <AppText style={styles.label}>Mobile Number</AppText>
              <View style={styles.phoneRow}>
                <View style={styles.ccBox}><AppText style={styles.ccText}>+91</AppText></View>
                <TextInput
                  style={styles.inputFlex}
                  keyboardType="phone-pad"
                  maxLength={10}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder="10-digit mobile number"
                  placeholderTextColor={COLORS.textMuted}
                />
              </View>
            </>
          )}

          {statusNote ? <AppText style={styles.successText}>{statusNote}</AppText> : null}

          {otpSent ? (
            <>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 16 }}>
                <AppText style={styles.label}>Enter OTP {devHint ? `(${devHint})` : ''}</AppText>
                <TouchableOpacity disabled={cooldown > 0 || loading} onPress={handleSendOtp}>
                  <AppText style={{ fontSize: 11, fontWeight: '700', color: cooldown > 0 ? COLORS.textMuted : COLORS.primary }}>
                    {cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend OTP'}
                  </AppText>
                </TouchableOpacity>
              </View>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                placeholder="Enter 4-digit OTP"
                placeholderTextColor={COLORS.textMuted}
              />
            </>
          ) : null}

          {error ? <AppText style={styles.errorText}>{error}</AppText> : null}
          {loading ? <ActivityIndicator color={COLORS.primary} style={{ marginTop: 12 }} /> : null}

          <PrimaryButton
            label={otpSent ? 'Verify & Continue' : 'Send OTP'}
            disabled={loading}
            onPress={otpSent ? handleVerify : handleSendOtp}
            style={{ marginTop: 18 }}
          />
          {otpSent && (
            <SecondaryButton label={mode === 'email' ? 'Change email' : 'Change number'} onPress={() => { setOtpSent(false); setError(''); setStatusNote(''); }} style={{ marginTop: 10 }} />
          )}
          {offlineFallback && (
            <SecondaryButton
              label="Continue in Demo Preview"
              onPress={() => onAuthenticated({ phone: phone.replace(/\D/g, ''), email: email.trim(), token: null, refreshToken: null, user: null, isNewUser: true })}
              style={{ marginTop: 10 }}
            />
          )}
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

export function ProfileSetupScreen({ profile, onSave }) {
  const [name, setName] = useState(profile.name || 'Priya');
  const [city, setCity] = useState(profile.city || 'New Delhi');
  const [age, setAge] = useState(String(profile.age || '29'));
  const [bloodGroup, setBloodGroup] = useState(profile.bloodGroup || 'B+');
  const [error, setError] = useState('');

  const submit = () => {
    if (!name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    onSave({ ...profile, name: name.trim(), city: city.trim() || 'New Delhi', age: Number(age) || 29, bloodGroup });
  };

  return (
    <ScrollView contentContainerStyle={styles.authScroll} style={styles.container}>
      <AppText style={styles.authTitle}>Complete Your Profile</AppText>
      <AppText style={styles.authSub}>This helps doctors prepare better for your consultations.</AppText>

      <Card style={{ marginTop: 18 }}>
        <AppText style={styles.label}>Full Name</AppText>
        <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" />

        <AppText style={[styles.label, { marginTop: 14 }]}>City</AppText>
        <TextInput style={styles.input} value={city} onChangeText={setCity} placeholder="City" />

        <View style={styles.twoCol}>
          <View style={{ flex: 1 }}>
            <AppText style={[styles.label, { marginTop: 14 }]}>Age</AppText>
            <TextInput style={styles.input} keyboardType="number-pad" value={age} onChangeText={setAge} />
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={[styles.label, { marginTop: 14 }]}>Blood Group</AppText>
            <TextInput style={styles.input} value={bloodGroup} onChangeText={setBloodGroup} />
          </View>
        </View>

        {error ? <AppText style={styles.errorText}>{error}</AppText> : null}
        <PrimaryButton label="Save & Go to Home" onPress={submit} style={{ marginTop: 20 }} />
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, backgroundColor: COLORS.background, alignItems: 'center', justifyContent: 'space-between', paddingVertical: 64 },
  splashCard: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  splashTitle: { fontSize: 28, fontWeight: '800', color: COLORS.navy, marginTop: 16, letterSpacing: -0.6 },
  splashSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 6 },
  splashFoot: { fontSize: 11, fontWeight: '700', color: COLORS.teal, letterSpacing: 1.4 },
  container: { flex: 1, backgroundColor: COLORS.background },
  welcomeContainer: { flex: 1, backgroundColor: '#EAF7F5' },
  welcomeScroll: { paddingBottom: 32 },
  skipRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 18 },
  skipPill: { backgroundColor: '#FFFFFF', paddingHorizontal: 14, paddingVertical: 6, borderRadius: RADIUS.full, ...SHADOWS.sm },
  skipText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
  welcomeHero: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 22, paddingTop: 26, paddingBottom: 20 },
  welcomeTitle: { fontSize: 28, fontWeight: '800', color: COLORS.navy, lineHeight: 34, letterSpacing: -0.6 },
  welcomeDesc: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19, marginTop: 10 },
  welcomeImg: { width: 136, height: 188, borderRadius: 24, borderWidth: 3, borderColor: '#FFFFFF', ...SHADOWS.card },
  trustedCard: { marginHorizontal: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 14 },
  trustedLbl: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '600' },
  trustedVal: { fontSize: 18, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  avatarStack: { flexDirection: 'row', alignItems: 'center' },
  stackImg: { width: 34, height: 34, borderRadius: 17, borderWidth: 2, borderColor: '#FFFFFF' },
  stackPlus: { width: 34, height: 34, borderRadius: 17, backgroundColor: COLORS.primary, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  featureRow: { flexDirection: 'row', gap: 10, paddingHorizontal: 20, marginTop: 14 },
  featureCard: { flex: 1, alignItems: 'center', paddingVertical: 16, paddingHorizontal: 8 },
  featureIcon: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  featureLabel: { fontSize: 11, fontWeight: '700', color: COLORS.navy, textAlign: 'center', lineHeight: 15 },
  authScroll: { padding: 22, paddingTop: 36 },
  authBrand: { marginBottom: 22 },
  authTitle: { fontSize: 24, fontWeight: '800', color: COLORS.navy, marginTop: 14, letterSpacing: -0.5 },
  authSub: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 20, marginTop: 6 },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.navy, marginBottom: 6 },
  phoneRow: { flexDirection: 'row', gap: 10 },
  ccBox: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, justifyContent: 'center' },
  ccText: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  inputFlex: { flex: 1, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.navy },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 12, fontSize: 14, color: COLORS.navy },
  twoCol: { flexDirection: 'row', gap: 12 },
  modeSwitch: { flexDirection: 'row', backgroundColor: COLORS.surfaceMuted, borderRadius: RADIUS.full, padding: 4, marginBottom: 16, gap: 4 },
  modeTab: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.full, alignItems: 'center' },
  modeTabActive: { backgroundColor: '#FFFFFF', ...SHADOWS.sm },
  modeTabTxt: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  modeTabTxtActive: { color: COLORS.primary },
  successText: { color: COLORS.success, fontSize: 12, marginTop: 10, fontWeight: '600' },
  errorText: { color: COLORS.danger, fontSize: 12, marginTop: 10, fontWeight: '600' },
});

