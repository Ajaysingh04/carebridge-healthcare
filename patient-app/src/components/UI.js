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
  const translateY = useRef(new Animated.Value(14)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, duration: 360, delay, useNativeDriver: true }),
      Animated.spring(translateY, { toValue: 0, damping: 18, stiffness: 130, delay, useNativeDriver: true }),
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

export const PrimaryButton = ({ label, onPress, disabled, style }) => (
  <PressableScale
    disabled={disabled}
    onPress={onPress}
    style={[styles.primaryBtn, disabled && styles.disabledBtn, style]}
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
    primary: { bg: COLORS.primarySoft, text: COLORS.primary },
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
    <View style={styles.docMainRow}>
      <View style={[styles.docAvatar, { backgroundColor: doctor.tint }]}>
        <AppText style={[styles.docInitials, { color: doctor.color }]}>{doctor.initials}</AppText>
        <View style={styles.onlineDot} />
      </View>

      <View style={styles.docInfo}>
        <View style={styles.docTopRow}>
          <AppText style={styles.docName} numberOfLines={1}>{doctor.name}</AppText>
          {doctor.verified && (
            <View style={styles.verifiedPill}>
              <AppText style={styles.verifiedBadge}>✓</AppText>
            </View>
          )}
        </View>
        <AppText style={styles.docSub} numberOfLines={1}>
          {doctor.specialty} · {doctor.experience}
        </AppText>
        <AppText style={styles.docQual} numberOfLines={1}>{doctor.qualification}</AppText>

        <View style={styles.docRatingRow}>
          <View style={styles.starPill}>
            <AppText style={styles.docStar}>★ {doctor.rating}</AppText>
          </View>
          <AppText style={styles.docReviews}>
            {doctor.reviewsCount >= 1000 ? `${(doctor.reviewsCount / 1000).toFixed(1)}k` : doctor.reviewsCount} reviews
          </AppText>
          <View style={styles.availPill}>
            <AppText style={styles.availText}>{doctor.availability}</AppText>
          </View>
        </View>
      </View>
    </View>

    <View style={styles.docFooter}>
      <View>
        <AppText style={styles.feeCaption}>Consultation Fee</AppText>
        <AppText style={styles.docFee}>₹{doctor.fee}</AppText>
      </View>
      <View style={styles.bookPill}>
        <AppText style={styles.bookPillText}>View & Book →</AppText>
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
  logoWrap: {
    backgroundColor: '#FFFFFF',
    ...SHADOWS.sm,
    overflow: 'hidden',
  },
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
    borderRadius: RADIUS.md,
    paddingVertical: 15,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.primary,
  },
  disabledBtn: { opacity: 0.5 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700', letterSpacing: 0.2 },
  secondaryBtn: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    paddingVertical: 13,
    paddingHorizontal: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: { color: COLORS.primary, fontSize: 13, fontWeight: '700' },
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
  headerTitle: { fontSize: 21, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.5 },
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
  progressFill: { height: '100%', backgroundColor: COLORS.teal, borderRadius: 2 },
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
  progressDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  progressDotDone: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  progressNum: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  progressNumActive: { color: '#FFFFFF' },
  progressLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 5, fontWeight: '600' },
  progressLabelActive: { color: COLORS.navy, fontWeight: '800' },
  docCard: { padding: 15, marginBottom: 14 },
  docMainRow: { flexDirection: 'row', alignItems: 'center' },
  docAvatar: { width: 64, height: 68, borderRadius: 18, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  docInitials: { fontSize: 19, fontWeight: '800' },
  onlineDot: { position: 'absolute', width: 12, height: 12, borderRadius: 6, backgroundColor: COLORS.success, borderWidth: 2, borderColor: '#FFFFFF', right: 3, bottom: 3 },
  docInfo: { flex: 1, marginLeft: 14 },
  docTopRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  docName: { fontSize: 15, fontWeight: '800', color: COLORS.navy, flexShrink: 1, letterSpacing: -0.2 },
  verifiedPill: { width: 17, height: 17, borderRadius: 9, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
  verifiedBadge: { color: '#FFFFFF', fontSize: 10, fontWeight: '800' },
  docSub: { fontSize: 12, fontWeight: '600', color: COLORS.teal, marginTop: 2 },
  docQual: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  docRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginTop: 8, flexWrap: 'wrap' },
  starPill: { backgroundColor: COLORS.amberSoft, paddingHorizontal: 7, paddingVertical: 3, borderRadius: RADIUS.full },
  docStar: { fontSize: 11, fontWeight: '800', color: '#B45309' },
  docReviews: { fontSize: 11, color: COLORS.textSecondary, fontWeight: '500' },
  availPill: { backgroundColor: COLORS.successSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  availText: { fontSize: 10, fontWeight: '700', color: COLORS.success },
  docFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
  },
  feeCaption: { fontSize: 10, color: COLORS.textMuted, fontWeight: '600' },
  docFee: { fontSize: 16, fontWeight: '800', color: COLORS.navy, marginTop: 1 },
  bookPill: { backgroundColor: COLORS.primarySoft, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full },
  bookPillText: { color: COLORS.primary, fontSize: 12, fontWeight: '800' },
  emptyCard: { alignItems: 'center', paddingVertical: 28 },
  emptyIcon: { fontSize: 34, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  emptyMsg: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 19 },
});
