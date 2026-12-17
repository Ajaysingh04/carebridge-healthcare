import React, { useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, TouchableOpacity, View } from 'react-native';
import { AppText, Badge, BookingProgress, Card, PrimaryButton, ScreenHeader, SecondaryButton } from '../components/UI';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

export function DoctorProfileScreen({ doctor, reviews, onBook, onViewReviews, onBack }) {
  const docReviews = reviews.filter((r) => r.doctorId === doctor.id);

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Doctor profile" subtitle="Verified specialist" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <BookingProgress step={1} />

        {/* Centered Profile Hero matching reference 03 */}
        <Card style={styles.profileHero}>
          <View style={[styles.avatarRing, { backgroundColor: doctor.tint }]}>
            {doctor.photo ? (
              <Image source={doctor.photo} style={styles.avatarLgImg} resizeMode="cover" />
            ) : (
              <AppText style={[styles.avatarLgText, { color: doctor.color }]}>{doctor.initials}</AppText>
            )}
          </View>
          <AppText style={styles.docNameCenter}>{doctor.name}</AppText>
          <AppText style={styles.docQualCenter}>{doctor.specialty} · {doctor.qualification}</AppText>

          <View style={styles.statsRow}>
            <View style={styles.statBox}>
              <AppText style={styles.statVal}>{doctor.rating} ★</AppText>
              <AppText style={styles.statLbl}>Rating</AppText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <AppText style={styles.statVal}>{(doctor.reviewsCount / 1000).toFixed(1)}k</AppText>
              <AppText style={styles.statLbl}>Patients</AppText>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statBox}>
              <AppText style={styles.statVal}>{doctor.experience.replace(' Exp.', '')}</AppText>
              <AppText style={styles.statLbl}>Exp.</AppText>
            </View>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.clinicPinRow}>
            <View style={styles.pinkPin}><AppText style={{ fontSize: 16 }}>📍</AppText></View>
            <View style={{ flex: 1 }}>
              <AppText style={styles.cardHeading}>{doctor.clinic}</AppText>
              <AppText style={styles.bodyText}>Languages: {doctor.languages.join(', ')}</AppText>
            </View>
            <AppText style={styles.feeValue}>₹{doctor.fee}</AppText>
          </View>
        </Card>

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>About Doctor</AppText>
          <AppText style={styles.bodyText}>{doctor.about}</AppText>
        </Card>

        <Card style={styles.sectionCard}>
          <View style={styles.rowBetween}>
            <AppText style={styles.cardHeading}>Patient Reviews</AppText>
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

        <PrimaryButton label="📅 Book appointment" variant="coral" onPress={onBook} style={{ marginTop: 6 }} />
      </ScrollView>
    </View>
  );
}

const DATES = [
  { key: 'Today, 17 Dec', day: 'Today', num: '17', slotsCount: 8 },
  { key: 'Tomorrow, 18 Dec', day: 'Tom', num: '18', slotsCount: 10 },
  { key: 'Sat, 19 Dec', day: 'Sat', num: '19', slotsCount: 6 },
  { key: 'Sun, 20 Dec', day: 'Sun', num: '20', slotsCount: 4 },
];

export function DateSelectionScreen({ doctor, selectedDate, consultMode, onSelectDate, onSelectMode, onContinue, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Select date" subtitle={doctor.name} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={2} />

        <Card style={styles.sectionCard}>
          <AppText style={styles.cardHeading}>Choose Date</AppText>
          <View style={styles.dateRow4}>
            {DATES.map((d) => {
              const active = selectedDate === d.key;
              return (
                <TouchableOpacity key={d.key} onPress={() => onSelectDate(d.key)} style={[styles.datePill, active && styles.datePillActive]}>
                  <AppText style={[styles.dateDayTxt, active && { color: '#DBEAFE' }]}>{d.day}</AppText>
                  <AppText style={[styles.dateNumTxt, active && { color: '#FFFFFF' }]}>{d.num}</AppText>
                </TouchableOpacity>
              );
            })}
          </View>
        </Card>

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

        <PrimaryButton label="Pick a Time Slot →" onPress={onContinue} />
      </ScrollView>
    </View>
  );
}

export function TimeSlotSelectionScreen({ doctor, selectedDate, selectedSlot, onSelectSlot, onContinue, onBack }) {
  const groups = [
    { label: 'Morning slots', items: doctor.slots.morning },
    { label: 'Afternoon slots', items: doctor.slots.afternoon },
    { label: 'Evening slots', items: doctor.slots.evening },
  ];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Pick a slot" subtitle={doctor.name} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={2} />
        {groups.map((group) => (
          <Card key={group.label} style={styles.sectionCard}>
            <AppText style={styles.cardHeading}>{group.label}</AppText>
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

        <Card style={styles.summaryPillCard}>
          <AppText style={styles.cardHeading}>Appointment Summary</AppText>
          <View style={styles.summaryRow}><AppText style={styles.summaryKey}>Doctor</AppText><AppText style={styles.summaryVal}>{doctor.name}</AppText></View>
          <View style={styles.summaryRow}><AppText style={styles.summaryKey}>Specialization</AppText><AppText style={styles.summaryVal}>{doctor.specialty}</AppText></View>
          <View style={styles.summaryRow}><AppText style={styles.summaryKey}>Date & Time</AppText><AppText style={styles.summaryVal}>{selectedDate}, {selectedSlot}</AppText></View>
        </Card>

        <PrimaryButton label="Confirm Booking" onPress={onContinue} />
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
            <Badge label={selectedSlot} tone="coral" />
            <Badge label={consultMode} tone="teal" />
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
                <AppText style={{ color: active ? COLORS.coral : COLORS.textMuted, fontWeight: '800' }}>{active ? '●' : '○'}</AppText>
              </TouchableOpacity>
            );
          })}
          <View style={styles.feeRow}>
            <AppText style={styles.feeLabel}>Total Payable</AppText>
            <AppText style={styles.feeValue}>₹{doctor.fee}</AppText>
          </View>
        </Card>

        <PrimaryButton label={`Pay & Confirm · ₹${doctor.fee}`} variant="coral" onPress={() => onConfirmBooking({ patientName: selectedPatient, paymentMethod })} />
      </ScrollView>
    </View>
  );
}

export function BookingConfirmationScreen({ appointment, onViewAppointments, onBackHome }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Confirmed" subtitle="Booking complete" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <BookingProgress step={4} />
        <Card style={styles.confirmCard}>
          <View style={styles.checkCircle}><AppText style={styles.checkGlyph}>✓</AppText></View>
          <AppText style={styles.confirmTitle}>Appointment confirmed</AppText>
          <AppText style={styles.confirmSms}>💬 Sent on SMS & WhatsApp</AppText>

          <View style={styles.confirmBox}>
            <AppText style={styles.confirmDoc}>{appointment?.doctorName}</AppText>
            <AppText style={styles.confirmSub}>{appointment?.date} • {appointment?.time} ({appointment?.mode})</AppText>
            <AppText style={styles.confirmSub}>Patient: {appointment?.patientName}</AppText>
          </View>

          <SecondaryButton
            label="📅 Add to calendar"
            onPress={() => Alert.alert('Calendar', 'Added to your device calendar reminder (demo).')}
            style={{ width: '100%', marginTop: 14 }}
          />
          <PrimaryButton label="View appointment" variant="coral" onPress={onViewAppointments} style={{ width: '100%', marginTop: 10 }} />
          <TouchableOpacity onPress={onBackHome} style={{ marginTop: 14 }}>
            <AppText style={{ color: COLORS.primary, fontWeight: '700', fontSize: 13 }}>Back to Home</AppText>
          </TouchableOpacity>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  profileHero: { alignItems: 'center', paddingVertical: 22, marginBottom: 14 },
  avatarRing: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: COLORS.coralSoft, overflow: 'hidden', ...SHADOWS.sm },
  avatarLgImg: { width: 84, height: 84, borderRadius: 42 },
  avatarLgText: { fontSize: 26, fontWeight: '800' },
  docNameCenter: { fontSize: 20, fontWeight: '800', color: COLORS.navy, marginTop: 12 },
  docQualCenter: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, textAlign: 'center' },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18, paddingTop: 16, borderTopWidth: 1, borderTopColor: COLORS.borderLight, width: '100%' },
  statBox: { flex: 1, alignItems: 'center' },
  statVal: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  statLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  statDivider: { width: 1, height: 28, backgroundColor: COLORS.borderLight },
  clinicPinRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  pinkPin: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.coralSoft, alignItems: 'center', justifyContent: 'center' },
  sectionCard: { marginBottom: 14 },
  cardHeading: { fontSize: 14, fontWeight: '800', color: COLORS.navy, marginBottom: 6 },
  bodyText: { fontSize: 12, color: COLORS.textSecondary, lineHeight: 18 },
  feeRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 14, paddingTop: 12, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  feeLabel: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  feeValue: { fontSize: 18, fontWeight: '800', color: COLORS.navy },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  link: { fontSize: 12, fontWeight: '700', color: COLORS.coral },
  reviewItem: { marginTop: 10, paddingTop: 10, borderTopWidth: 1, borderTopColor: COLORS.borderLight },
  revAuthor: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  revStars: { fontSize: 12, color: COLORS.amber },
  revComment: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  dateRow4: { flexDirection: 'row', justifyContent: 'space-between', gap: 8, marginTop: 6 },
  datePill: { flex: 1, alignItems: 'center', paddingVertical: 12, borderRadius: RADIUS.md, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  datePillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, ...SHADOWS.primary },
  dateDayTxt: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary },
  dateNumTxt: { fontSize: 17, fontWeight: '800', color: COLORS.navy, marginTop: 3 },
  modeRow: { flexDirection: 'row', gap: 10, marginTop: 6 },
  modeBtn: { flex: 1, paddingVertical: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', backgroundColor: COLORS.background },
  modeBtnActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primaryBlue },
  modeText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  modeTextActive: { color: COLORS.primaryBlue },
  slotGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 6 },
  slotChip: { paddingHorizontal: 15, paddingVertical: 10, borderRadius: RADIUS.md, backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border },
  slotChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary, ...SHADOWS.primary },
  slotText: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  slotTextActive: { color: '#FFFFFF' },
  summaryPillCard: { marginBottom: 14, paddingVertical: 14, backgroundColor: COLORS.surfaceMuted },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  summaryKey: { fontSize: 12, color: COLORS.textSecondary },
  summaryVal: { fontSize: 12, fontWeight: '700', color: COLORS.navy },
  summaryDoc: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  summaryMeta: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  payRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 12, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, marginBottom: 8 },
  payRowActive: { borderColor: COLORS.coral, backgroundColor: COLORS.coralSoft },
  payLabel: { fontSize: 13, fontWeight: '600', color: COLORS.navy },
  confirmCard: { alignItems: 'center', paddingVertical: 26 },
  checkCircle: { width: 68, height: 68, borderRadius: 34, backgroundColor: COLORS.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 14, ...SHADOWS.card },
  checkGlyph: { fontSize: 32, color: '#FFFFFF', fontWeight: '800' },
  confirmTitle: { fontSize: 21, fontWeight: '800', color: COLORS.navy },
  confirmSms: { fontSize: 12, fontWeight: '700', color: COLORS.mint, marginTop: 6 },
  confirmBox: { width: '100%', backgroundColor: COLORS.background, borderRadius: RADIUS.md, padding: 14, marginTop: 16, gap: 4, borderWidth: 1, borderColor: COLORS.borderLight },
  confirmDoc: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  confirmSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
});
