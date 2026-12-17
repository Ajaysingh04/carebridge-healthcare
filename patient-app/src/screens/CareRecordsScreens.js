import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Switch, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, Badge, Card, EmptyState, PrimaryButton, ScreenHeader, SecondaryButton } from '../components/UI';
import { COLORS, RADIUS } from '../constants/theme';

export function MyAppointmentsScreen({ appointments, onSelectAppointment, onExplore }) {
  const [filter, setFilter] = useState('Upcoming');
  const filtered = appointments.filter((a) => {
    if (filter === 'Upcoming') return a.status === 'Confirmed' || a.status === 'Requested';
    if (filter === 'Completed') return a.status === 'Completed';
    return a.status === 'Cancelled';
  });

  return (
    <View style={styles.flex}>
      <ScreenHeader title="My Appointments" subtitle="Manage your upcoming and past visits" />
      <View style={styles.tabRow}>
        {['Upcoming', 'Completed', 'Cancelled'].map((t) => (
          <TouchableOpacity key={t} onPress={() => setFilter(t)} style={[styles.tabPill, filter === t && styles.tabPillActive]}>
            <AppText style={[styles.tabText, filter === t && styles.tabTextActive]}>{t}</AppText>
          </TouchableOpacity>
        ))}
      </View>
      <ScrollView contentContainerStyle={styles.scroll}>
        {filtered.length ? (
          filtered.map((apt) => (
            <Card key={apt.id} style={styles.itemCard} onPress={() => onSelectAppointment(apt)}>
              <View style={styles.rowBetween}>
                <AppText style={styles.itemTitle}>{apt.doctorName}</AppText>
                <Badge label={apt.status} tone={apt.status === 'Confirmed' ? 'success' : apt.status === 'Completed' ? 'primary' : 'danger'} />
              </View>
              <AppText style={styles.itemSub}>{apt.specialty} · {apt.mode}</AppText>
              <AppText style={styles.itemMeta}>📅 {apt.date} at {apt.time} · Patient: {apt.patientName}</AppText>
            </Card>
          ))
        ) : (
          <EmptyState
            icon="📅"
            title={`No ${filter.toLowerCase()} appointments`}
            message="Book a consultation with a verified doctor anytime."
            actionLabel="Explore Doctors"
            onAction={onExplore}
          />
        )}
      </ScrollView>
    </View>
  );
}

export function AppointmentDetailsScreen({ appointment, onCancel, onOpenPrescription, onWriteReview, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Appointment Details" subtitle={appointment.id} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.itemCard}>
          <View style={styles.rowBetween}>
            <AppText style={styles.itemTitle}>{appointment.doctorName}</AppText>
            <Badge label={appointment.status} tone={appointment.status === 'Confirmed' ? 'success' : appointment.status === 'Completed' ? 'primary' : 'danger'} />
          </View>
          <AppText style={styles.itemSub}>{appointment.specialty}</AppText>
          <View style={styles.divider} />
          <AppText style={styles.detailLine}>Clinic: {appointment.clinic}</AppText>
          <AppText style={styles.detailLine}>Schedule: {appointment.date} · {appointment.time}</AppText>
          <AppText style={styles.detailLine}>Mode: {appointment.mode}</AppText>
          <AppText style={styles.detailLine}>Patient: {appointment.patientName}</AppText>
          <AppText style={styles.detailLine}>Fee Paid: ₹{appointment.fee}</AppText>
        </Card>

        {appointment.status === 'Confirmed' && (
          <SecondaryButton
            label="Cancel Appointment"
            onPress={() => onCancel(appointment.id)}
            style={{ backgroundColor: COLORS.dangerSoft, marginBottom: 12 }}
            textStyle={{ color: COLORS.danger }}
          />
        )}
        <PrimaryButton label="View Digital Prescriptions" onPress={onOpenPrescription} style={{ marginBottom: 10 }} />
        <SecondaryButton label="Rate & Review Doctor" onPress={onWriteReview} />
      </ScrollView>
    </View>
  );
}

export function FamilyMembersScreen({ family, onAddMember, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Family Members" subtitle="Book & manage care for loved ones" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {family.map((member) => (
          <Card key={member.id} style={styles.itemCard}>
            <View style={styles.rowBetween}>
              <AppText style={styles.itemTitle}>{member.name}</AppText>
              <Badge label={member.relation} tone="teal" />
            </View>
            <AppText style={styles.itemSub}>Age {member.age} · Blood Group {member.bloodGroup}</AppText>
            <AppText style={styles.itemMeta}>{member.phone}</AppText>
          </Card>
        ))}
        <PrimaryButton label="+ Add Family Member" onPress={onAddMember} style={{ marginTop: 6 }} />
      </ScrollView>
    </View>
  );
}

export function AddFamilyMemberScreen({ onSave, onBack }) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('Spouse');
  const [age, setAge] = useState('');
  const [bloodGroup, setBloodGroup] = useState('O+');

  const submit = () => {
    if (!name.trim() || !age.trim()) {
      Alert.alert('Missing details', 'Please enter name and age.');
      return;
    }
    onSave({ id: `fam-${Date.now()}`, name: name.trim(), relation, age: Number(age) || 30, bloodGroup, phone: 'Linked to primary' });
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Add Family Member" subtitle="Include a member in your care plan" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card>
          <AppText style={styles.label}>Full Name</AppText>
          <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="e.g., Meera Verma" />
          <AppText style={styles.label}>Relation</AppText>
          <TextInput style={styles.input} value={relation} onChangeText={setRelation} placeholder="Spouse / Parent / Child" />
          <AppText style={styles.label}>Age</AppText>
          <TextInput style={styles.input} keyboardType="number-pad" value={age} onChangeText={setAge} placeholder="Age in years" />
          <AppText style={styles.label}>Blood Group</AppText>
          <TextInput style={styles.input} value={bloodGroup} onChangeText={setBloodGroup} placeholder="O+, A+, B+" />
          <PrimaryButton label="Save Member" onPress={submit} style={{ marginTop: 16 }} />
        </Card>
      </ScrollView>
    </View>
  );
}

export function DigitalPrescriptionsScreen({ prescriptions, onOpenPdf, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Digital Prescriptions" subtitle="Verified Rx records from your visits" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        {prescriptions.map((rx) => (
          <Card key={rx.id} style={styles.itemCard} onPress={() => onOpenPdf(rx)}>
            <View style={styles.rowBetween}>
              <AppText style={styles.itemTitle}>{rx.doctorName}</AppText>
              <Badge label={rx.id} tone="primary" />
            </View>
            <AppText style={styles.itemSub}>{rx.diagnosis}</AppText>
            <AppText style={styles.itemMeta}>{rx.date} · Patient: {rx.patientName} · {rx.medicines.length} medicines</AppText>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function PrescriptionPdfViewerScreen({ prescription, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Prescription Viewer" subtitle={prescription.id} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.pdfSheet}>
          <View style={styles.rowBetween}>
            <AppText style={styles.pdfBrand}>CAREBRIDGE DIGITAL RX</AppText>
            <AppText style={styles.itemMeta}>{prescription.date}</AppText>
          </View>
          <View style={styles.divider} />
          <AppText style={styles.itemTitle}>{prescription.doctorName}</AppText>
          <AppText style={styles.itemSub}>{prescription.specialty}</AppText>
          <AppText style={[styles.detailLine, { marginTop: 8 }]}>Patient: {prescription.patientName}</AppText>
          <AppText style={styles.detailLine}>Diagnosis: {prescription.diagnosis}</AppText>
          <View style={styles.divider} />
          <AppText style={styles.label}>Rx Medicines</AppText>
          {prescription.medicines.map((med, i) => (
            <View key={i} style={styles.medBox}>
              <AppText style={styles.medName}>{i + 1}. {med.name}</AppText>
              <AppText style={styles.itemSub}>{med.dose} · {med.frequency} · {med.duration}</AppText>
            </View>
          ))}
          <AppText style={[styles.label, { marginTop: 12 }]}>Doctor Notes</AppText>
          <AppText style={styles.itemSub}>{prescription.notes}</AppText>
        </Card>
        <PrimaryButton label="Download PDF (Demo)" onPress={() => Alert.alert('PDF Export', 'Prescription PDF download will connect to backend storage.')} />
      </ScrollView>
    </View>
  );
}

export function ReviewsRatingsScreen({ reviews, onAddReview, onBack }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const submit = () => {
    if (!comment.trim()) return;
    onAddReview({ id: `rev-${Date.now()}`, doctorId: 'doc-1', author: 'Priya V.', rating, date: 'Just now', comment: comment.trim() });
    setComment('');
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Reviews & Ratings" subtitle="Patient feedback" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.itemCard}>
          <AppText style={styles.label}>Write a Review</AppText>
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 10 }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <TouchableOpacity key={n} onPress={() => setRating(n)}>
                <AppText style={{ fontSize: 22, color: n <= rating ? COLORS.warning : COLORS.border }}>★</AppText>
              </TouchableOpacity>
            ))}
          </View>
          <TextInput style={styles.input} value={comment} onChangeText={setComment} placeholder="Share your consultation experience..." />
          <PrimaryButton label="Submit Review" onPress={submit} style={{ marginTop: 8 }} />
        </Card>
        {reviews.map((r) => (
          <Card key={r.id} style={styles.itemCard}>
            <View style={styles.rowBetween}>
              <AppText style={styles.itemTitle}>{r.author}</AppText>
              <AppText style={{ color: COLORS.warning, fontWeight: '700' }}>{'★'.repeat(r.rating)}</AppText>
            </View>
            <AppText style={styles.itemSub}>{r.comment}</AppText>
            <AppText style={styles.itemMeta}>{r.date}</AppText>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function NotificationsScreen({ notifications, onMarkAllRead, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader
        title="Notifications"
        subtitle="Alerts & reminders"
        onBack={onBack}
        right={
          <TouchableOpacity onPress={onMarkAllRead}>
            <AppText style={{ color: COLORS.primary, fontSize: 12, fontWeight: '700' }}>Mark all read</AppText>
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.scroll}>
        {notifications.map((n) => (
          <Card key={n.id} style={[styles.itemCard, n.unread && { borderColor: COLORS.primary }]}>
            <View style={styles.rowBetween}>
              <AppText style={styles.itemTitle}>{n.title}</AppText>
              {n.unread && <Badge label="New" tone="primary" />}
            </View>
            <AppText style={styles.itemSub}>{n.body}</AppText>
            <AppText style={styles.itemMeta}>{n.time}</AppText>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

export function AiHealthAssistantScreen({ onRecommendSearch, onBack }) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([
    { id: 'm1', role: 'bot', text: 'Hello! I am your Carebridge Health Assistant. Describe your symptoms and I can suggest which specialist to consult.' },
  ]);

  const send = (textOverride) => {
    const text = (textOverride || input).trim();
    if (!text) return;
    const reply = text.toLowerCase().includes('skin') || text.toLowerCase().includes('rash')
      ? 'For skin rashes or allergies, a Dermatologist is best. Would you like to browse Dermatologists?'
      : text.toLowerCase().includes('chest') || text.toLowerCase().includes('heart')
        ? 'For heart or blood pressure concerns, consult a Cardiologist. For severe chest pain, please seek emergency care immediately.'
        : 'Based on your symptoms, starting with a General Physician is recommended. You can book a same-day slot in Explore.';
    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text }, { id: `b-${Date.now() + 1}`, role: 'bot', text: reply }]);
    if (!textOverride) setInput('');
  };

  return (
    <View style={styles.flex}>
      <ScreenHeader title="AI Health Assistant" subtitle="Symptom guidance (Demo)" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 }}>
          {['Fever & cough', 'Skin rash', 'High BP check'].map((q) => (
            <TouchableOpacity key={q} style={styles.promptChip} onPress={() => send(q)}>
              <AppText style={styles.promptText}>{q}</AppText>
            </TouchableOpacity>
          ))}
        </View>
        {messages.map((m) => (
          <View key={m.id} style={[styles.chatBubble, m.role === 'user' ? styles.userBubble : styles.botBubble]}>
            <AppText style={{ color: m.role === 'user' ? '#FFFFFF' : COLORS.navy, fontSize: 13, lineHeight: 19 }}>{m.text}</AppText>
          </View>
        ))}
        <View style={styles.chatInputRow}>
          <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} value={input} onChangeText={setInput} placeholder="Describe symptoms..." />
          <PrimaryButton label="Send" onPress={() => send()} style={{ paddingVertical: 12 }} />
        </View>
        <SecondaryButton label="Find Recommended Doctors →" onPress={onRecommendSearch} style={{ marginTop: 12 }} />
      </ScrollView>
    </View>
  );
}

export function MedicalRecordsScreen({ profile, onOpenPrescriptions, onOpenLabTests, onOpenHealthStatus }) {
  const categories = [
    { icon: '📄', title: 'Prescription', sub: 'Updated 10 Dec 2026', bg: COLORS.skySoft, onPress: onOpenPrescriptions },
    { icon: '🧪', title: 'Lab Reports', sub: 'Updated 04 Dec 2026', bg: COLORS.indigoSoft, onPress: onOpenLabTests },
    { icon: '🩻', title: 'X-Ray Reports', sub: 'Updated 22 Nov 2026', bg: COLORS.tealSoft, onPress: () => Alert.alert('X-Ray Reports', '2 radiology scans archived in your health vault.') },
    { icon: '💉', title: 'Vaccination', sub: 'Updated 10 May 2026', bg: COLORS.amberSoft, onPress: () => Alert.alert('Vaccination', 'All routine immunizations are up to date.') },
    { icon: '❤️', title: 'Health Summary', sub: 'Updated 17 Dec 2026', bg: COLORS.coralSoft, onPress: onOpenHealthStatus },
  ];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Medical Records" subtitle="Your digital health vault" />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Card style={styles.profileCard}>
          <View style={styles.profileAvatar}>
            <AppText style={styles.profileAvatarText}>{(profile.name || 'P').slice(0, 2).toUpperCase()}</AppText>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <AppText style={styles.itemTitle}>{profile.name}</AppText>
            <AppText style={styles.itemSub}>ID: PAT-8821 · Blood Group {profile.bloodGroup}</AppText>
          </View>
        </Card>

        {categories.map((cat) => (
          <Card key={cat.title} style={styles.menuCard} onPress={cat.onPress}>
            <View style={[styles.recordIcon, { backgroundColor: cat.bg }]}>
              <AppText style={{ fontSize: 18 }}>{cat.icon}</AppText>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.itemTitle}>{cat.title}</AppText>
              <AppText style={styles.itemMeta}>{cat.sub}</AppText>
            </View>
            <AppText style={{ color: COLORS.textMuted, fontSize: 18, fontWeight: '700' }}>›</AppText>
          </Card>
        ))}

        <PrimaryButton
          label="Add New Record  +"
          onPress={() => Alert.alert('Upload Record', 'Document scanner & PDF upload will connect to backend storage.')}
          style={{ marginTop: 8 }}
        />
      </ScrollView>
    </View>
  );
}

export function ProfileScreen({ profile, onNavigate, onLogout }) {
  const menu = [
    { label: 'Edit Profile', sub: 'Personal details, address & blood group', screen: 'EditProfile' },
    { label: 'Family Members', sub: 'Manage care for loved ones', screen: 'Family' },
    { label: 'Medical Records', sub: 'Prescriptions, lab & X-ray vault', screen: 'Records' },
    { label: 'Payment History', sub: 'Transactions, receipts & refunds', screen: 'PaymentHistory' },
    { label: 'HealCare Premium', sub: 'Family membership & benefits', screen: 'PremiumMembership' },
    { label: 'Notifications', sub: 'Appointment & care alerts', screen: 'Notifications' },
    { label: 'AI Health Assistant', sub: 'Symptom checker & specialist finder', screen: 'AiAssistant' },
    { label: 'Help & Support', sub: 'FAQs & support tickets', screen: 'HelpSupport' },
    { label: 'Settings', sub: 'Preferences, privacy & terms', screen: 'Settings' },
  ];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Profile" subtitle="Account & medical records" />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.profileCard}>
          <View style={styles.profileAvatar}><AppText style={styles.profileAvatarText}>{(profile.name || 'P').slice(0, 2).toUpperCase()}</AppText></View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <AppText style={styles.itemTitle}>{profile.name}</AppText>
            <AppText style={styles.itemSub}>+91 {profile.phone} · {profile.city}</AppText>
            <AppText style={styles.itemMeta}>Age {profile.age} · Blood Group {profile.bloodGroup}</AppText>
          </View>
        </Card>
        {menu.map((item) => (
          <Card key={item.label} style={styles.menuCard} onPress={() => onNavigate(item.screen)}>
            <View style={{ flex: 1 }}>
              <AppText style={styles.itemTitle}>{item.label}</AppText>
              <AppText style={styles.itemSub}>{item.sub}</AppText>
            </View>
            <AppText style={{ color: COLORS.primary, fontWeight: '800' }}>→</AppText>
          </Card>
        ))}
        <SecondaryButton label="Sign Out" onPress={onLogout} style={{ backgroundColor: COLORS.dangerSoft, marginTop: 8 }} textStyle={{ color: COLORS.danger }} />
      </ScrollView>
    </View>
  );
}

export function SettingsScreen({ onNavigate, onBack }) {
  const [pushEnabled, setPushEnabled] = useState(true);
  const [smsEnabled, setSmsEnabled] = useState(true);

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Settings" subtitle="HealCare v1.0.0" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <Card style={styles.itemCard}>
          <View style={styles.rowBetween}>
            <View><AppText style={styles.itemTitle}>Push Notifications</AppText><AppText style={styles.itemSub}>Appointment reminders & Rx alerts</AppText></View>
            <Switch value={pushEnabled} onValueChange={setPushEnabled} trackColor={{ true: COLORS.primary }} />
          </View>
        </Card>
        <Card style={styles.itemCard}>
          <View style={styles.rowBetween}>
            <View><AppText style={styles.itemTitle}>SMS Updates</AppText><AppText style={styles.itemSub}>Slot confirmation messages</AppText></View>
            <Switch value={smsEnabled} onValueChange={setSmsEnabled} trackColor={{ true: COLORS.primary }} />
          </View>
        </Card>
        <Card style={styles.menuCard} onPress={() => onNavigate('PrivacyPolicy')}>
          <View style={{ flex: 1 }}><AppText style={styles.itemTitle}>Privacy Policy</AppText><AppText style={styles.itemSub}>How HealCare protects your data</AppText></View>
          <AppText style={{ color: COLORS.primary, fontWeight: '800' }}>→</AppText>
        </Card>
        <Card style={styles.menuCard} onPress={() => onNavigate('Terms')}>
          <View style={{ flex: 1 }}><AppText style={styles.itemTitle}>Terms & Conditions</AppText><AppText style={styles.itemSub}>Platform usage guidelines</AppText></View>
          <AppText style={{ color: COLORS.primary, fontWeight: '800' }}>→</AppText>
        </Card>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  tabRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, marginBottom: 12 },
  tabPill: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  tabPillActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  tabText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  itemCard: { marginBottom: 12 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '700', color: COLORS.navy },
  itemSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4, lineHeight: 17 },
  itemMeta: { fontSize: 11, color: COLORS.textMuted, marginTop: 6 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 12 },
  detailLine: { fontSize: 13, color: COLORS.navy, marginBottom: 6, fontWeight: '500' },
  label: { fontSize: 12, fontWeight: '700', color: COLORS.navy, marginBottom: 6 },
  input: { backgroundColor: COLORS.background, borderWidth: 1, borderColor: COLORS.border, borderRadius: RADIUS.md, paddingHorizontal: 14, paddingVertical: 11, fontSize: 13, color: COLORS.navy, marginBottom: 12 },
  pdfSheet: { marginBottom: 14 },
  pdfBrand: { fontSize: 12, fontWeight: '800', color: COLORS.primary, letterSpacing: 1 },
  medBox: { backgroundColor: COLORS.background, padding: 10, borderRadius: RADIUS.sm, marginBottom: 8 },
  medName: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  promptChip: { backgroundColor: COLORS.tealSoft, paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full },
  promptText: { fontSize: 12, fontWeight: '700', color: COLORS.teal },
  chatBubble: { padding: 12, borderRadius: RADIUS.md, marginBottom: 10, maxWidth: '85%' },
  botBubble: { backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignSelf: 'flex-start' },
  userBubble: { backgroundColor: COLORS.primary, alignSelf: 'flex-end' },
  chatInputRow: { flexDirection: 'row', gap: 10, alignItems: 'center', marginTop: 8 },
  profileCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  profileAvatar: { width: 54, height: 54, borderRadius: 27, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  profileAvatarText: { fontSize: 18, fontWeight: '800', color: COLORS.primary },
  recordIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  menuCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, paddingVertical: 14 },
});

