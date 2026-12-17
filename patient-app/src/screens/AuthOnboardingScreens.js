import React, { useEffect, useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, BrandLogo, Card, PrimaryButton, SecondaryButton } from '../components/UI';
import { COLORS, RADIUS, SPACING } from '../constants/theme';

export function SplashScreen({ onFinish }) {
  useEffect(() => {
    const t = setTimeout(onFinish, 1400);
    return () => clearTimeout(t);
  }, [onFinish]);

  return (
    <View style={styles.splash}>
      <View style={styles.splashCard}>
        <BrandLogo size={88} />
        <AppText style={styles.splashTitle}>Carebridge</AppText>
        <AppText style={styles.splashSub}>Trusted healthcare, right in your pocket</AppText>
      </View>
      <AppText style={styles.splashFoot}>PATIENT CARE ECOSYSTEM</AppText>
    </View>
  );
}

const SLIDES = [
  {
    title: 'Find Verified Doctors Fast',
    body: 'Search top specialists by symptoms, clinic proximity, experience, and real patient ratings.',
    tag: 'DISCOVERY',
  },
  {
    title: 'Instant Slot Booking',
    body: 'Pick your preferred date, consultation mode, and time slot in four effortless steps.',
    tag: 'BOOKING',
  },
  {
    title: 'Family & Digital Records',
    body: 'Manage appointments and digital prescriptions for your entire family in one secure place.',
    tag: 'FAMILY CARE',
  },
];

export function OnboardingScreen({ onDone }) {
  const [index, setIndex] = useState(0);
  const slide = SLIDES[index];

  return (
    <View style={styles.container}>
      <View style={styles.skipRow}>
        <BrandLogo size={36} />
        <TouchableOpacity onPress={onDone}>
          <AppText style={styles.skipText}>Skip</AppText>
        </TouchableOpacity>
      </View>
      <View style={styles.onboardBody}>
        <View style={styles.onboardBadge}>
          <AppText style={styles.onboardBadgeText}>{slide.tag}</AppText>
        </View>
        <AppText style={styles.onboardTitle}>{slide.title}</AppText>
        <AppText style={styles.onboardDesc}>{slide.body}</AppText>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === index && styles.dotActive]} />
          ))}
        </View>
      </View>
      <View style={styles.onboardActions}>
        <PrimaryButton
          label={index === SLIDES.length - 1 ? 'Get Started' : 'Continue'}
          onPress={() => (index === SLIDES.length - 1 ? onDone() : setIndex(index + 1))}
        />
      </View>
    </View>
  );
}

export function OtpLoginScreen({ onAuthenticated }) {
  const [phone, setPhone] = useState('9876543210');
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('1234');
  const [error, setError] = useState('');

  const handleSendOtp = () => {
    if (phone.replace(/\D/g, '').length < 10) {
      setError('Enter a valid 10-digit mobile number.');
      return;
    }
    setError('');
    setOtpSent(true);
  };

  const handleVerify = () => {
    if (otp.trim().length < 4) {
      setError('Enter the 4-digit OTP (demo: 1234).');
      return;
    }
    setError('');
    onAuthenticated(phone);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <ScrollView contentContainerStyle={styles.authScroll}>
        <View style={styles.authBrand}>
          <BrandLogo size={54} />
          <AppText style={styles.authTitle}>Welcome to Carebridge</AppText>
          <AppText style={styles.authSub}>Sign in with your mobile number to book consultations and view prescriptions.</AppText>
        </View>

        <Card>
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

          {otpSent ? (
            <>
              <AppText style={[styles.label, { marginTop: 16 }]}>Enter 4-digit OTP (Demo: 1234)</AppText>
              <TextInput
                style={styles.input}
                keyboardType="number-pad"
                maxLength={6}
                value={otp}
                onChangeText={setOtp}
                placeholder="1234"
                placeholderTextColor={COLORS.textMuted}
              />
            </>
          ) : null}

          {error ? <AppText style={styles.errorText}>{error}</AppText> : null}

          <PrimaryButton
            label={otpSent ? 'Verify & Continue' : 'Send OTP'}
            onPress={otpSent ? handleVerify : handleSendOtp}
            style={{ marginTop: 18 }}
          />
          {otpSent && (
            <SecondaryButton label="Change number" onPress={() => setOtpSent(false)} style={{ marginTop: 10 }} />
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
  skipRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 22, paddingTop: 20 },
  skipText: { color: COLORS.primary, fontSize: 14, fontWeight: '700' },
  onboardBody: { flex: 1, justifyContent: 'center', paddingHorizontal: 26 },
  onboardBadge: { alignSelf: 'flex-start', backgroundColor: COLORS.tealSoft, paddingHorizontal: 12, paddingVertical: 5, borderRadius: RADIUS.full, marginBottom: 16 },
  onboardBadgeText: { color: COLORS.teal, fontSize: 11, fontWeight: '800', letterSpacing: 1 },
  onboardTitle: { fontSize: 28, fontWeight: '800', color: COLORS.navy, lineHeight: 34, letterSpacing: -0.6 },
  onboardDesc: { fontSize: 15, color: COLORS.textSecondary, lineHeight: 22, marginTop: 12 },
  dots: { flexDirection: 'row', gap: 8, marginTop: 28 },
  dot: { width: 8, height: 8, borderRadius: 4, backgroundColor: COLORS.border },
  dotActive: { width: 24, backgroundColor: COLORS.primary },
  onboardActions: { paddingHorizontal: 24, paddingBottom: 34 },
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
  errorText: { color: COLORS.danger, fontSize: 12, marginTop: 10, fontWeight: '600' },
});

