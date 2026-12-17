import React, { useEffect, useRef } from 'react';
import { Animated, Image, Pressable, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';

export const AppText = ({ style, ...props }) => {
  const flat = StyleSheet.flatten(style) || {};
  const weight = Number.parseInt(flat.fontWeight, 10) || 400;
  return <Text {...props} style={[style, { fontFamily: FONTS[weight] || FONTS[400], fontWeight: 'normal' }]} />;
};

export const FadeInView = ({ children, delay = 0, style }) => {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(12)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 340, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, damping: 18, stiffness: 135, delay, useNativeDriver: true }),
    ]).start();
  }, [delay, opacity, translateY]);

  return (
    <Animated.View style={[{ opacity, transform: [{ translateY }] }, style]}>
      {children}
    </Animated.View>
  );
};

export const PressableScale = ({ children, onPress, disabled, style, scaleTo = 0.97 }) => {
  const scale = useRef(new Animated.Value(1)).current;

  const animateTo = (val) => {
    Animated.spring(scale, { toValue: val, useNativeDriver: true, damping: 15, stiffness: 220 }).start();
  };

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => animateTo(scaleTo)}
      onPressOut={() => animateTo(1)}
    >
      <Animated.View style={[{ transform: [{ scale }] }, style]}>{children}</Animated.View>
    </Pressable>
  );
};

export const BrandLogo = ({ size = 34 }) => (
  <View style={[styles.logoWrap, { width: size, height: size, borderRadius: size * 0.28 }]}>
    <Image
      source={require('../../assets/logo.jpg')}
      style={{ width: size, height: size, borderRadius: size * 0.28 }}
      resizeMode="contain"
    />
  </View>
);

export const Card = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <PressableScale onPress={onPress} style={[styles.card, style]}>
        {children}
      </PressableScale>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
};

export const PrimaryButton = ({ label, onPress, disabled, style, variant = 'navy' }) => (
  <PressableScale
    disabled={disabled}
    onPress={onPress}
    style={[
      styles.primaryBtn,
      variant === 'coral' && styles.coralBtn,
      disabled && styles.disabledBtn,
      style,
    ]}
  >
    <AppText style={styles.primaryBtnText}>{label}</AppText>
  </PressableScale>
);

export const SecondaryButton = ({ label, onPress, style, textStyle }) => (
  <PressableScale onPress={onPress} style={[styles.secondaryBtn, style]}>
    <AppText style={[styles.secondaryBtnText, textStyle]}>{label}</AppText>
  </PressableScale>
);

export const ScreenHeader = ({ title, subtitle, onBack, right }) => (
  <View style={styles.header}>
    <View style={styles.headerLeft}>
      {onBack && (
        <TouchableOpacity onPress={onBack} style={styles.backBtn} accessibilityLabel="Go back">
          <AppText style={styles.backIcon}>←</AppText>
        </TouchableOpacity>
      )}
      <View style={{ flex: 1 }}>
        <AppText style={styles.headerTitle} numberOfLines={1}>{title}</AppText>
        {subtitle ? <AppText style={styles.headerSub} numberOfLines={1}>{subtitle}</AppText> : null}
      </View>
    </View>
    {right}
  </View>
);

export const Badge = ({ label, tone = 'primary' }) => {
  const map = {
    primary: { bg: COLORS.primarySoft, text: COLORS.primaryBlue },
    coral: { bg: COLORS.coralSoft, text: COLORS.coral },
    teal: { bg: COLORS.tealSoft, text: COLORS.teal },
    indigo: { bg: COLORS.indigoSoft, text: COLORS.indigo },
    amber: { bg: COLORS.amberSoft, text: '#B45309' },
    success: { bg: COLORS.successSoft, text: COLORS.success },
    warning: { bg: COLORS.warningSoft, text: '#B45309' },
    danger: { bg: COLORS.dangerSoft, text: COLORS.danger },
  };
  const palette = map[tone] || map.primary;
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <AppText style={[styles.badgeText, { color: palette.text }]}>{label}</AppText>
    </View>
  );
};

export const BookingProgress = ({ step = 1 }) => {
  const steps = ['Doctor', 'Date & Slot', 'Payment', 'Confirmed'];
  const progressAnim = useRef(new Animated.Value(step / steps.length)).current;

  useEffect(() => {
    Animated.spring(progressAnim, {
      toValue: step / steps.length,
      damping: 16,
      stiffness: 110,
      useNativeDriver: false,
    }).start();
  }, [step, progressAnim]);

  return (
    <View style={styles.progressContainer}>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[
            styles.progressFill,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 1],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
      <View style={styles.progressWrap}>
        {steps.map((label, idx) => {
          const current = idx + 1;
          const done = current < step;
          const active = current === step;
          return (
            <View key={label} style={styles.progressItem}>
              <View style={[styles.progressDot, active && styles.progressDotActive, done && styles.progressDotDone]}>
                <AppText style={[styles.progressNum, (done || active) && styles.progressNumActive]}>
                  {done ? '✓' : current}
                </AppText>
              </View>
              <AppText style={[styles.progressLabel, active && styles.progressLabelActive]}>{label}</AppText>
            </View>
          );
        })}
      </View>
    </View>
  );
};

export const DoctorCard = ({ doctor, onPress }) => (
  <Card onPress={onPress} style={styles.docCard}>
    <View style={[styles.docAvatar, { backgroundColor: doctor.tint }]}>
      {doctor.photo ? (
        <Image source={doctor.photo} style={styles.docPhoto} resizeMode="cover" />
      ) : (
        <AppText style={[styles.docInitials, { color: doctor.color }]}>{doctor.initials}</AppText>
      )}
      <View style={styles.onlineDot} />
    </View>

    <View style={styles.docInfo}>
      <AppText style={styles.docName} numberOfLines={1}>{doctor.name}</AppText>
      <AppText style={styles.docSub} numberOfLines={1}>{doctor.specialty}</AppText>
      <View style={styles.docMetaRow}>
        <AppText style={styles.docStar}>★ {doctor.rating}</AppText>
        <AppText style={styles.docReviews}>({doctor.reviewsCount >= 1000 ? `${(doctor.reviewsCount / 1000).toFixed(1)}k` : doctor.reviewsCount} reviews)</AppText>
      </View>
      <AppText style={styles.docExp}>{doctor.experience} · ₹{doctor.fee}</AppText>
    </View>

    <View style={styles.docActionCol}>
      <View style={styles.docCircleBtn}><AppText style={styles.docCircleTxt}>📅</AppText></View>
      <View style={[styles.docCircleBtn, { backgroundColor: COLORS.primary }]}>
        <AppText style={[styles.docCircleTxt, { color: '#FFFFFF' }]}>→</AppText>
      </View>
    </View>
  </Card>
);

export const EmptyState = ({ icon = '📋', title, message, actionLabel, onAction }) => (
  <Card style={styles.emptyCard}>
    <AppText style={styles.emptyIcon}>{icon}</AppText>
    <AppText style={styles.emptyTitle}>{title}</AppText>
    <AppText style={styles.emptyMsg}>{message}</AppText>
    {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} style={{ marginTop: 16, width: '100%' }} /> : null}
  </Card>
);

const styles = StyleSheet.create({
  logoWrap: { backgroundColor: '#FFFFFF', ...SHADOWS.sm, overflow: 'hidden' },
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.full,
    paddingVertical: 15,
    paddingHorizontal: 20,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.primary,
  },
  coralBtn: {
    backgroundColor: COLORS.coral,
    ...SHADOWS.coral,
  },
  disabledBtn: { opacity: 0.5 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', letterSpacing: 0.2 },
  secondaryBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: RADIUS.full,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 13,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: COLORS.navy, fontSize: 13, fontWeight: '700' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.md,
    backgroundColor: COLORS.background,
  },
  headerLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12 },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.sm,
  },
  backIcon: { fontSize: 18, color: COLORS.navy, fontWeight: '700' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.4 },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  progressContainer: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.borderLight,
    padding: 14,
    marginBottom: 16,
    ...SHADOWS.sm,
  },
  progressTrack: { height: 4, backgroundColor: COLORS.borderLight, borderRadius: 2, overflow: 'hidden', marginBottom: 12 },
  progressFill: { height: '100%', backgroundColor: COLORS.coral, borderRadius: 2 },
  progressWrap: { flexDirection: 'row', justifyContent: 'space-between' },
  progressItem: { alignItems: 'center', flex: 1 },
  progressDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1.5,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressDotActive: { backgroundColor: COLORS.coral, borderColor: COLORS.coral },
  progressDotDone: { backgroundColor: COLORS.mint, borderColor: COLORS.mint },
  progressNum: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  progressNumActive: { color: '#FFFFFF' },
  progressLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 5, fontWeight: '600' },
  progressLabelActive: { color: COLORS.navy, fontWeight: '800' },
  docCard: { flexDirection: 'row', padding: 14, marginBottom: 12, alignItems: 'center' },
  docAvatar: { width: 58, height: 58, borderRadius: 29, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  docPhoto: { width: 58, height: 58, borderRadius: 29 },
  onlineDot: { position: 'absolute', width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.mint, borderWidth: 2, borderColor: '#FFFFFF', right: 0, bottom: 0 },
  docInitials: { fontSize: 17, fontWeight: '800' },
  docInfo: { flex: 1, marginLeft: 13 },
  docName: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  docSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  docMetaRow: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 4 },
  docStar: { fontSize: 11, fontWeight: '800', color: COLORS.amber },
  docReviews: { fontSize: 11, color: COLORS.textSecondary },
  docExp: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginTop: 3 },
  docActionCol: { gap: 6, marginLeft: 8 },
  docCircleBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  docCircleTxt: { fontSize: 13, fontWeight: '800', color: COLORS.primary },
  emptyCard: { alignItems: 'center', paddingVertical: 28 },
  emptyIcon: { fontSize: 34, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  emptyMsg: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 19 },
});
