import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, BrandLogo, Card, DoctorCard, EmptyState, FadeInView, PressableScale, PrimaryButton, ScreenHeader } from '../components/UI';
import { LAB_TESTS, SPECIALTIES } from '../data/mockData';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

export function HomeScreen({
  profile,
  doctors,
  appointments,
  unreadCount,
  onOpenNotifications,
  onOpenProfile,
  onOpenSearch,
  onOpenHealthStatus,
  onSelectDoctor,
  onOpenAppointments,
  onOpenAppointmentDetail,
  onOpenRecords,
  onOpenLabTests,
  onOpenAiAssistant,
  onChangeCity,
}) {
  const nextAppointment = appointments.find((a) => a.status === 'Confirmed' || a.status === 'Requested');
  const firstName = (profile.name || 'Priya').split(' ')[0];
  const nextDoc = doctors.find((d) => d.name === nextAppointment?.doctorName) || doctors[0];

  const quickActions = [
    { label: 'Lab Test', icon: '🧪', bg: COLORS.skySoft, onPress: onOpenLabTests },
    { label: 'Medicines', icon: '💊', bg: COLORS.tealSoft, onPress: onOpenRecords },
    { label: 'Reports', icon: '📋', bg: COLORS.indigoSoft, onPress: onOpenRecords },
    { label: 'Emergency', icon: '➕', bg: COLORS.coralSoft, onPress: () => Alert.alert('24/7 Emergency', 'Calling ambulance / emergency helpline (Demo: 108).') },
  ];

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Top Bar: Logo + Dashboard + Greeting + Bell */}
      <FadeInView delay={0}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <BrandLogo size={36} />
            <View>
              <AppText style={styles.dashTitle}>Dashboard</AppText>
              <AppText style={styles.dashGreet}>Good Morning, {firstName} 👋</AppText>
            </View>
          </View>

          <View style={styles.topRight}>
            <TouchableOpacity style={styles.cityChip} onPress={onChangeCity}>
              <AppText style={styles.cityChipText}>📍 {(profile.city || 'Delhi').split(' ')[0]}</AppText>
            </TouchableOpacity>
            <PressableScale style={styles.bellBtn} onPress={onOpenNotifications} accessibilityLabel="Notifications">
              <AppText style={styles.bellGlyph}>🔔</AppText>
              {unreadCount > 0 && (
                <View style={styles.bellBadge}>
                  <AppText style={styles.bellBadgeText}>{unreadCount}</AppText>
                </View>
              )}
            </PressableScale>
          </View>
        </View>
      </FadeInView>

      {/* Search Bar */}
      <FadeInView delay={40}>
        <PressableScale style={styles.searchBar} onPress={onOpenSearch}>
          <AppText style={styles.searchPlaceholder}>Search doctors, services...</AppText>
          <AppText style={styles.searchIcon}>🔍</AppText>
        </PressableScale>
      </FadeInView>

      {/* Health Overview Section (matching Screen 02) */}
      <FadeInView delay={80}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Health Overview</AppText>
          <TouchableOpacity onPress={onOpenHealthStatus}>
            <AppText style={styles.viewAll}>View All</AppText>
          </TouchableOpacity>
        </View>

        <Card style={styles.heartCard} onPress={onOpenHealthStatus}>
          <Image source={require('../../assets/cat-cardio.jpg')} style={styles.heartImg} resizeMode="cover" />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <AppText style={styles.metricLabel}>Heart Rate</AppText>
            <AppText style={styles.metricValue}>72 <AppText style={styles.metricUnit}>bpm</AppText></AppText>
            <View style={styles.pulseRow}>
              <View style={styles.pulseBar} />
              <AppText style={styles.pulseStatus}>● Normal Sinus</AppText>
            </View>
          </View>
          <AppText style={styles.cardChevron}>›</AppText>
        </Card>

        <View style={styles.vitalsRow}>
          <Card style={[styles.vitalCard, { backgroundColor: COLORS.tealSoft, borderColor: '#CCEBE7' }]} onPress={onOpenHealthStatus}>
            <View style={styles.vitalTop}>
              <AppText style={styles.vitalIcon}>💙</AppText>
              <AppText style={styles.vitalTitle}>Blood Pressure</AppText>
            </View>
            <AppText style={styles.vitalValue}>120/80</AppText>
            <AppText style={styles.vitalUnit}>mmHg · Optimal</AppText>
          </Card>

          <Card style={[styles.vitalCard, { backgroundColor: COLORS.coralSoft, borderColor: '#FCDAD5' }]} onPress={onOpenHealthStatus}>
            <View style={styles.vitalTop}>
              <AppText style={styles.vitalIcon}>🩸</AppText>
              <AppText style={styles.vitalTitle}>Blood Sugar</AppText>
            </View>
            <AppText style={styles.vitalValue}>98</AppText>
            <AppText style={styles.vitalUnit}>mg/dL · Fasting</AppText>
          </Card>
        </View>
      </FadeInView>

      {/* Upcoming Appointment */}
      <FadeInView delay={130}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Upcoming Appointment</AppText>
          <TouchableOpacity onPress={onOpenAppointments}>
            <AppText style={styles.viewAll}>View All</AppText>
          </TouchableOpacity>
        </View>

        {nextAppointment ? (
          <Card style={styles.upcomingCard} onPress={() => onOpenAppointmentDetail(nextAppointment)}>
            <Image
              source={nextDoc?.photo || require('../../assets/doctor-priya.jpg')}
              style={styles.upcomingImg}
              resizeMode="cover"
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.upcomingDoc}>{nextAppointment.doctorName}</AppText>
              <AppText style={styles.upcomingSpec}>{nextAppointment.specialty}</AppText>
              <AppText style={styles.upcomingTime}>📅 {nextAppointment.date} · {nextAppointment.time}</AppText>
            </View>
            <AppText style={styles.cardChevron}>›</AppText>
          </Card>
        ) : (
          <Card style={styles.upcomingCard} onPress={onOpenSearch}>
            <View style={{ flex: 1 }}>
              <AppText style={styles.upcomingDoc}>No upcoming visits</AppText>
              <AppText style={styles.upcomingSpec}>Tap + below to book a specialist</AppText>
            </View>
            <AppText style={styles.cardChevron}>›</AppText>
          </Card>
        )}
      </FadeInView>

      {/* Quick Actions (Lab Test, Medicines, Reports, Emergency) */}
      <FadeInView delay={170}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Quick Actions</AppText>
        </View>
        <View style={styles.quickRow}>
          {quickActions.map((qa) => (
            <PressableScale key={qa.label} style={styles.quickItem} onPress={qa.onPress}>
              <View style={[styles.quickBox, { backgroundColor: qa.bg }]}>
                <AppText style={styles.quickEmoji}>{qa.icon}</AppText>
              </View>
              <AppText style={styles.quickLabel}>{qa.label}</AppText>
            </PressableScale>
          ))}
        </View>
      </FadeInView>

      {/* Popular Doctors */}
      <FadeInView delay={210}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Top Specialists</AppText>
          <TouchableOpacity onPress={onOpenSearch}>
            <AppText style={styles.viewAll}>Find Doctors →</AppText>
          </TouchableOpacity>
        </View>
        {doctors.slice(0, 2).map((doc) => (
          <DoctorCard key={doc.id} doctor={doc} onPress={() => onSelectDoctor(doc)} />
        ))}
      </FadeInView>

      {/* AI Health Assistant Shortcut */}
      <Card style={styles.aiCard} onPress={onOpenAiAssistant}>
        <View style={styles.aiIcon}><AppText style={{ fontSize: 20 }}>🤖</AppText></View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <AppText style={styles.aiTitle}>AI Health Assistant</AppText>
          <AppText style={styles.aiSub}>24/7 symptom guidance & specialist finder</AppText>
        </View>
        <View style={styles.aiPill}><AppText style={styles.aiPillTxt}>Ask →</AppText></View>
      </Card>
    </ScrollView>
  );
}

export function HealthStatusScreen({ onBack }) {
  const [tab, setTab] = useState('Overview');
  const bars = [
    { day: 'Mon', h: 48 },
    { day: 'Tue', h: 64 },
    { day: 'Wed', h: 52 },
    { day: 'Thu', h: 72 },
    { day: 'Fri', h: 60 },
    { day: 'Sat', h: 88, active: true, val: '8,432' },
    { day: 'Sun', h: 56 },
  ];

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Health Status" subtitle="Vitals & daily wellness" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.statusTabs}>
          {['Overview', 'Heart', 'Activity', 'Sleep'].map((t) => (
            <TouchableOpacity key={t} onPress={() => setTab(t)} style={[styles.statusTab, tab === t && styles.statusTabActive]}>
              <AppText style={[styles.statusTabTxt, tab === t && styles.statusTabTxtActive]}>{t}</AppText>
            </TouchableOpacity>
          ))}
        </View>

        <Card style={styles.gaugeCard}>
          <View style={styles.gaugeRing}>
            <Image source={require('../../assets/cat-cardio.jpg')} style={styles.gaugeImg} resizeMode="cover" />
          </View>
          <View style={{ flex: 1, marginLeft: 18 }}>
            <AppText style={styles.metricLabel}>Heart Rate</AppText>
            <AppText style={{ fontSize: 28, fontWeight: '800', color: COLORS.navy }}>72 <AppText style={{ fontSize: 14, color: COLORS.textSecondary }}>bpm</AppText></AppText>
            <AppText style={{ fontSize: 12, fontWeight: '700', color: COLORS.primary, marginTop: 4 }}>● Normal</AppText>
          </View>
        </Card>

        <View style={styles.miniStatsRow}>
          {[
            { icon: '👣', lbl: 'Steps', val: '8,432', bg: COLORS.skySoft },
            { icon: '🔥', lbl: 'Calories', val: '520 kcal', bg: COLORS.coralSoft },
            { icon: '🌙', lbl: 'Sleep', val: '7h 30m', bg: COLORS.indigoSoft },
          ].map((s) => (
            <Card key={s.lbl} style={[styles.miniStatCard, { backgroundColor: s.bg }]}>
              <AppText style={{ fontSize: 18 }}>{s.icon}</AppText>
              <AppText style={styles.miniStatLbl}>{s.lbl}</AppText>
              <AppText style={styles.miniStatVal}>{s.val}</AppText>
            </Card>
          ))}
        </View>

        <Card style={{ marginTop: 14 }}>
          <View style={styles.sectionHeader}>
            <AppText style={styles.sectionTitle}>Weekly Activity</AppText>
            <AppText style={styles.viewAll}>8,432 steps</AppText>
          </View>
          <View style={styles.chartRow}>
            {bars.map((b) => (
              <View key={b.day} style={styles.barCol}>
                {b.active && <View style={styles.barTag}><AppText style={styles.barTagTxt}>{b.val}</AppText></View>}
                <View style={[styles.barTrack]}>
                  <View style={[styles.barFill, { height: b.h, backgroundColor: b.active ? COLORS.primary : '#7DD3C8' }]} />
                </View>
                <AppText style={styles.barDay}>{b.day}</AppText>
              </View>
            ))}
          </View>
        </Card>
      </ScrollView>
    </View>
  );
}

export function DoctorSearchScreen({ doctors, initialQuery = '', initialSpecialty = 'All', onSelectDoctor, onBack }) {
  const [query, setQuery] = useState(initialQuery);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [onlyToday, setOnlyToday] = useState(false);

  useEffect(() => {
    setSpecialty(initialSpecialty || 'All');
  }, [initialSpecialty]);

  const filtered = useMemo(() => {
    return doctors.filter((doc) => {
      const matchesQuery = `${doc.name} ${doc.specialty} ${doc.clinic} ${doc.about}`.toLowerCase().includes(query.toLowerCase());
      const matchesSpec = specialty === 'All' || doc.specialty.toLowerCase().includes(specialty.toLowerCase());
      const matchesToday = !onlyToday || doc.availability === 'Available Today';
      return matchesQuery && matchesSpec && matchesToday;
    });
  }, [doctors, query, specialty, onlyToday]);

  return (
    <View style={styles.flex}>
      <ScreenHeader title="Find Doctors" subtitle={`${filtered.length} verified specialists`} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchInputWrap}>
          <AppText style={styles.searchIcon}>🔍</AppText>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search doctors, specialists..."
            placeholderTextColor={COLORS.textMuted}
            style={styles.searchTextInput}
          />
          {query ? (
            <TouchableOpacity onPress={() => setQuery('')}>
              <AppText style={styles.clearText}>✕</AppText>
            </TouchableOpacity>
          ) : null}
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chipRow}>
          {['All', ...SPECIALTIES.map((s) => s.label)].map((item) => (
            <TouchableOpacity
              key={item}
              onPress={() => setSpecialty(item)}
              style={[styles.filterChip, specialty === item && styles.filterChipActive]}
            >
              <AppText style={[styles.filterChipText, specialty === item && styles.filterChipTextActive]}>{item}</AppText>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <TouchableOpacity
          onPress={() => setOnlyToday(!onlyToday)}
          style={[styles.todayToggle, onlyToday && styles.todayToggleActive]}
        >
          <AppText style={[styles.todayToggleText, onlyToday && { color: COLORS.primary }]}>
            {onlyToday ? '✓ Available Today Only' : 'Filter: Available Today'}
          </AppText>
        </TouchableOpacity>

        {filtered.length ? (
          filtered.map((doc) => <DoctorCard key={doc.id} doctor={doc} onPress={() => onSelectDoctor(doc)} />)
        ) : (
          <EmptyState
            icon="🩺"
            title="No doctors found"
            message="Try clearing your filters or searching another specialty."
            actionLabel="Reset Filters"
            onAction={() => { setQuery(''); setSpecialty('All'); setOnlyToday(false); }}
          />
        )}
      </ScrollView>
    </View>
  );
}

export function LabTestsScreen({ onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Lab Tests" subtitle="Home sample collection" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.labPromo}>
          <View style={{ flex: 1 }}>
            <AppText style={styles.labPromoTitle}>Up to 70% off on Lab Packages*</AppText>
            <AppText style={styles.labPromoSub}>NABL certified labs · Digital reports in 24 hrs</AppText>
          </View>
          <AppText style={{ fontSize: 28 }}>🧪</AppText>
        </View>

        {LAB_TESTS.map((test) => (
          <Card
            key={test.id}
            style={styles.labCard}
            onPress={() => Alert.alert(test.name, `Demo booking selected for ₹${test.price}.`)}
          >
            <View style={[styles.labDot, { backgroundColor: test.tint }]}>
              <AppText style={{ fontSize: 18 }}>🧪</AppText>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.labTitle}>{test.name}</AppText>
              <AppText style={styles.labSub}>{test.subtitle}</AppText>
            </View>
            <View style={{ alignItems: 'flex-end' }}>
              <AppText style={styles.labPrice}>₹{test.price}</AppText>
              <AppText style={styles.labStrike}>₹{test.originalPrice}</AppText>
            </View>
          </Card>
        ))}

        <PrimaryButton
          label="Schedule Home Collection"
          onPress={() => Alert.alert('Lab Booking Preview', 'Lab package booking will connect to the backend lab partner API.')}
          style={{ marginTop: 10 }}
        />
      </ScrollView>
    </View>
  );
}

export function SpecialtyCategoriesScreen({ onSelectSpecialty, onBack }) {
  return (
    <View style={styles.flex}>
      <ScreenHeader title="Specialties" subtitle="Choose a department to explore doctors" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.specGrid}>
        {SPECIALTIES.map((spec) => (
          <Card key={spec.id} style={styles.specGridCard} onPress={() => onSelectSpecialty(spec.label)}>
            <View style={[styles.specIconBox, { backgroundColor: spec.tint }]}>
              <AppText style={styles.specIcon}>{spec.icon}</AppText>
            </View>
            <AppText style={styles.specGridTitle}>{spec.label}</AppText>
            <AppText style={styles.specGridCount}>{spec.doctorsCount} doctors</AppText>
          </Card>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: COLORS.background },
  scroll: { paddingHorizontal: 20, paddingBottom: 34 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, marginBottom: 14 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  dashTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.3 },
  dashGreet: { fontSize: 12, color: COLORS.textSecondary, fontWeight: '500' },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  cityChip: { backgroundColor: COLORS.primarySoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.full },
  cityChipText: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  bellBtn: { width: 38, height: 38, borderRadius: 12, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.borderLight, alignItems: 'center', justifyContent: 'center', position: 'relative', ...SHADOWS.sm },
  bellGlyph: { fontSize: 16 },
  bellBadge: { position: 'absolute', top: 4, right: 4, minWidth: 15, height: 15, borderRadius: 8, backgroundColor: COLORS.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  bellBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  searchBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: COLORS.card, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.borderLight, paddingHorizontal: 18, height: 48, marginBottom: 18, ...SHADOWS.sm },
  searchPlaceholder: { fontSize: 13, color: COLORS.textMuted, fontWeight: '500' },
  searchIcon: { fontSize: 16 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  viewAll: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  heartCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 12 },
  heartImg: { width: 64, height: 64, borderRadius: 16 },
  metricLabel: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  metricValue: { fontSize: 22, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  metricUnit: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  pulseRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  pulseBar: { width: 38, height: 3, borderRadius: 2, backgroundColor: COLORS.coral },
  pulseStatus: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  cardChevron: { fontSize: 22, color: COLORS.textMuted, fontWeight: '600' },
  vitalsRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  vitalCard: { flex: 1, padding: 14 },
  vitalTop: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 8 },
  vitalIcon: { fontSize: 14 },
  vitalTitle: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  vitalValue: { fontSize: 19, fontWeight: '800', color: COLORS.navy },
  vitalUnit: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  upcomingCard: { flexDirection: 'row', alignItems: 'center', padding: 13, marginBottom: 18 },
  upcomingImg: { width: 52, height: 52, borderRadius: 26 },
  upcomingDoc: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  upcomingSpec: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  upcomingTime: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20, gap: 10 },
  quickItem: { flex: 1, alignItems: 'center' },
  quickBox: { width: '100%', aspectRatio: 1, borderRadius: RADIUS.lg, alignItems: 'center', justifyContent: 'center', marginBottom: 6, ...SHADOWS.sm },
  quickEmoji: { fontSize: 22 },
  quickLabel: { fontSize: 11, fontWeight: '700', color: COLORS.navy, textAlign: 'center' },
  aiCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginTop: 4, backgroundColor: COLORS.primarySoft, borderColor: '#BCE7E2' },
  aiIcon: { width: 42, height: 42, borderRadius: 13, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...SHADOWS.sm },
  aiTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  aiSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  aiPill: { backgroundColor: COLORS.primary, paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full },
  aiPillTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  statusTabs: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  statusTab: { flex: 1, paddingVertical: 9, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  statusTabActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  statusTabTxt: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  statusTabTxtActive: { color: '#FFFFFF' },
  gaugeCard: { flexDirection: 'row', alignItems: 'center', padding: 18, marginBottom: 14 },
  gaugeRing: { width: 92, height: 92, borderRadius: 46, borderWidth: 7, borderColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  gaugeImg: { width: 78, height: 78, borderRadius: 39 },
  miniStatsRow: { flexDirection: 'row', gap: 10 },
  miniStatCard: { flex: 1, alignItems: 'center', paddingVertical: 14, paddingHorizontal: 8 },
  miniStatLbl: { fontSize: 11, color: COLORS.textSecondary, marginTop: 5 },
  miniStatVal: { fontSize: 13, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  chartRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 126, paddingTop: 20 },
  barCol: { alignItems: 'center', flex: 1, position: 'relative' },
  barTag: { position: 'absolute', top: -18, backgroundColor: COLORS.primary, paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6 },
  barTagTxt: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  barTrack: { width: 10, height: 88, borderRadius: 5, backgroundColor: COLORS.surfaceMuted, justifyContent: 'flex-end', overflow: 'hidden' },
  barFill: { width: 10, borderRadius: 5 },
  barDay: { fontSize: 10, color: COLORS.textSecondary, marginTop: 6, fontWeight: '600' },
  searchInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 16, height: 48, marginBottom: 12, ...SHADOWS.sm },
  searchTextInput: { flex: 1, fontSize: 14, color: COLORS.navy, marginLeft: 8 },
  clearText: { fontSize: 15, color: COLORS.textMuted, paddingLeft: 8 },
  chipRow: { gap: 8, paddingBottom: 12 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  todayToggle: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14 },
  todayToggleActive: { backgroundColor: COLORS.primarySoft, borderColor: COLORS.primary },
  todayToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  labPromo: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 16, ...SHADOWS.primary },
  labPromoTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  labPromoSub: { color: '#CCFBF1', fontSize: 11, marginTop: 3 },
  labCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 14 },
  labDot: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  labTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  labSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  labPrice: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  labStrike: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'line-through', marginTop: 1 },
  specGrid: { padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  specGridCard: { width: '48%', alignItems: 'center', paddingVertical: 18 },
  specIconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  specIcon: { fontSize: 22 },
  specGridTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  specGridCount: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
});
