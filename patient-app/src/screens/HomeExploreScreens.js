import React, { useEffect, useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, BrandLogo, Card, DoctorCard, EmptyState, FadeInView, PressableScale, ScreenHeader } from '../components/UI';
import { NEARBY_CLINICS, SPECIALTIES } from '../data/mockData';
import { COLORS, RADIUS, SHADOWS } from '../constants/theme';

export function HomeScreen({
  profile,
  doctors,
  appointments,
  unreadCount,
  onOpenNotifications,
  onOpenProfile,
  onOpenSearch,
  onOpenSpecialties,
  onSelectSpecialty,
  onSelectDoctor,
  onOpenAppointments,
  onOpenAppointmentDetail,
  onOpenFamily,
  onOpenAiAssistant,
  onChangeCity,
}) {
  const nextAppointment = appointments.find((a) => a.status === 'Confirmed' || a.status === 'Requested');
  const firstName = (profile.name || 'Priya').split(' ')[0];

  const quickActions = [
    { label: 'Clinic Visit', icon: '🏥', bg: COLORS.primarySoft, color: COLORS.primary, onPress: onOpenSearch },
    { label: 'Video Consult', icon: '📹', bg: COLORS.tealSoft, color: COLORS.teal, onPress: onOpenSearch },
    { label: 'AI Assistant', icon: '🤖', bg: COLORS.indigoSoft, color: COLORS.indigo, onPress: onOpenAiAssistant },
    { label: 'Family Care', icon: '👨‍👩‍👧', bg: COLORS.amberSoft, color: '#B45309', onPress: onOpenFamily },
  ];

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Top Bar */}
      <FadeInView delay={0}>
        <View style={styles.topBar}>
          <PressableScale style={styles.locationBtn} onPress={onChangeCity}>
            <View style={styles.pinPill}><AppText style={styles.pin}>📍</AppText></View>
            <View>
              <AppText style={styles.locationLabel}>LOCATION</AppText>
              <AppText style={styles.locationText}>{profile.city || 'New Delhi'} ▾</AppText>
            </View>
          </PressableScale>

          <View style={styles.topRight}>
            <PressableScale style={styles.bellBtn} onPress={onOpenNotifications} accessibilityLabel="Notifications">
              <AppText style={styles.bellGlyph}>🔔</AppText>
              {unreadCount > 0 && (
                <View style={styles.bellBadge}>
                  <AppText style={styles.bellBadgeText}>{unreadCount}</AppText>
                </View>
              )}
            </PressableScale>
            <PressableScale style={styles.avatarBtn} onPress={onOpenProfile} accessibilityLabel="Profile">
              <AppText style={styles.avatarText}>{(profile.name || 'P').slice(0, 2).toUpperCase()}</AppText>
            </PressableScale>
          </View>
        </View>
      </FadeInView>

      {/* Personalized Greeting */}
      <FadeInView delay={50}>
        <View style={styles.greetingRow}>
          <View style={{ flex: 1 }}>
            <AppText style={styles.greetingOverline}>CAREBRIDGE HEALTHCARE</AppText>
            <AppText style={styles.greeting}>Hello, {firstName}!</AppText>
            <AppText style={styles.greetingSub}>Take care of your health today</AppText>
          </View>
          <BrandLogo size={44} />
        </View>
      </FadeInView>

      {/* Elevated Search Bar */}
      <FadeInView delay={100}>
        <PressableScale style={styles.searchBar} onPress={onOpenSearch}>
          <View style={styles.searchIconBox}><AppText style={styles.searchIcon}>🔍</AppText></View>
          <AppText style={styles.searchPlaceholder}>Search doctor, specialty or symptoms...</AppText>
          <View style={styles.searchFilterTag}><AppText style={styles.searchFilterText}>Filter</AppText></View>
        </PressableScale>
      </FadeInView>

      {/* Layered Multi-Color Hero Banner */}
      <FadeInView delay={150}>
        <View style={styles.heroBanner}>
          <View style={styles.heroGlowBlue} />
          <View style={styles.heroGlowTeal} />
          <View style={styles.heroCopy}>
            <View style={styles.heroBadge}>
              <AppText style={styles.heroBadgeText}>✦ 24/7 VERIFIED CARE</AppText>
            </View>
            <AppText style={styles.heroTitle}>Your Health{'\n'}in Good Hands</AppText>
            <AppText style={styles.heroSub}>Book instant appointments with top specialists near you.</AppText>
            <PressableScale style={styles.heroBtn} onPress={onOpenSearch}>
              <AppText style={styles.heroBtnText}>Book Now →</AppText>
            </PressableScale>
          </View>
          <View style={styles.heroArt}>
            <BrandLogo size={72} />
            <View style={styles.heroTag}>
              <AppText style={styles.heroTagText}>Trusted Doctors</AppText>
            </View>
          </View>
        </View>
      </FadeInView>

      {/* 4-Color Quick Service Strip */}
      <FadeInView delay={200}>
        <View style={styles.quickRow}>
          {quickActions.map((qa) => (
            <PressableScale key={qa.label} style={styles.quickItem} onPress={qa.onPress}>
              <View style={[styles.quickIcon, { backgroundColor: qa.bg }]}>
                <AppText style={{ fontSize: 20 }}>{qa.icon}</AppText>
              </View>
              <AppText style={styles.quickLabel} numberOfLines={1}>{qa.label}</AppText>
            </PressableScale>
          ))}
        </View>
      </FadeInView>

      {/* Specialty Category Cards */}
      <FadeInView delay={240}>
        <View style={styles.sectionHeader}>
          <View>
            <AppText style={styles.sectionTitle}>Specialties</AppText>
            <AppText style={styles.sectionSub}>Consult top medical departments</AppText>
          </View>
          <TouchableOpacity onPress={onOpenSpecialties}>
            <AppText style={styles.seeAll}>See All →</AppText>
          </TouchableOpacity>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.specRow}>
          {SPECIALTIES.map((spec) => (
            <PressableScale key={spec.id} style={styles.specCard} onPress={() => onSelectSpecialty(spec.label)}>
              <View style={[styles.specIconBox, { backgroundColor: spec.tint }]}>
                <AppText style={styles.specIcon}>{spec.icon}</AppText>
              </View>
              <AppText style={styles.specLabel} numberOfLines={2}>{spec.short}</AppText>
            </PressableScale>
          ))}
        </ScrollView>
      </FadeInView>

      {/* Popular Doctors */}
      <FadeInView delay={280}>
        <View style={styles.sectionHeader}>
          <View>
            <AppText style={styles.sectionTitle}>Popular Doctors</AppText>
            <AppText style={styles.sectionSub}>Highly rated by patients</AppText>
          </View>
          <TouchableOpacity onPress={onOpenSearch}>
            <AppText style={styles.seeAll}>See All →</AppText>
          </TouchableOpacity>
        </View>
        {doctors.slice(0, 2).map((doc) => (
          <DoctorCard key={doc.id} doctor={doc} onPress={() => onSelectDoctor(doc)} />
        ))}
      </FadeInView>

      {/* Upcoming Appointment Card */}
      <FadeInView delay={320}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Your Next Appointment</AppText>
          <TouchableOpacity onPress={onOpenAppointments}>
            <AppText style={styles.seeAll}>All Visits →</AppText>
          </TouchableOpacity>
        </View>
        {nextAppointment ? (
          <Card style={styles.nextAptCard} onPress={() => onOpenAppointmentDetail(nextAppointment)}>
            <View style={styles.nextAptAccent} />
            <View style={styles.nextAptIcon}>
              <AppText style={{ fontSize: 20 }}>📅</AppText>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.nextAptTime}>{nextAppointment.date} • {nextAppointment.time}</AppText>
              <AppText style={styles.nextAptDoc}>{nextAppointment.doctorName} · {nextAppointment.specialty}</AppText>
            </View>
            <View style={styles.viewDetailsPill}>
              <AppText style={styles.viewDetailsText}>Details →</AppText>
            </View>
          </Card>
        ) : (
          <Card style={styles.nextAptCard} onPress={onOpenSearch}>
            <View style={styles.nextAptIcon}><AppText style={{ fontSize: 20 }}>📅</AppText></View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.nextAptTime}>No upcoming appointment</AppText>
              <AppText style={styles.nextAptDoc}>Tap to book a trusted specialist</AppText>
            </View>
          </Card>
        )}
      </FadeInView>

      {/* Nearby Clinics */}
      <View style={styles.sectionHeader}>
        <AppText style={styles.sectionTitle}>Nearby Clinics</AppText>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.clinicsRow}>
        {NEARBY_CLINICS.map((clinic) => (
          <Card key={clinic.id} style={styles.clinicCard} onPress={onOpenSearch}>
            <View style={styles.clinicTopRow}>
              <View style={styles.clinicBadge}><AppText style={styles.clinicDist}>{clinic.distance}</AppText></View>
              <AppText style={styles.clinicStar}>★ {clinic.rating}</AppText>
            </View>
            <AppText style={styles.clinicName}>{clinic.name}</AppText>
            <AppText style={styles.clinicArea}>{clinic.area}</AppText>
            <AppText style={styles.clinicDocs}>{clinic.doctors} verified doctors</AppText>
          </Card>
        ))}
      </ScrollView>

      {/* AI Health Assistant Shortcut */}
      <Card style={styles.aiCard} onPress={onOpenAiAssistant}>
        <View style={styles.aiIcon}><AppText style={{ fontSize: 22 }}>🤖</AppText></View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <AppText style={styles.aiTitle}>AI Health Assistant</AppText>
          <AppText style={styles.aiSub}>Describe symptoms & get instant specialist guidance</AppText>
        </View>
        <View style={styles.aiArrowPill}><AppText style={styles.aiArrow}>Ask →</AppText></View>
      </Card>

      {/* Go Premium Banner */}
      <PressableScale style={styles.premiumBanner} onPress={onOpenFamily}>
        <View style={{ flex: 1 }}>
          <AppText style={styles.premiumTitle}>👑 Go Premium</AppText>
          <AppText style={styles.premiumSub}>Add Family Members & Unlock Priority Benefits</AppText>
        </View>
        <View style={styles.upgradeBtn}>
          <AppText style={styles.upgradeText}>Upgrade</AppText>
        </View>
      </PressableScale>
    </ScrollView>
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
      <ScreenHeader title="Find Doctors" subtitle="Verified specialists & clinics" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={styles.searchInputWrap}>
          <AppText style={styles.searchIcon}>🔍</AppText>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search doctor, specialty, clinic..."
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
          <AppText style={[styles.todayToggleText, onlyToday && { color: COLORS.teal }]}>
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
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  pinPill: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  pin: { fontSize: 15 },
  locationLabel: { fontSize: 9, fontWeight: '800', color: COLORS.textMuted, letterSpacing: 1 },
  locationText: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bellBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.borderLight, alignItems: 'center', justifyContent: 'center', position: 'relative', ...SHADOWS.sm },
  bellGlyph: { fontSize: 17 },
  bellBadge: { position: 'absolute', top: 4, right: 4, minWidth: 17, height: 17, borderRadius: 9, backgroundColor: COLORS.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4, borderWidth: 1.5, borderColor: '#FFFFFF' },
  bellBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  avatarBtn: { width: 42, height: 42, borderRadius: 14, backgroundColor: COLORS.indigoSoft, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...SHADOWS.sm },
  avatarText: { color: COLORS.indigo, fontSize: 13, fontWeight: '800' },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, marginBottom: 16 },
  greetingOverline: { fontSize: 10, fontWeight: '800', color: COLORS.teal, letterSpacing: 1.2, marginBottom: 3 },
  greeting: { fontSize: 25, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.6 },
  greetingSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2, fontWeight: '500' },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight, paddingHorizontal: 12, height: 54, marginBottom: 18, ...SHADOWS.card },
  searchIconBox: { width: 34, height: 34, borderRadius: 10, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  searchIcon: { fontSize: 15 },
  searchPlaceholder: { flex: 1, fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  searchFilterTag: { backgroundColor: COLORS.surfaceMuted, paddingHorizontal: 10, paddingVertical: 5, borderRadius: RADIUS.sm, borderWidth: 1, borderColor: COLORS.border },
  searchFilterText: { fontSize: 11, fontWeight: '700', color: COLORS.navy },
  heroBanner: {
    backgroundColor: COLORS.navy,
    borderRadius: RADIUS.xl,
    padding: 20,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.lg,
  },
  heroGlowBlue: { position: 'absolute', width: 170, height: 170, borderRadius: 85, backgroundColor: COLORS.primary, opacity: 0.35, top: -50, right: -30 },
  heroGlowTeal: { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: COLORS.teal, opacity: 0.25, bottom: -45, left: -20 },
  heroCopy: { flex: 1, paddingRight: 12 },
  heroBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.14)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full, marginBottom: 10 },
  heroBadgeText: { color: '#99F6E4', fontSize: 10, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: '#FFFFFF', lineHeight: 27, letterSpacing: -0.4 },
  heroSub: { fontSize: 12, color: '#CBD5E1', marginTop: 7, lineHeight: 17 },
  heroBtn: { backgroundColor: COLORS.primary, alignSelf: 'flex-start', paddingHorizontal: 16, paddingVertical: 10, borderRadius: RADIUS.full, marginTop: 14, ...SHADOWS.primary },
  heroBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  heroArt: { alignItems: 'center', justifyContent: 'center' },
  heroTag: { backgroundColor: 'rgba(255,255,255,0.95)', paddingHorizontal: 10, paddingVertical: 4, borderRadius: RADIUS.full, marginTop: 10 },
  heroTagText: { fontSize: 10, fontWeight: '800', color: COLORS.navy },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 22, gap: 8 },
  quickItem: { flex: 1, backgroundColor: COLORS.card, borderRadius: RADIUS.md, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', borderWidth: 1, borderColor: COLORS.borderLight, ...SHADOWS.sm },
  quickIcon: { width: 42, height: 42, borderRadius: 13, alignItems: 'center', justifyContent: 'center', marginBottom: 7 },
  quickLabel: { fontSize: 10, fontWeight: '700', color: COLORS.navy, textAlign: 'center' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.3 },
  sectionSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 1 },
  seeAll: { fontSize: 12, fontWeight: '800', color: COLORS.primary },
  specRow: { gap: 10, paddingBottom: 18 },
  specCard: { width: 92, backgroundColor: COLORS.card, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.borderLight, paddingVertical: 14, paddingHorizontal: 8, alignItems: 'center', ...SHADOWS.sm },
  specIconBox: { width: 46, height: 46, borderRadius: 15, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  specIcon: { fontSize: 21 },
  specLabel: { fontSize: 11, fontWeight: '700', color: COLORS.navy, textAlign: 'center', lineHeight: 14 },
  nextAptCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 20, overflow: 'hidden', position: 'relative' },
  nextAptAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: COLORS.primary },
  nextAptIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  nextAptTime: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  nextAptDoc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  viewDetailsPill: { backgroundColor: COLORS.primarySoft, paddingHorizontal: 11, paddingVertical: 7, borderRadius: RADIUS.full },
  viewDetailsText: { color: COLORS.primary, fontSize: 11, fontWeight: '800' },
  clinicsRow: { gap: 12, paddingBottom: 18 },
  clinicCard: { width: 215, padding: 15 },
  clinicTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  clinicBadge: { backgroundColor: COLORS.tealSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  clinicDist: { fontSize: 10, fontWeight: '800', color: COLORS.teal },
  clinicStar: { fontSize: 11, fontWeight: '800', color: COLORS.amber },
  clinicName: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  clinicArea: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3 },
  clinicDocs: { fontSize: 11, fontWeight: '700', color: COLORS.primary, marginTop: 10 },
  aiCard: { flexDirection: 'row', alignItems: 'center', padding: 15, marginBottom: 16, backgroundColor: COLORS.indigoSoft, borderColor: '#C7D2FE' },
  aiIcon: { width: 44, height: 44, borderRadius: 13, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...SHADOWS.sm },
  aiTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  aiSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  aiArrowPill: { backgroundColor: COLORS.indigo, paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full },
  aiArrow: { fontSize: 11, fontWeight: '800', color: '#FFFFFF' },
  premiumBanner: { backgroundColor: COLORS.primary, borderRadius: RADIUS.xl, padding: 18, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10, ...SHADOWS.primary },
  premiumTitle: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  premiumSub: { color: '#DBEAFE', fontSize: 11, marginTop: 3 },
  upgradeBtn: { backgroundColor: COLORS.amber, paddingHorizontal: 15, paddingVertical: 9, borderRadius: RADIUS.full },
  upgradeText: { color: COLORS.navy, fontSize: 12, fontWeight: '800' },
  searchInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, height: 50, marginBottom: 12, ...SHADOWS.sm },
  searchTextInput: { flex: 1, fontSize: 14, color: COLORS.navy },
  clearText: { fontSize: 15, color: COLORS.textMuted, paddingLeft: 8 },
  chipRow: { gap: 8, paddingBottom: 12 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  todayToggle: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14 },
  todayToggleActive: { backgroundColor: COLORS.tealSoft, borderColor: COLORS.teal },
  todayToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  specGrid: { padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  specGridCard: { width: '48%', alignItems: 'center', paddingVertical: 18 },
  specGridTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  specGridCount: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
});
