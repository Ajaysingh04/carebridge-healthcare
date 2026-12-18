import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, Badge, Card, EmptyState, PrimaryButton, ScreenHeader, SecondaryButton } from '../components/UI';
import { COLORS, RADIUS } from '../constants/theme';

const SAMPLE_PAYMENTS = [
  { id: 'TXN-90211', appointmentId: 'APT-2091', doctor: 'Dr. Priya Sharma', date: '17 Dec 2026', amount: 600, method: 'UPI (GPay)', status: 'Success' },
  { id: 'TXN-89402', appointmentId: 'APT-2044', doctor: 'Dr. Rajesh Kumar', date: '10 Dec 2026', amount: 800, method: 'Debit Card', status: 'Success' },
  { id: 'TXN-88110', appointmentId: 'APT-1998', doctor: 'Dr. Meera Iyer', date: '02 Dec 2026', amount: 750, method: 'UPI', status: 'Refunded' },
];

export function PaymentHistoryScreen({ onSelectPayment, onBack }) {
  const [filter, setFilter] = useState('All');
  const tabs = ['All', 'Success', 'Pending', 'Failed', 'Refunded'];
  const filtered = SAMPLE_PAYMENTS.filter((p) => filter === 'All' || p.status === filter);

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Payment History" subtitle="Transactions & receipts (Preview)" onBack={onBack} />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabRow}>
        {tabs.map((t) => (
          <TouchableOpacity key={t} onPress={() => setFilter(t)} style={[styles.tabPill, filter === t && styles.tabPillActive]}>
            <AppText style={[styles.tabTxt, filter === t && styles.tabTxtActive]}>{t}</AppText>
          </TouchableOpacity>
        ))}
      </ScrollView>
      <ScrollView contentContainerStyle={styles.scroll}>
        {filtered.length ? (
          filtered.map((txn) => (
            <Card key={txn.id} style={styles.cardItem} onPress={() => onSelectPayment(txn)}>
              <View style={styles.rowBetween}>
                <AppText style={styles.title}>{txn.doctor}</AppText>
                <Badge
                  label={txn.status}
                  tone={txn.status === 'Success' ? 'success' : txn.status === 'Refunded' ? 'primary' : 'warning'}
                />
              </View>
              <AppText style={styles.sub}>{txn.id} · {txn.appointmentId} · {txn.method}</AppText>
              <View style={[styles.rowBetween, { marginTop: 8 }]}>
                <AppText style={styles.meta}>{txn.date}</AppText>
                <AppText style={styles.amount}>₹{txn.amount}</AppText>
              </View>
            </Card>
          ))
        ) : (
          <EmptyState icon="💳" title={`No ${filter.toLowerCase()} payments`} message="Transactions matching this status will appear here." />
        )}
      </ScrollView>
    </View>
  );
}

export function PaymentDetailsScreen({ payment, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Payment Receipt" subtitle={payment?.id} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.cardItem}>
          <View style={styles.rowBetween}>
            <AppText style={styles.amount}>₹{payment?.amount}</AppText>
            <Badge label={payment?.status || 'Success'} tone={payment?.status === 'Refunded' ? 'primary' : 'success'} />
          </View>
          <View style={styles.divider} />
          <AppText style={styles.detailLine}>Transaction ID: {payment?.id}</AppText>
          <AppText style={styles.detailLine}>Appointment ID: {payment?.appointmentId}</AppText>
          <AppText style={styles.detailLine}>Doctor: {payment?.doctor}</AppText>
          <AppText style={styles.detailLine}>Payment Method: {payment?.method}</AppText>
          <AppText style={styles.detailLine}>Date: {payment?.date}</AppText>
        </Card>
        <SecondaryButton
          label="Download Receipt (Requires Backend)"
          onPress={() => Alert.alert('Receipt', 'PDF receipt download will connect to GET /api/payments/my.')}
        />
      </ScrollView>
    </View>
  );
}

export function PremiumMembershipScreen({ isPremium, onUpgrade, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="HealCare Premium" subtitle="Family Care Membership" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.premiumHero}>
          <Badge label={isPremium ? 'ACTIVE MEMBER' : 'FAMILY PLAN'} tone="amber" />
          <AppText style={styles.premiumTitle}>HealCare Family Plus</AppText>
          <AppText style={styles.premiumPrice}>₹299 <AppText style={{ fontSize: 13, fontWeight: '500', color: '#CCFBF1' }}>/ month</AppText></AppText>
          <AppText style={styles.premiumSub}>Book consultations & manage prescriptions for up to 5 family members.</AppText>
        </Card>

        <Card style={styles.cardItem}>
          <AppText style={styles.title}>Included Benefits</AppText>
          {[
            'Add & manage up to 5 family members',
            'Book appointments on behalf of family',
            'Shared prescription & report vault',
            'Priority appointment reminders',
          ].map((item) => (
            <AppText key={item} style={styles.benefitLine}>✓  {item}</AppText>
          ))}
        </Card>

        <PrimaryButton
          label={isPremium ? 'Premium Active ✓' : 'Upgrade with Razorpay (Backend Required)'}
          onPress={onUpgrade}
        />
      </ScrollView>
    </View>
  );
}

export function HelpSupportScreen({ onBack }) {
  const [message, setMessage] = useState('');
  const faqs = [
    { q: 'How do I book an appointment?', a: 'Tap the + button or Find Doctors, choose a verified doctor, pick a date and slot, and confirm.' },
    { q: 'How do cancellations and refunds work?', a: 'Cancel eligible appointments from My Appointments. Refunds are processed to your original payment method.' },
    { q: 'Where can I view my prescriptions?', a: 'Open Records from the bottom bar or Profile → Digital Prescriptions.' },
  ];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Help & Support" subtitle="FAQs & assistance" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {faqs.map((f) => (
          <Card key={f.q} style={styles.cardItem}>
            <AppText style={styles.title}>{f.q}</AppText>
            <AppText style={styles.sub}>{f.a}</AppText>
          </Card>
        ))}

        <Card style={styles.cardItem}>
          <AppText style={styles.title}>Raise Support Request</AppText>
          <TextInput
            style={styles.textArea}
            multiline
            numberOfLines={3}
            value={message}
            onChangeText={setMessage}
            placeholder="Describe your booking or payment issue..."
            placeholderTextColor={COLORS.textMuted}
          />
          <PrimaryButton
            label="Submit Ticket"
            onPress={() => {
              if (!message.trim()) return Alert.alert('Empty message', 'Please describe your issue first.');
              setMessage('');
              Alert.alert('Ticket Submitted (Preview)', 'Support ticket endpoint will connect to backend support service.');
            }}
          />
        </Card>
      </ScrollView>
    </View>
  );
}

export function LegalScreen({ type = 'privacy', onBack }) {
  const isPrivacy = type === 'privacy';
  return (
    <View style={styles.flex}>
      <ScreenHeader title={isPrivacy ? 'Privacy Policy' : 'Terms & Conditions'} subtitle="HealCare Healthcare Platform" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.cardItem}>
          <AppText style={styles.title}>{isPrivacy ? 'Your Health Data Privacy' : 'Platform Terms of Use'}</AppText>
          <AppText style={[styles.sub, { lineHeight: 20, marginTop: 8 }]}>
            {isPrivacy
              ? 'HealCare encrypts your personal profile, appointment history, and digital prescriptions. Medical records are only accessible to you and the consulting doctor you book. AI Health Assistant responses are for general educational guidance only and do not replace medical advice.'
              : 'By using HealCare, you agree to provide accurate patient details for consultations. Appointments are subject to doctor availability and clinic cancellation policies. In case of medical emergencies, please contact local emergency services immediately.'}
          </AppText>
        </Card>
      </ScrollView>
    </View>
  );
}

export function EditProfileScreen({ profile, onSave, onBack }) {
  const [form, setForm] = useState({
    name: profile.name || '',
    phone: profile.phone || '',
    email: profile.email || '',
    dob: profile.dob || '',
    gender: profile.gender || 'Female',
    bloodGroup: profile.bloodGroup || '',
    address: profile.address || '',
    city: profile.city || '',
    state: profile.state || '',
    pinCode: profile.pinCode || '',
  });

  const fields = ['name', 'phone', 'email', 'dob', 'gender', 'bloodGroup', 'address', 'city', 'state', 'pinCode'];
  const filledCount = fields.filter((k) => String(form[k] || '').trim().length > 0).length;
  const completion = Math.round((filledCount / fields.length) * 100);

  const submit = () => {
    if (!form.name.trim()) return Alert.alert('Validation', 'Full Name is required.');
    onSave({ ...profile, ...form, name: form.name.trim() });
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Edit Profile" subtitle={`Profile ${completion}% complete`} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.cardItem}>
          <AppText style={styles.label}>Full Name *</AppText>
          <TextInput style={styles.input} value={form.name} onChangeText={(v) => setForm({ ...form, name: v })} />
          <AppText style={styles.label}>Email Address</AppText>
          <TextInput style={styles.input} keyboardType="email-address" value={form.email} onChangeText={(v) => setForm({ ...form, email: v })} placeholder="priya@example.com" />
          <AppText style={styles.label}>Date of Birth</AppText>
          <TextInput style={styles.input} value={form.dob} onChangeText={(v) => setForm({ ...form, dob: v })} placeholder="DD/MM/YYYY" />
          <AppText style={styles.label}>Gender</AppText>
          <TextInput style={styles.input} value={form.gender} onChangeText={(v) => setForm({ ...form, gender: v })} placeholder="Female / Male / Other" />
          <AppText style={styles.label}>Blood Group (Optional)</AppText>
          <TextInput style={styles.input} value={form.bloodGroup} onChangeText={(v) => setForm({ ...form, bloodGroup: v })} placeholder="B+, O+, A+" />
          <AppText style={styles.label}>Address</AppText>
          <TextInput style={styles.input} value={form.address} onChangeText={(v) => setForm({ ...form, address: v })} placeholder="House / Street / Area" />
          <AppText style={styles.label}>City</AppText>
          <TextInput style={styles.input} value={form.city} onChangeText={(v) => setForm({ ...form, city: v })} />
          <AppText style={styles.label}>State</AppText>
          <TextInput style={styles.input} value={form.state} onChangeText={(v) => setForm({ ...form, state: v })} placeholder="Delhi / Karnataka" />
          <AppText style={styles.label}>PIN Code</AppText>
          <TextInput style={styles.input} keyboardType="number-pad" maxLength={6} value={form.pinCode} onChangeText={(v) => setForm({ ...form, pinCode: v })} placeholder="110001" />
          <PrimaryButton label="Save Profile" onPress={submit} style={{ marginTop: 8 }} />
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  tabRow: { gap: 8, paddingHorizontal: 20, paddingBottom: 12 },
  tabPill: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  tabPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabTxt: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  tabTxtActive: { color: '#FFFFFF' },
  cardItem: { marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  sub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  meta: { fontSize: 11, color: COLORS.textMuted },
  amount: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  divider: { height: 1, backgroundColor: COLORS.borderLight, marginVertical: 12 },
  detailLine: { fontSize: 13, color: COLORS.navy, marginBottom: 6, fontWeight: '500' },
  premiumHero: { backgroundColor: COLORS.primary, marginBottom: 14, paddingVertical: 22 },
  premiumTitle: { color: '#FFFFFF', fontSize: 22, fontWeight: '800', marginTop: 10 },
  premiumPrice: { color: '#FFFFFF', fontSize: 28, fontWeight: '800', marginTop: 6 },
  premiumSub: { color: '#CCFBF1', fontSize: 12, marginTop: 6, lineHeight: 18 },
  benefitLine: { fontSize: 13, color: COLORS.navy, marginTop: 8, fontWeight: '600' },
  textArea: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, padding: 12, fontSize: 13, color: COLORS.navy, marginVertical: 12, textAlignVertical: 'top' },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.navy, marginBottom: 5 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 10, fontSize: 13, color: COLORS.navy, marginBottom: 12 },
});

