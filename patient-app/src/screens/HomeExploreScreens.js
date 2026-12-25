import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Alert, Animated, Image, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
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

  // Subtle live heartbeat pulse animation
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.18, duration: 750, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 750, useNativeDriver: true }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

  const quickActions = [
    { label: 'Lab Test', sub: 'Home sample', image: require('../../assets/cat-lab.jpg'), bg: '#E6F7F5', border: '#99F6E4', shadow: '#0D9488', onPress: onOpenLabTests },
    { label: 'Medicines', sub: 'Order Rx', image: require('../../assets/cat-medicines.jpg'), bg: '#E0F2FE', border: '#BAE6FD', shadow: '#0EA5E9', onPress: onOpenRecords },
    { label: 'Reports', sub: 'Health vault', image: require('../../assets/cat-reports.jpg'), bg: '#EEF2FF', border: '#C7D2FE', shadow: '#6366F1', onPress: onOpenRecords },
    { label: 'Emergency', sub: '24/7 Helpline', image: require('../../assets/cat-emergency.jpg'), bg: '#FFF0EE', border: '#FECACA', shadow: '#E5484D', onPress: () => Alert.alert('24/7 Emergency', 'Calling emergency helpline (Demo: 108).') },
  ];

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Top Bar */}
      <FadeInView delay={0}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <BrandLogo size={40} />
            <View>
              <AppText style={styles.dashTitle}>HealCare</AppText>
              <AppText style={styles.dashGreet}>Good Morning, {firstName} 👋</AppText>
            </View>
          </View>

          <View style={styles.topRight}>
            <PressableScale style={styles.cityChip} onPress={onChangeCity}>
              <AppText style={styles.cityChipText}>📍 {(profile.city || 'Delhi').split(' ')[0]} ▾</AppText>
            </PressableScale>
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

      {/* Elevated Search Bar */}
      <FadeInView delay={40}>
        <PressableScale style={styles.searchBar} onPress={onOpenSearch}>
          <View style={styles.searchIconPill}>
            <AppText style={styles.searchIcon}>🔍</AppText>
          </View>
          <AppText style={styles.searchPlaceholder}>Search doctors, clinics, tests...</AppText>
          <View style={styles.filterBadge}>
            <AppText style={styles.filterBadgeTxt}>Filter</AppText>
          </View>
        </PressableScale>
      </FadeInView>

      {/* Premium Multi-Color Hero Banner Card */}
      <FadeInView delay={80}>
        <PressableScale style={styles.heroCard} onPress={onOpenSearch}>
          <View style={styles.heroGlowTeal} />
          <View style={styles.heroGlowBlue} />
          <View style={styles.heroGlowCoral} />
          <View style={styles.heroCopy}>
            <View style={styles.heroBadge}>
              <AppText style={styles.heroBadgeTxt}>✦ 24/7 VERIFIED CARE</AppText>
            </View>
            <AppText style={styles.heroTitle}>Your Health,{'\n'}Our Priority</AppText>
            <AppText style={styles.heroSub}>Consult top doctors & book instant slots.</AppText>
            <View style={styles.heroCta}>
              <AppText style={styles.heroCtaTxt}>Book Now  →</AppText>
            </View>
          </View>
          <Image source={require('../../assets/hero-doctor.jpg')} style={styles.heroImg} resizeMode="cover" />
        </PressableScale>
      </FadeInView>

      {/* Quick Services (Compact 2x2 Grid with Real 3D Images) */}
      <FadeInView delay={120}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Quick Services</AppText>
        </View>
        <View style={styles.quickGrid}>
          {quickActions.map((qa) => (
            <PressableScale key={qa.label} style={[styles.quickCard, { borderColor: qa.border, shadowColor: qa.shadow }]} onPress={qa.onPress}>
              <Image source={qa.image} style={styles.quickThumb} resizeMode="cover" />
              <View style={{ flex: 1 }}>
                <AppText style={styles.quickLabel} numberOfLines={1}>{qa.label}</AppText>
                <AppText style={styles.quickSub} numberOfLines={1}>{qa.sub}</AppText>
              </View>
            </PressableScale>
          ))}
        </View>
      </FadeInView>

      {/* Health Overview Section */}
      <FadeInView delay={160}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Health Overview</AppText>
          <TouchableOpacity onPress={onOpenHealthStatus}>
            <AppText style={styles.viewAll}>View All →</AppText>
          </TouchableOpacity>
        </View>

        <Card style={styles.heartCard} onPress={onOpenHealthStatus}>
          <Animated.View style={{ transform: [{ scale: pulse }] }}>
            <Image source={require('../../assets/cat-cardio.jpg')} style={styles.heartImg} resizeMode="cover" />
          </Animated.View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
              <AppText style={styles.metricLabel}>Heart Rate</AppText>
              <Animated.View style={[styles.liveDot, { transform: [{ scale: pulse }] }]} />
            </View>
            <AppText style={styles.metricValue}>72 <AppText style={styles.metricUnit}>bpm</AppText></AppText>
            <View style={styles.pulseRow}>
              <View style={styles.pulseBar} />
              <AppText style={styles.pulseStatus}>Normal Sinus</AppText>
            </View>
          </View>
          <View style={styles.heartArrowBtn}>
            <AppText style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 14 }}>›</AppText>
          </View>
        </Card>

        <View style={styles.vitalsRow}>
          <Card style={[styles.vitalCard, styles.bpCard]} onPress={onOpenHealthStatus}>
            <View style={styles.vitalTop}>
              <View style={[styles.vitalIconPill, { backgroundColor: '#FFFFFF' }]}>
                <AppText style={styles.vitalIcon}>💙</AppText>
              </View>
              <AppText style={styles.vitalTitle}>Blood Pressure</AppText>
            </View>
            <AppText style={[styles.vitalValue, { color: '#0369A1' }]}>120/80</AppText>
            <AppText style={styles.vitalUnit}>mmHg · Optimal</AppText>
          </Card>

          <Card style={[styles.vitalCard, styles.sugarCard]} onPress={onOpenHealthStatus}>
            <View style={styles.vitalTop}>
              <View style={[styles.vitalIconPill, { backgroundColor: '#FFFFFF' }]}>
                <AppText style={styles.vitalIcon}>🩸</AppText>
              </View>
              <AppText style={styles.vitalTitle}>Blood Sugar</AppText>
            </View>
            <AppText style={[styles.vitalValue, { color: '#C2410C' }]}>98</AppText>
            <AppText style={styles.vitalUnit}>mg/dL · Fasting</AppText>
          </Card>
        </View>
      </FadeInView>

      {/* Upcoming Appointment */}
      <FadeInView delay={200}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Upcoming Appointment</AppText>
          <TouchableOpacity onPress={onOpenAppointments}>
            <AppText style={styles.viewAll}>All Visits →</AppText>
          </TouchableOpacity>
        </View>

        {nextAppointment ? (
          <Card style={styles.upcomingCard} onPress={() => onOpenAppointmentDetail(nextAppointment)}>
            <View style={styles.upcomingAccent} />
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
            <View style={styles.upcomingBtn}>
              <AppText style={styles.upcomingBtnTxt}>View</AppText>
            </View>
          </Card>
        ) : (
          <Card style={styles.upcomingCard} onPress={onOpenSearch}>
            <View style={styles.upcomingAccent} />
            <View style={{ flex: 1, marginLeft: 6 }}>
              <AppText style={styles.upcomingDoc}>No upcoming visits</AppText>
              <AppText style={styles.upcomingSpec}>Tap + below to book a specialist</AppText>
            </View>
            <View style={styles.upcomingBtn}>
              <AppText style={styles.upcomingBtnTxt}>Book</AppText>
            </View>
          </Card>
        )}
      </FadeInView>

      {/* Top Specialists */}
      <FadeInView delay={240}>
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

      {/* AI Health Assistant Banner */}
      <FadeInView delay={280}>
        <PressableScale style={styles.aiCard} onPress={onOpenAiAssistant}>
          <View style={styles.aiIcon}><AppText style={{ fontSize: 22 }}>🤖</AppText></View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <AppText style={styles.aiTitle}>Ask HealCare AI</AppText>
            <AppText style={styles.aiSub}>24/7 symptom guidance & specialist finder</AppText>
          </View>
          <View style={styles.aiPill}><AppText style={styles.aiPillTxt}>Ask →</AppText></View>
        </PressableScale>
      </FadeInView>

      {/* Family Premium Banner */}
      <FadeInView delay={320}>
        <PressableScale style={styles.premiumBanner} onPress={onOpenProfile}>
          <View style={{ flex: 1 }}>
            <AppText style={styles.premiumTag}>👑 FAMILY PLUS</AppText>
            <AppText style={styles.premiumTitle}>Care for Your Whole Family</AppText>
            <AppText style={styles.premiumSub}>Add up to 5 members & shared prescriptions</AppText>
          </View>
          <View style={styles.premiumBtn}>
            <AppText style={styles.premiumBtnTxt}>Explore</AppText>
          </View>
        </PressableScale>
      </FadeInView>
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
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.borderLight, paddingHorizontal: 10, height: 52, marginBottom: 16, ...SHADOWS.card },
  searchIconPill: { width: 34, height: 34, borderRadius: 17, backgroundColor: '#EAF2FF', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  searchPlaceholder: { flex: 1, fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  searchIcon: { fontSize: 15 },
  filterBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full },
  filterBadgeTxt: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  heroCard: {
    backgroundColor: '#0F2D52',
    borderRadius: RADIUS.xl,
    paddingLeft: 18,
    paddingTop: 18,
    paddingBottom: 18,
    paddingRight: 10,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.lg,
  },
  heroGlowTeal: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: '#0D9488', opacity: 0.35, top: -40, left: -20 },
  heroGlowBlue: { position: 'absolute', width: 160, height: 160, borderRadius: 80, backgroundColor: '#155EEF', opacity: 0.38, bottom: -55, right: 35 },
  heroGlowCoral: { position: 'absolute', width: 90, height: 90, borderRadius: 45, backgroundColor: '#E93B6B', opacity: 0.28, top: -25, right: -15 },
  heroCopy: { flex: 1, paddingRight: 8 },
  heroBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: RADIUS.full, marginBottom: 8 },
  heroBadgeTxt: { color: '#99F6E4', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', lineHeight: 27, letterSpacing: -0.5 },
  heroSub: { fontSize: 11, color: '#CBD5E1', marginTop: 6, lineHeight: 16 },
  heroCta: { backgroundColor: '#E93B6B', alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 9, borderRadius: RADIUS.full, marginTop: 14, shadowColor: '#E93B6B', shadowOpacity: 0.45, shadowRadius: 12, shadowOffset: { width: 0, height: 5 }, elevation: 6 },
  heroCtaTxt: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  heroImg: { width: 110, height: 142, borderRadius: 18, borderWidth: 2, borderColor: 'rgba(255,255,255,0.35)' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, marginTop: 4 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.2 },
  viewAll: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  heartCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 12, borderColor: '#FFE4E6', ...SHADOWS.card },
  heartImg: { width: 64, height: 64, borderRadius: 16 },
  liveDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#E93B6B' },
  heartArrowBtn: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#E93B6B', alignItems: 'center', justifyContent: 'center', shadowColor: '#E93B6B', shadowOpacity: 0.35, shadowRadius: 8, shadowOffset: { width: 0, height: 3 }, elevation: 4 },
  metricLabel: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  metricValue: { fontSize: 23, fontWeight: '800', color: COLORS.navy, marginTop: 2 },
  metricUnit: { fontSize: 13, fontWeight: '600', color: COLORS.textSecondary },
  pulseRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  pulseBar: { width: 42, height: 3, borderRadius: 2, backgroundColor: '#E93B6B' },
  pulseStatus: { fontSize: 11, fontWeight: '700', color: COLORS.primary },
  cardChevron: { fontSize: 22, color: COLORS.textMuted, fontWeight: '600' },
  vitalsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  vitalCard: { flex: 1, padding: 14, borderWidth: 1.2 },
  bpCard: { backgroundColor: '#E0F2FE', borderColor: '#BAE6FD', shadowColor: '#0EA5E9' },
  sugarCard: { backgroundColor: '#FFF7ED', borderColor: '#FED7AA', shadowColor: '#F97316' },
  vitalTop: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 8 },
  vitalIconPill: { width: 26, height: 26, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  vitalIcon: { fontSize: 13 },
  vitalTitle: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  vitalValue: { fontSize: 20, fontWeight: '800' },
  vitalUnit: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2, fontWeight: '600' },
  upcomingCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 20, overflow: 'hidden', position: 'relative', ...SHADOWS.card },
  upcomingAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: COLORS.primary },
  upcomingImg: { width: 52, height: 52, borderRadius: 26, marginLeft: 4 },
  upcomingDoc: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  upcomingSpec: { fontSize: 12, color: COLORS.textSecondary, marginTop: 1 },
  upcomingTime: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginTop: 4 },
  upcomingBtn: { backgroundColor: COLORS.primary, paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, ...SHADOWS.primary },
  upcomingBtnTxt: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  quickGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 10, marginBottom: 20 },
  quickCard: { width: '48.2%', flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1.2, padding: 8, shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 4 }, elevation: 3 },
  quickThumb: { width: 42, height: 42, borderRadius: 11 },
  quickLabel: { fontSize: 12, fontWeight: '800', color: COLORS.navy },
  quickSub: { fontSize: 10, color: COLORS.textSecondary, marginTop: 1, fontWeight: '500' },
  aiCard: { flexDirection: 'row', alignItems: 'center', padding: 16, marginTop: 6, marginBottom: 14, backgroundColor: '#4F46E5', borderRadius: RADIUS.xl, shadowColor: '#4F46E5', shadowOpacity: 0.32, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 7 },
  aiIcon: { width: 44, height: 44, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  aiTitle: { fontSize: 15, fontWeight: '800', color: '#FFFFFF' },
  aiSub: { fontSize: 11, color: '#E0E7FF', marginTop: 2 },
  aiPill: { backgroundColor: '#F59E0B', paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, shadowColor: '#F59E0B', shadowOpacity: 0.4, shadowRadius: 8, elevation: 4 },
  aiPillTxt: { color: '#172B4D', fontSize: 12, fontWeight: '800' },
  premiumBanner: { backgroundColor: '#155EEF', borderRadius: RADIUS.xl, padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 10, shadowColor: '#155EEF', shadowOpacity: 0.3, shadowRadius: 16, shadowOffset: { width: 0, height: 8 }, elevation: 7 },
  premiumTag: { color: '#FDE68A', fontSize: 10, fontWeight: '800', letterSpacing: 1 },
  premiumTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', marginTop: 4 },
  premiumSub: { color: '#DBEAFE', fontSize: 11, marginTop: 3 },
  premiumBtn: { backgroundColor: '#FFFFFF', paddingHorizontal: 15, paddingVertical: 9, borderRadius: RADIUS.full },
  premiumBtnTxt: { color: '#155EEF', fontSize: 12, fontWeight: '800' },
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
