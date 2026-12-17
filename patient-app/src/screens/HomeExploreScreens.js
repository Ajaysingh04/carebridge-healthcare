import React, { useEffect, useMemo, useState } from 'react';
import { Alert, Image, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, BrandLogo, Card, DoctorCard, EmptyState, FadeInView, PressableScale, PrimaryButton, ScreenHeader } from '../components/UI';
import { LAB_TESTS, NEARBY_CLINICS, SPECIALTIES } from '../data/mockData';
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
  onOpenLabTests,
  onChangeCity,
}) {
  const nextAppointment = appointments.find((a) => a.status === 'Confirmed' || a.status === 'Requested');
  const firstName = (profile.name || 'Priya').split(' ')[0];

  // 4-color category tiles with real Cardio image instead of emoji heart
  const quickCategories = [
    { label: 'Cardio', image: require('../../assets/cat-cardio.jpg'), bg: COLORS.coralSoft, border: '#FBCFE8', onPress: () => onSelectSpecialty('Cardiologist') },
    { label: 'Doctor', icon: '🩺', bg: COLORS.skySoft, border: '#BAE6FD', onPress: onOpenSearch },
    { label: 'Lab tests', icon: '🧪', bg: COLORS.mintSoft, border: '#BBF7D0', onPress: onOpenLabTests },
    { label: 'Hospital', icon: '🏥', bg: COLORS.amberSoft, border: '#FDE68A', onPress: onOpenSpecialties },
  ];

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Brand Header Bar */}
      <FadeInView delay={0}>
        <View style={styles.topBar}>
          <View style={styles.brandRow}>
            <BrandLogo size={34} />
            <View>
              <AppText style={styles.brandName}>Carebridge</AppText>
              <TouchableOpacity onPress={onChangeCity}>
                <AppText style={styles.cityLink}>📍 {profile.city || 'New Delhi'} ▾</AppText>
              </TouchableOpacity>
            </View>
          </View>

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
      <FadeInView delay={40}>
        <View style={styles.greetingWrap}>
          <AppText style={styles.greetingName}>Hi {firstName},</AppText>
          <AppText style={styles.greetingHeadline}>Find the right care,{'\n'}near you</AppText>
        </View>
      </FadeInView>

      {/* Search Bar */}
      <FadeInView delay={80}>
        <PressableScale style={styles.searchBar} onPress={onOpenSearch}>
          <AppText style={styles.searchIcon}>🔍</AppText>
          <AppText style={styles.searchPlaceholder}>Search doctors, clinics, tests</AppText>
        </PressableScale>
      </FadeInView>

      {/* Realistic Doctor Hero Card */}
      <FadeInView delay={100}>
        <PressableScale style={styles.heroBanner} onPress={onOpenSearch}>
          <View style={styles.heroGlowBlue} />
          <View style={styles.heroGlowTeal} />
          <View style={styles.heroCopy}>
            <View style={styles.heroBadge}>
              <AppText style={styles.heroBadgeText}>✦ TRUSTED CARE 24/7</AppText>
            </View>
            <AppText style={styles.heroTitle}>Your Health{'\n'}in Good Hands</AppText>
            <AppText style={styles.heroSub}>Book instant visits with top verified specialists.</AppText>
            <View style={styles.heroBtn}>
              <AppText style={styles.heroBtnText}>Book Now →</AppText>
            </View>
          </View>
          <Image source={require('../../assets/hero-doctor.jpg')} style={styles.heroDoctorImg} resizeMode="cover" />
        </PressableScale>
      </FadeInView>

      {/* 4 Colorful Category Tiles (Cardio, Doctor, Lab tests, Hospital) */}
      <FadeInView delay={120}>
        <View style={styles.quickRow}>
          {quickCategories.map((cat) => (
            <PressableScale key={cat.label} style={styles.quickItem} onPress={cat.onPress}>
              <View style={[styles.quickBox, { backgroundColor: cat.bg, borderColor: cat.border }]}>
                {cat.image ? (
                  <Image source={cat.image} style={styles.quickImg} resizeMode="cover" />
                ) : (
                  <AppText style={styles.quickEmoji}>{cat.icon}</AppText>
                )}
              </View>
              <AppText style={styles.quickLabel}>{cat.label}</AppText>
            </PressableScale>
          ))}
        </View>
      </FadeInView>

      {/* Vibrant Coral Lab Tests Promo Banner */}
      <FadeInView delay={160}>
        <PressableScale style={styles.coralPromo} onPress={onOpenLabTests}>
          <View style={styles.coralIconBox}>
            <AppText style={{ fontSize: 20 }}>🧪</AppText>
          </View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.coralPromoTitle}>Lab tests up to 70% off*</AppText>
            <AppText style={styles.coralPromoSub}>Home sample collection</AppText>
          </View>
          <AppText style={styles.coralArrow}>›</AppText>
        </PressableScale>
      </FadeInView>

      {/* Popular Doctors */}
      <FadeInView delay={200}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Popular Doctors</AppText>
          <TouchableOpacity onPress={onOpenSearch}>
            <AppText style={styles.seeAll}>See All →</AppText>
          </TouchableOpacity>
        </View>
        {doctors.slice(0, 2).map((doc) => (
          <DoctorCard key={doc.id} doctor={doc} onPress={() => onSelectDoctor(doc)} />
        ))}
      </FadeInView>

      {/* Your Next Appointment */}
      <FadeInView delay={240}>
        <View style={styles.sectionHeader}>
          <AppText style={styles.sectionTitle}>Your Next Appointment</AppText>
          <TouchableOpacity onPress={onOpenAppointments}>
            <AppText style={styles.seeAll}>All Visits →</AppText>
          </TouchableOpacity>
        </View>
        {nextAppointment ? (
          <Card style={styles.nextAptCard} onPress={() => onOpenAppointmentDetail(nextAppointment)}>
            <View style={styles.nextAptAccent} />
            <View style={styles.nextAptIcon}><AppText style={{ fontSize: 19 }}>📅</AppText></View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.nextAptTime}>{nextAppointment.date} • {nextAppointment.time}</AppText>
              <AppText style={styles.nextAptDoc}>{nextAppointment.doctorName} · {nextAppointment.specialty}</AppText>
            </View>
            <View style={styles.viewDetailsPill}><AppText style={styles.viewDetailsText}>View →</AppText></View>
          </Card>
        ) : (
          <Card style={styles.nextAptCard} onPress={onOpenSearch}>
            <View style={styles.nextAptIcon}><AppText style={{ fontSize: 19 }}>📅</AppText></View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <AppText style={styles.nextAptTime}>No upcoming visit</AppText>
              <AppText style={styles.nextAptDoc}>Book a verified doctor today</AppText>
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

      {/* AI Health Assistant */}
      <Card style={styles.aiCard} onPress={onOpenAiAssistant}>
        <View style={styles.aiIcon}><AppText style={{ fontSize: 21 }}>🤖</AppText></View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <AppText style={styles.aiTitle}>AI Health Assistant</AppText>
          <AppText style={styles.aiSub}>Describe symptoms & get instant guidance</AppText>
        </View>
        <View style={styles.aiArrowPill}><AppText style={styles.aiArrow}>Ask →</AppText></View>
      </Card>

      {/* Go Premium Banner */}
      <PressableScale style={styles.premiumBanner} onPress={onOpenFamily}>
        <View style={{ flex: 1 }}>
          <AppText style={styles.premiumTitle}>👑 Go Premium</AppText>
          <AppText style={styles.premiumSub}>Add Family Members & Get Exclusive Benefits</AppText>
        </View>
        <View style={styles.upgradeBtn}><AppText style={styles.upgradeText}>Upgrade</AppText></View>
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
      <ScreenHeader title="Find a doctor" subtitle={`${filtered.length} verified doctors near you`} onBack={onBack} />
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
          <AppText style={[styles.todayToggleText, onlyToday && { color: COLORS.mint }]}>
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
      <ScreenHeader title="Book Lab Tests" subtitle="Home sample collection" onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View style={[styles.coralPromo, { marginBottom: 18 }]}>
          <View style={styles.coralIconBox}><AppText style={{ fontSize: 20 }}>🧪</AppText></View>
          <View style={{ flex: 1 }}>
            <AppText style={styles.coralPromoTitle}>Up to 70% off on bookings*</AppText>
            <AppText style={styles.coralPromoSub}>Certified labs · Reports in 24 hrs</AppText>
          </View>
          <AppText style={{ color: '#FFFFFF', fontSize: 18, fontWeight: '800' }}>%</AppText>
        </View>

        {LAB_TESTS.map((test) => (
          <Card
            key={test.id}
            style={styles.labCard}
            onPress={() => Alert.alert(test.name, `Demo booking selected for ₹${test.price}. Home sample collection will connect to lab APIs.`)}
          >
            <View style={[styles.labDot, { backgroundColor: test.tint }]}>
              <AppText style={{ color: test.color, fontWeight: '800', fontSize: 15 }}>🧪</AppText>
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
          variant="coral"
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
  scroll: { paddingHorizontal: 20, paddingBottom: 32 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandName: { fontSize: 16, fontWeight: '800', color: COLORS.primary, letterSpacing: -0.4 },
  cityLink: { fontSize: 11, fontWeight: '700', color: COLORS.textSecondary, marginTop: 1 },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bellBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.borderLight, alignItems: 'center', justifyContent: 'center', position: 'relative', ...SHADOWS.sm },
  bellGlyph: { fontSize: 16 },
  bellBadge: { position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.coral, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3, borderWidth: 1.5, borderColor: '#FFFFFF' },
  bellBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  avatarBtn: { width: 40, height: 40, borderRadius: 14, backgroundColor: COLORS.indigoSoft, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center', ...SHADOWS.sm },
  avatarText: { color: COLORS.indigo, fontSize: 13, fontWeight: '800' },
  greetingWrap: { marginTop: 18, marginBottom: 14 },
  greetingName: { fontSize: 14, fontWeight: '600', color: COLORS.textSecondary },
  greetingHeadline: { fontSize: 25, fontWeight: '800', color: COLORS.navy, lineHeight: 31, letterSpacing: -0.6, marginTop: 3 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.full, borderWidth: 1, borderColor: COLORS.borderLight, paddingHorizontal: 16, height: 50, marginBottom: 16, ...SHADOWS.card },
  searchIcon: { fontSize: 16, marginRight: 10 },
  searchPlaceholder: { flex: 1, fontSize: 13, color: COLORS.textSecondary, fontWeight: '500' },
  heroBanner: {
    backgroundColor: COLORS.primary,
    borderRadius: RADIUS.xl,
    paddingLeft: 18,
    paddingTop: 16,
    paddingBottom: 16,
    paddingRight: 8,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 18,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.lg,
  },
  heroGlowBlue: { position: 'absolute', width: 150, height: 150, borderRadius: 75, backgroundColor: COLORS.primaryBlue, opacity: 0.45, top: -40, right: 20 },
  heroGlowTeal: { position: 'absolute', width: 120, height: 120, borderRadius: 60, backgroundColor: COLORS.teal, opacity: 0.3, bottom: -40, left: -20 },
  heroCopy: { flex: 1, paddingRight: 8 },
  heroBadge: { alignSelf: 'flex-start', backgroundColor: 'rgba(255,255,255,0.16)', paddingHorizontal: 9, paddingVertical: 4, borderRadius: RADIUS.full, marginBottom: 8 },
  heroBadgeText: { color: '#99F6E4', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: '#FFFFFF', lineHeight: 25, letterSpacing: -0.4 },
  heroSub: { fontSize: 11, color: '#DBEAFE', marginTop: 5, lineHeight: 16 },
  heroBtn: { backgroundColor: COLORS.coral, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, marginTop: 12, ...SHADOWS.coral },
  heroBtnText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
  heroDoctorImg: { width: 112, height: 138, borderRadius: 16, borderWidth: 2, borderColor: 'rgba(255,255,255,0.3)' },
  quickRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 18, gap: 10 },
  quickItem: { flex: 1, alignItems: 'center' },
  quickBox: { width: '100%', aspectRatio: 1, borderRadius: RADIUS.lg, borderWidth: 1.5, alignItems: 'center', justifyContent: 'center', marginBottom: 6, overflow: 'hidden', ...SHADOWS.sm },
  quickImg: { width: '100%', height: '100%' },
  quickEmoji: { fontSize: 24 },
  quickLabel: { fontSize: 11, fontWeight: '700', color: COLORS.navy, textAlign: 'center' },
  coralPromo: { backgroundColor: COLORS.coral, borderRadius: RADIUS.lg, padding: 15, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 22, ...SHADOWS.coral },
  coralIconBox: { width: 42, height: 42, borderRadius: 12, backgroundColor: 'rgba(255,255,255,0.22)', alignItems: 'center', justifyContent: 'center' },
  coralPromoTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  coralPromoSub: { color: '#FCE7F3', fontSize: 11, marginTop: 2, fontWeight: '600' },
  coralArrow: { color: '#FFFFFF', fontSize: 24, fontWeight: '700', paddingHorizontal: 4 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.3 },
  seeAll: { fontSize: 12, fontWeight: '800', color: COLORS.coral },
  nextAptCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 20, overflow: 'hidden', position: 'relative' },
  nextAptAccent: { position: 'absolute', left: 0, top: 0, bottom: 0, width: 4, backgroundColor: COLORS.primary },
  nextAptIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },
  nextAptTime: { fontSize: 13, fontWeight: '800', color: COLORS.navy },
  nextAptDoc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  viewDetailsPill: { backgroundColor: COLORS.primarySoft, paddingHorizontal: 11, paddingVertical: 6, borderRadius: RADIUS.full },
  viewDetailsText: { color: COLORS.primary, fontSize: 11, fontWeight: '800' },
  clinicsRow: { gap: 12, paddingBottom: 18 },
  clinicCard: { width: 215, padding: 15 },
  clinicTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  clinicBadge: { backgroundColor: COLORS.tealSoft, paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full },
  clinicDist: { fontSize: 10, fontWeight: '800', color: COLORS.teal },
  clinicStar: { fontSize: 11, fontWeight: '800', color: COLORS.amber },
  clinicName: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  clinicArea: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3 },
  clinicDocs: { fontSize: 11, fontWeight: '700', color: COLORS.primaryBlue, marginTop: 10 },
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
  searchInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.full, borderWidth: 1.5, borderColor: COLORS.coral, paddingHorizontal: 16, height: 48, marginBottom: 12, ...SHADOWS.sm },
  searchTextInput: { flex: 1, fontSize: 14, color: COLORS.navy },
  clearText: { fontSize: 15, color: COLORS.textMuted, paddingLeft: 8 },
  chipRow: { gap: 8, paddingBottom: 12 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  todayToggle: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 7, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14 },
  todayToggleActive: { backgroundColor: COLORS.mintSoft, borderColor: COLORS.mint },
  todayToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  specGrid: { padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  specGridCard: { width: '48%', alignItems: 'center', paddingVertical: 18 },
  specIconBox: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  specIcon: { fontSize: 22 },
  specGridTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy, textAlign: 'center' },
  specGridCount: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
  labCard: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, padding: 14 },
  labDot: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  labTitle: { fontSize: 14, fontWeight: '800', color: COLORS.navy },
  labSub: { fontSize: 11, color: COLORS.textSecondary, marginTop: 2 },
  labPrice: { fontSize: 15, fontWeight: '800', color: COLORS.navy },
  labStrike: { fontSize: 11, color: COLORS.textMuted, textDecorationLine: 'line-through', marginTop: 1 },
});
