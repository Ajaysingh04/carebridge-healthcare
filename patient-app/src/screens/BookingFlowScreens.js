import React, { useState } from 'react';
import { ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText, Badge, BookingProgress, Card, PrimaryButton, ScreenHeader, SecondaryButton } from '../components/UI';
import { COLORS, RADIUS } from '../constants/theme';

export function DoctorProfileScreen({ doctor, reviews, onBook, onViewReviews, onBack }) {
  const docReviews = reviews.filter((r) => r.doctorId === doctor.id);

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Doctor Profile" subtitle="Step 1 of 4 · Review credentials" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BookingProgress step={1} />

        <Card style={styles.profileTop}>
          <View style={[styles.avatarLg, { backgroundColor: doctor.tint }]}>
            <AppText style={[styles.avatarLgText, { color: doctor.color }]}>{doctor.initials}</AppText>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <AppText style={styles.docName}>{doctor.name}</AppText>
            <AppText style={styles.docSpec}>{doctor.specialty}</AppText>
            <AppText style={styles.docQual}>{doctor.qualification}</AppText>
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
              <Badge label={doctor.experience} tone="primary" />
              <Badge label={`★ ${doctor.rating}`} tone="warning" />
            </View>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Clinic & Consultation</AppText>
          <AppText style={styles.bodyText}>{doctor.clinic}</AppText>
          <AppText style={[styles.bodyText, { marginTop: 4 }]}>Languages: {doctor.languages.join(', ')}</AppText>
          <View style={styles.feeRow}>
            <AppText style={styles.feeLabel}>Consultation Fee</AppText>
            <AppText style={styles.feeValue}>₹{doctor.fee}</AppText>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>About Doctor</AppText>
          <AppText style={styles.bodyText}>{doctor.about}</AppText>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <AppText style={styles.cardHeading}>Patient Reviews ({docReviews.length || doctor.reviewsCount})</AppText>
            <TouchableOpacity onPress={onViewReviews}>
              <AppText style={styles.link}>See all →</AppText>
            </TouchableOpacity>
          </View>
          {(docReviews.length ? docReviews.slice(0, 2) : reviews.slice(0, 1)).map((rev) => (
            <View key={rev.id} style={styles.reviewItem}>
              <View style={styles.rowBetween}>
                <AppText style={styles.revAuthor}>{rev.author}</AppText>
                <AppText style={styles.revStars}>{'★'.repeat(rev.rating)}</AppText>
              </View>
              <AppText style={styles.revComment}>{rev.comment}</AppText>
            </View>
          ))}
        </Card>

        <PrimaryButton label="Select Date & Time →" onPress={onBook} style={{ marginTop: 8 }} />
      </ScrollView>
    </View>
  );
}

const DATES = [
  { key: 'Today, 17 Dec', label: 'Today', day: '17 Dec', slotsCount: 8 },
  { key: 'Tomorrow, 18 Dec', label: 'Tomorrow', day: '18 Dec', slotsCount: 10 },
  { key: 'Sat, 19 Dec', label: 'Saturday', day: '19 Dec', slotsCount: 6 },
  { key: 'Sun, 20 Dec', label: 'Sunday', day: '20 Dec', slotsCount: 4 },
];

export function DateSelectionScreen({ doctor, selectedDate, consultMode, onSelectDate, onSelectMode, onContinue, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Select Date & Mode" subtitle={`Step 2 of 4 · ${doctor.name}`} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={2} />

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Consultation Type</AppText>
          <View style={styles.modeRow}>
            {['In-Person', 'Video Consult'].map((mode) => (
              <TouchableOpacity
                key={mode}
                onPress={() => onSelectMode(mode)}
                style={[styles.modeBtn, consultMode === mode && styles.modeBtnActive]}
              >
                <AppText style={[styles.modeText, consultMode === mode && styles.modeTextActive]}>
                  {mode === 'In-Person' ? '🏥 In-Person Visit' : '📹 Video Consult'}
                </AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Choose Date</AppText>
          <View style={styles.dateGrid}>
            {DATES.map((d) => {
              const active = selectedDate === d.key;
              return (
                <TouchableOpacity key={d.key} onPress={() => onSelectDate(d.key)} style={[styles.dateCard, active && styles.dateCardActive]}>
                  <AppText style={[styles.dateLabel, active && { color: '#FFFFFF' }]}>{d.label}</AppText>
                  <AppText style={[styles.dateDay, active && { color: '#DBEAFE' }]}>{d.day}</AppText>
                  <AppText style={[styles.dateSlots, active && { color: '#FFFFFF' }]}>{d.slotsCount} slots</AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

        <PrimaryButton label="Choose Time Slot →" onPress={onContinue} />
      </ScrollView>
    </View>
  );
}

export function TimeSlotSelectionScreen({ doctor, selectedDate, selectedSlot, onSelectSlot, onContinue, onBack }) {
  const groups = [
    { label: 'Morning Slots', icon: '🌅', items: doctor.slots.morning },
    { label: 'Afternoon Slots', icon: '☀️', items: doctor.slots.afternoon },
    { label: 'Evening Slots', icon: '🌙', items: doctor.slots.evening },
  ];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Choose Time Slot" subtitle={`${selectedDate} · ${doctor.name}`} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={2} />
        {groups.map((group) => (
          <Card key={group.label} style={styles.sectionCard}>
            <AppText style={styles.cardHeading}>{group.icon} {group.label}</AppText>
            <View style={styles.slotGrid}>
              {group.items.map((slot) => {
                const active = selectedSlot === slot;
                return (
                  <TouchableOpacity key={slot} onPress={() => onSelectSlot(slot)} style={[styles.slotChip, active && styles.slotChipActive]}>
                    <AppText style={[styles.slotText, active && styles.slotTextActive]}>{slot}</AppText>
                  </TouchableOpacity>
                );
              })}
            </View>
          </Card>
        ))}
        <PrimaryButton label="Proceed to Checkout →" onPress={onContinue} />
      </ScrollView>
    </View>
  );
}

export function PaymentCheckoutScreen({ doctor, selectedDate, selectedSlot, consultMode, family, profile, onConfirmBooking, onBack }) {
  const [selectedPatient, setSelectedPatient] = useState(`${profile.name} (Self)`);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const patientOptions = [`${profile.name} (Self)`, ...family.map((f) => `${f.name} (${f.relation})`)];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Checkout" subtitle="Step 3 of 4 · Review & pay" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={3} />

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Booking Summary</AppText>
          <AppText style={styles.summaryDoc}>{doctor.name} · {doctor.specialty}</AppText>
          <AppText style={styles.bodyText}>{doctor.clinic}</AppText>
          <View style={styles.summaryMeta}>
            <Badge label={selectedDate} tone="primary" />
            <Badge label={selectedSlot} tone="teal" />
            <Badge label={consultMode} tone="success" />
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Patient</AppText>
          <View style={styles.slotGrid}>
            {patientOptions.map((opt) => (
              <TouchableOpacity key={opt} onPress={() => setSelectedPatient(opt)} style={[styles.slotChip, selectedPatient === opt && styles.slotChipActive]}>
                <AppText style={[styles.slotText, selectedPatient === opt && styles.slotTextActive]}>{opt}</AppText>
              </TouchableOpacity>
            ))}
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Payment Method (Demo Preview)</AppText>
          {['UPI (GPay / PhonePe)', 'Credit / Debit Card', 'Pay at Clinic'].map((method) => {
            const key = method.split(' ')[0];
            const active = paymentMethod === key;
            return (
              <TouchableOpacity key={method} onPress={() => setPaymentMethod(key)} style={[styles.payRow, active && styles.payRowActive]}>
                <AppText style={styles.payLabel}>{method}</AppText>
                <AppText style={{ color: active ? COLORS.primary : COLORS.textMuted, fontWeight: '800' }}>{active ? '●' : '○'}</AppText>
              </TouchableOpacity>
            );
          })}
          <View style={styles.feeRow}>
            <AppText style={styles.feeLabel}>Total Payable</AppText>
            <AppText style={styles.feeValue}>₹{doctor.fee}</AppText>
          </View>
        </Card>

        <PrimaryButton label={`Confirm Booking · ₹${doctor.fee}`} onPress={() => onConfirmBooking({ patientName: selectedPatient, paymentMethod })} />
      </ScrollView>
    </View>
  );
}

export function BookingConfirmationScreen({ appointment, onViewAppointments, onBackHome }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Booking Confirmed" subtitle="Step 4 of 4 · All set" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={4} />
        <Card style={styles.confirmCard}>
          <View style={styles.checkCircle}><AppText style={styles.checkGlyph}>✓</AppText></View>
          <AppText style={styles.confirmTitle}>Appointment Confirmed!</AppText>
          <AppText style={styles.confirmSub}>Booking ID: {appointment?.id} (Sample Preview)</AppText>
          <View style={styles.confirmBox}>
            <AppText style={styles.confirmRow}>Doctor: {appointment?.doctorName}</AppText>
            <AppText style={styles.confirmRow}>Patient: {appointment?.patientName}</AppText>
            <AppText style={styles.confirmRow}>When: {appointment?.date} at {appointment?.time}</AppText>
            <AppText style={styles.confirmRow}>Mode: {appointment?.mode}</AppText>
          </View>
          <PrimaryButton label="View My Appointments" onPress={onViewAppointments} style={{ width: '100%', marginTop: 18 }} />
          <SecondaryButton label="Back to Home" onPress={onBackHome} style={{ width: '100%', marginTop: 10 }} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  profileTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  avatarLg: { width: 74, height: 82, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  avatarLgText: { fontSize: 24, fontWeight: '800' },
  docName: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  docSpec: { fontSize: 13, fontWeight: '600', color: COLORS.primary, marginTop: 2 },
  docQual: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  sectionCard: { marginBottom: 14 },
  cardHeading: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 8 },
  bodyText: { fontSize: 13, color: COLORS.textSecondary, lineHeight: 19 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.border },
  feeLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  feeValue: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  reviewItem: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.border },
  revAuthor: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  revStars: { fontSize: 12, color: COLORS.warning },
  revComment: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  modeRow: { flexDirection: 'row', gap: 10 },
  modeBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.background },
  modeBtnActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  modeText: { fontSize: 13, fontWeight: '700', color: COLORS.textSecondary },
  modeTextActive: { color: COLORS.primary },
  dateGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  dateCard: { width: '48%', backgroundColor: COLORS.background, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, padding: 14 },
  dateCardActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  dateLabel: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  dateDay: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  dateSlots: { fontSize: 11, fontWeight: '700', color: COLORS.teal, marginTop: 8 },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  slotChip: { paddingHorizontal: 14, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  slotChipActive: { backgroundColor: COLORS.tealSoft, borderColor: COLORS.teal },
  slotText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  slotTextActive: { color: COLORS.teal },
  summaryDoc: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  summaryMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: 8 },
  payRowActive: { borderColor: COLORS.primary, backgroundColor: COLORS.primarySoft },
  payLabel: { fontSize: 13, fontWeight: '600', color: COLORS.navy },
  confirmCard: { alignItems: 'center', paddingVertical: 26 },
  checkCircle: { width: 64, height: 64, borderRadius: 32, backgroundColor: COLORS.successSoft, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  checkGlyph: { fontSize: 30, color: COLORS.success, fontWeight: '800' },
  confirmTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy },
  confirmSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  confirmBox: { width: '100%', backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 14, marginTop: 16, gap: 6 },
  confirmRow: { fontSize: 13, color: COLORS.navy, fontWeight: '600' },
});

