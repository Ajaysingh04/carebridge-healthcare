import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { COLORS, FONTS, RADIUS, SHADOWS, SPACING } from '../constants/theme';

export const AppText = ({ style, ...props }) => {
  const flat = StyleSheet.flatten(style) || {};
  const weight = Number.parseInt(flat.fontWeight, 10) || 400;
  return <Text {...props} style={[style, { fontFamily: FONTS[weight] || FONTS[400], fontWeight: 'normal' }]} />;
};

export const BrandLogo = ({ size = 34 }) => (
  <Image
    source={require('../../assets/logo.jpg')}
    style={{ width: size, height: size, borderRadius: size * 0.28 }}
    resizeMode="contain"
  />
);

export const Card = ({ children, style, onPress }) => {
  if (onPress) {
    return (
      <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.card, style]}>
        {children}
      </TouchableOpacity>
    );
  }
  return <View style={[styles.card, style]}>{children}</View>;
};

export const PrimaryButton = ({ label, onPress, disabled, style }) => (
  <TouchableOpacity
    activeOpacity={0.85}
    disabled={disabled}
    onPress={onPress}
    style={[styles.primaryBtn, disabled && styles.disabledBtn, style]}
  >
    <AppText style={styles.primaryBtnText}>{label}</AppText>
  </TouchableOpacity>
);

export const SecondaryButton = ({ label, onPress, style, textStyle }) => (
  <TouchableOpacity activeOpacity={0.85} onPress={onPress} style={[styles.secondaryBtn, style]}>
    <AppText style={[styles.secondaryBtnText, textStyle]}>{label}</AppText>
  </TouchableOpacity>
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
    success: { bg: COLORS.successSoft, text: COLORS.success },
    warning: { bg: COLORS.warningSoft, text: COLORS.warning },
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
  return (
    <View style={styles.progressWrap}>
      {steps.map((label, idx) => {
        const current = idx + 1;
        const done = current < step;
        const active = current === step;
        return (
          <View key={label} style={styles.progressItem}>
            <View style={[styles.progressDot, (done || active) && styles.progressDotActive, done && styles.progressDotDone]}>
              <AppText style={[styles.progressNum, (done || active) && styles.progressNumActive]}>
                {done ? '✓' : current}
              </AppText>
            </View>
            <AppText style={[styles.progressLabel, active && styles.progressLabelActive]}>{label}</AppText>
          </View>
        );
      })}
    </View>
  );
};

export const DoctorCard = ({ doctor, onPress }) => (
  <Card onPress={onPress} style={styles.docCard}>
    <View style={[styles.docAvatar, { backgroundColor: doctor.tint }]}>
      <AppText style={[styles.docInitials, { color: doctor.color }]}>{doctor.initials}</AppText>
      <View style={styles.onlineDot} />
    </View>
    <View style={styles.docInfo}>
      <View style={styles.docTopRow}>
        <AppText style={styles.docName} numberOfLines={1}>{doctor.name}</AppText>
        {doctor.verified && <AppText style={styles.verifiedBadge}>✓</AppText>}
      </View>
      <AppText style={styles.docSub} numberOfLines={1}>
        {doctor.specialty} · {doctor.experience}
      </AppText>
      <AppText style={styles.docQual} numberOfLines={1}>{doctor.qualification}</AppText>
      <View style={styles.docRatingRow}>
        <AppText style={styles.docStar}>★ {doctor.rating}</AppText>
        <AppText style={styles.docReviews}>({doctor.reviewsCount >= 1000 ? `${(doctor.reviewsCount / 1000).toFixed(1)}k` : doctor.reviewsCount} reviews)</AppText>
      </View>
      <View style={styles.docBottomRow}>
        <AppText style={styles.docFee}>₹{doctor.fee}</AppText>
        <View style={styles.availPill}>
          <AppText style={styles.availText}>{doctor.availability}</AppText>
        </View>
        <View style={styles.viewArrow}>
          <AppText style={styles.viewArrowText}>→</AppText>
        </View>
      </View>
    </View>
  </Card>
);

export const EmptyState = ({ icon = '📋', title, message, actionLabel, onAction }) => (
  <Card style={styles.emptyCard}>
    <AppText style={styles.emptyIcon}>{icon}</AppText>
    <AppText style={styles.emptyTitle}>{title}</AppText>
    <AppText style={styles.emptyMsg}>{message}</AppText>
    {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} style={{ marginTop: 14, width: '100%' }} /> : null}
  </Card>
);

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.lg,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.md,
    paddingVertical: 14,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.primary,
  },
  disabledBtn: { opacity: 0.5 },
  primaryBtnText: { color: '#FFFFFF', fontSize: 14, fontWeight: '700' },
  secondaryBtn: {
    backgroundColor: COLORS.primarySoft,
    borderRadius: RADIUS.md,
    paddingVertical: 12,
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
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: { fontSize: 18, color: COLORS.navy, fontWeight: '700' },
  headerTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.4 },
  headerSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '700' },
  progressWrap: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: COLORS.card,
    borderRadius: RADIUS.md,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  progressItem: { alignItems: 'center', flex: 1 },
  progressDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressDotActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  progressDotDone: { backgroundColor: COLORS.teal, borderColor: COLORS.teal },
  progressNum: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  progressNumActive: { color: '#FFFFFF' },
  progressLabel: { fontSize: 10, color: COLORS.textSecondary, marginTop: 4, fontWeight: '500' },
  progressLabelActive: { color: COLORS.navy, fontWeight: '700' },
  docCard: { flexDirection: 'row', padding: 14, marginBottom: 12, alignItems: 'center' },
  docAvatar: { width: 64, height: 72, borderRadius: 14, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  docInitials: { fontSize: 18, fontWeight: '800' },
  onlineDot: { position: 'absolute', width: 11, height: 11, borderRadius: 6, backgroundColor: COLORS.success, borderWidth: 2, borderColor: '#FFFFFF', right: 4, bottom: 4 },
  docInfo: { flex: 1, marginLeft: 14 },
  docTopRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  docName: { fontSize: 15, fontWeight: '700', color: COLORS.navy, flexShrink: 1 },
  verifiedBadge: { width: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.primary, color: '#FFFFFF', fontSize: 10, textAlign: 'center', lineHeight: 16, fontWeight: '800' },
  docSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 3 },
  docQual: { fontSize: 11, color: COLORS.textMuted, marginTop: 2 },
  docRatingRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 5 },
  docStar: { fontSize: 12, fontWeight: '700', color: COLORS.warning },
  docReviews: { fontSize: 11, color: COLORS.textSecondary },
  docBottomRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  docFee: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  availPill: { backgroundColor: COLORS.successSoft, paddingHorizontal: 8, paddingVertical: 4, borderRadius: RADIUS.full },
  availText: { fontSize: 10, fontWeight: '700', color: COLORS.success },
  viewArrow: { width: 28, height: 28, borderRadius: 14, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  viewArrowText: { color: COLORS.primary, fontWeight: '800', fontSize: 13 },
  emptyCard: { alignItems: 'center', paddingVertical: 28 },
  emptyIcon: { fontSize: 32, marginBottom: 8 },
  emptyTitle: { fontSize: 16, fontWeight: '700', color: COLORS.navy },
  emptyMsg: { fontSize: 13, color: COLORS.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 19 },
});

