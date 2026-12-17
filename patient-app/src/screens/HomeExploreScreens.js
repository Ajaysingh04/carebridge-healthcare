import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';
import { AppText, BrandLogo, Card, DoctorCard, EmptyState, ScreenHeader } from '../components/UI';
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

  return (
    <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
      {/* Top Bar: Location + Logo + Bell + Avatar */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.locationBtn} onPress={onChangeCity}>
          <AppText style={styles.pin}>📍</AppText>
          <AppText style={styles.locationText}>{profile.city || 'New Delhi'}</AppText>
          <AppText style={styles.chevron}>▾</AppText>
        </TouchableOpacity>
        <View style={styles.topRight}>
          <TouchableOpacity style={styles.bellBtn} onPress={onOpenNotifications} accessibilityLabel="Notifications">
            <AppText style={styles.bellGlyph}>🔔</AppText>
            {unreadCount > 0 && (
              <View style={styles.bellBadge}>
                <AppText style={styles.bellBadgeText}>{unreadCount}</AppText>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity style={styles.avatarBtn} onPress={onOpenProfile} accessibilityLabel="Profile">
            <AppText style={styles.avatarText}>{(profile.name || 'P').slice(0, 2).toUpperCase()}</AppText>
          </TouchableOpacity>
        </View>
      </View>

      {/* Personalized Greeting */}
      <View style={styles.greetingRow}>
        <View style={{ flex: 1 }}>
          <AppText style={styles.greeting}>Hello, {firstName}!</AppText>
          <AppText style={styles.greetingSub}>Take care of your health today</AppText>
        </View>
        <BrandLogo size={38} />
      </View>

      {/* Large Search Bar */}
      <TouchableOpacity activeOpacity={0.85} style={styles.searchBar} onPress={onOpenSearch}>
        <AppText style={styles.searchIcon}>🔍</AppText>
        <AppText style={styles.searchPlaceholder}>Search doctor, specialty or symptoms...</AppText>
      </TouchableOpacity>

      {/* Hero Banner */}
      <View style={styles.heroBanner}>
        <View style={styles.heroCopy}>
          <AppText style={styles.heroTitle}>Your Health{'\n'}in Good Hands</AppText>
          <AppText style={styles.heroSub}>Book Appointments with Trusted Doctors</AppText>
          <TouchableOpacity style={styles.heroBtn} onPress={onOpenSearch}>
            <AppText style={styles.heroBtnText}>Book Now →</AppText>
          </TouchableOpacity>
        </View>
        <View style={styles.heroArt}>
          <BrandLogo size={68} />
          <View style={styles.heroTag}>
            <AppText style={styles.heroTagText}>24/7 Care</AppText>
          </View>
        </View>
      </View>

      {/* Specialty Category Cards */}
      <View style={styles.sectionHeader}>
        <AppText style={styles.sectionTitle}>Specialties</AppText>
        <TouchableOpacity onPress={onOpenSpecialties}>
          <AppText style={styles.seeAll}>See All →</AppText>
        </TouchableOpacity>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.specRow}>
        {SPECIALTIES.slice(0, 4).map((spec) => (
          <TouchableOpacity key={spec.id} style={styles.specCard} onPress={() => onSelectSpecialty(spec.label)}>
            <View style={[styles.specIconBox, { backgroundColor: spec.tint }]}>
              <AppText style={styles.specIcon}>{spec.icon}</AppText>
            </View>
            <AppText style={styles.specLabel} numberOfLines={2}>{spec.short}</AppText>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Popular Doctors */}
      <View style={styles.sectionHeader}>
        <AppText style={styles.sectionTitle}>Popular Doctors</AppText>
        <TouchableOpacity onPress={onOpenSearch}>
          <AppText style={styles.seeAll}>See All →</AppText>
        </TouchableOpacity>
      </View>
      {doctors.slice(0, 2).map((doc) => (
        <DoctorCard key={doc.id} doctor={doc} onPress={() => onSelectDoctor(doc)} />
      ))}

      {/* Upcoming Appointment Card */}
      <View style={styles.sectionHeader}>
        <AppText style={styles.sectionTitle}>Your Next Appointment</AppText>
        <TouchableOpacity onPress={onOpenAppointments}>
          <AppText style={styles.seeAll}>All Visits →</AppText>
        </TouchableOpacity>
      </View>
      {nextAppointment ? (
        <Card style={styles.nextAptCard} onPress={() => onOpenAppointmentDetail(nextAppointment)}>
          <View style={styles.nextAptIcon}>
            <AppText style={{ fontSize: 20 }}>📅</AppText>
          </View>
          <View style={{ flex: 1, marginLeft: 12 }}>
            <AppText style={styles.nextAptTime}>{nextAppointment.date} • {nextAppointment.time}</AppText>
            <AppText style={styles.nextAptDoc}>{nextAppointment.doctorName} · {nextAppointment.specialty}</AppText>
          </View>
          <View style={styles.viewDetailsPill}>
            <AppText style={styles.viewDetailsText}>View Details →</AppText>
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

      {/* Nearby Clinics */}
      <View style={styles.sectionHeader}>
        <AppText style={styles.sectionTitle}>Nearby Clinics</AppText>
      </View>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.clinicsRow}>
        {NEARBY_CLINICS.map((clinic) => (
          <Card key={clinic.id} style={styles.clinicCard} onPress={onOpenSearch}>
            <AppText style={styles.clinicName}>{clinic.name}</AppText>
            <AppText style={styles.clinicArea}>{clinic.area}</AppText>
            <View style={styles.clinicMeta}>
              <AppText style={styles.clinicDist}>{clinic.distance}</AppText>
              <AppText style={styles.clinicDocs}>{clinic.doctors} doctors · ★ {clinic.rating}</AppText>
            </View>
          </Card>
        ))}
      </ScrollView>

      {/* AI Health Assistant Shortcut */}
      <Card style={styles.aiCard} onPress={onOpenAiAssistant}>
        <View style={styles.aiIcon}><AppText style={{ fontSize: 20 }}>🤖</AppText></View>
        <View style={{ flex: 1, marginLeft: 12 }}>
          <AppText style={styles.aiTitle}>AI Health Assistant</AppText>
          <AppText style={styles.aiSub}>Check symptoms & find the right specialist</AppText>
        </View>
        <AppText style={styles.aiArrow}>Ask →</AppText>
      </Card>

      {/* Go Premium Banner */}
      <TouchableOpacity activeOpacity={0.9} style={styles.premiumBanner} onPress={onOpenFamily}>
        <View style={{ flex: 1 }}>
          <AppText style={styles.premiumTitle}>👑 Go Premium</AppText>
          <AppText style={styles.premiumSub}>Add Family Members & Get Exclusive Benefits</AppText>
        </View>
        <View style={styles.upgradeBtn}>
          <AppText style={styles.upgradeText}>Upgrade</AppText>
        </View>
      </TouchableOpacity>
    </ScrollView>
  );
}

export function DoctorSearchScreen({ doctors, initialQuery = '', initialSpecialty = 'All', onSelectDoctor, onBack }) {
  const [query, setQuery] = useState(initialQuery);
  const [specialty, setSpecialty] = useState(initialSpecialty);
  const [onlyToday, setOnlyToday] = useState(false);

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
  scroll: { paddingHorizontal: 20, paddingBottom: 28 },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 10 },
  locationBtn: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  pin: { fontSize: 15 },
  locationText: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  chevron: { fontSize: 12, color: COLORS.textSecondary },
  topRight: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  bellBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center', justifyContent: 'center', position: 'relative' },
  bellGlyph: { fontSize: 17 },
  bellBadge: { position: 'absolute', top: 4, right: 4, minWidth: 16, height: 16, borderRadius: 8, backgroundColor: COLORS.danger, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  bellBadgeText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
  avatarBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: COLORS.primarySoft, borderWidth: 2, borderColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.primary, fontSize: 13, fontWeight: '800' },
  greetingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 16, marginBottom: 14 },
  greeting: { fontSize: 23, fontWeight: '800', color: COLORS.navy, letterSpacing: -0.5 },
  greetingSub: { fontSize: 13, color: COLORS.textSecondary, marginTop: 2 },
  searchBar: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, height: 50, marginBottom: 16, ...SHADOWS.card },
  searchIcon: { fontSize: 16, marginRight: 10 },
  searchPlaceholder: { fontSize: 13, color: COLORS.textMuted },
  heroBanner: { backgroundColor: '#DFF4F7', borderRadius: RADIUS.xl, padding: 18, flexDirection: 'row', alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#BCE7EE' },
  heroCopy: { flex: 1, paddingRight: 10 },
  heroTitle: { fontSize: 20, fontWeight: '800', color: COLORS.navy, lineHeight: 25 },
  heroSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 6, lineHeight: 17 },
  heroBtn: { backgroundColor: COLORS.primary, alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 9, borderRadius: RADIUS.full, marginTop: 12 },
  heroBtnText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  heroArt: { alignItems: 'center', justifyContent: 'center' },
  heroTag: { backgroundColor: '#FFFFFF', paddingHorizontal: 8, paddingVertical: 3, borderRadius: RADIUS.full, marginTop: 8 },
  heroTagText: { fontSize: 10, fontWeight: '700', color: COLORS.teal },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, marginTop: 6 },
  sectionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.navy },
  seeAll: { fontSize: 12, fontWeight: '700', color: COLORS.primary },
  specRow: { gap: 10, paddingBottom: 16 },
  specCard: { width: 84, backgroundColor: COLORS.card, borderRadius: RADIUS.lg, borderWidth: 1, borderColor: COLORS.border, paddingVertical: 12, paddingHorizontal: 6, alignItems: 'center', ...SHADOWS.card },
  specIconBox: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  specIcon: { fontSize: 20 },
  specLabel: { fontSize: 11, fontWeight: '600', color: COLORS.navy, textAlign: 'center', lineHeight: 14 },
  nextAptCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 18 },
  nextAptIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: COLORS.primarySoft, alignItems: 'center', justifyContent: 'center' },
  nextAptTime: { fontSize: 13, fontWeight: '700', color: COLORS.navy },
  nextAptDoc: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  viewDetailsPill: { backgroundColor: COLORS.primarySoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: RADIUS.sm },
  viewDetailsText: { color: COLORS.primary, fontSize: 11, fontWeight: '700' },
  clinicsRow: { gap: 12, paddingBottom: 16 },
  clinicCard: { width: 210, padding: 14 },
  clinicName: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  clinicArea: { fontSize: 11, color: COLORS.textSecondary, marginTop: 3 },
  clinicMeta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 },
  clinicDist: { fontSize: 11, fontWeight: '700', color: COLORS.teal },
  clinicDocs: { fontSize: 11, color: COLORS.textSecondary },
  aiCard: { flexDirection: 'row', alignItems: 'center', padding: 14, marginBottom: 16, backgroundColor: '#F0FDFA', borderColor: '#CCFBF1' },
  aiIcon: { width: 42, height: 42, borderRadius: 12, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  aiTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy },
  aiSub: { fontSize: 12, color: COLORS.textSecondary, marginTop: 2 },
  aiArrow: { fontSize: 13, fontWeight: '700', color: COLORS.teal },
  premiumBanner: { backgroundColor: COLORS.primary, borderRadius: RADIUS.lg, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  premiumTitle: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },
  premiumSub: { color: '#DBEAFE', fontSize: 11, marginTop: 3 },
  upgradeBtn: { backgroundColor: '#FACC15', paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.md },
  upgradeText: { color: COLORS.navy, fontSize: 12, fontWeight: '800' },
  searchInputWrap: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.card, borderRadius: RADIUS.md, borderWidth: 1, borderColor: COLORS.border, paddingHorizontal: 14, height: 48, marginBottom: 12 },
  searchTextInput: { flex: 1, fontSize: 14, color: COLORS.navy },
  clearText: { fontSize: 15, color: COLORS.textMuted, paddingLeft: 8 },
  chipRow: { gap: 8, paddingBottom: 12 },
  filterChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border },
  filterChipActive: { backgroundColor: COLORS.primary, borderColor: COLORS.primary },
  filterChipText: { fontSize: 12, fontWeight: '600', color: COLORS.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  todayToggle: { alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: RADIUS.full, backgroundColor: COLORS.card, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14 },
  todayToggleActive: { backgroundColor: COLORS.tealSoft, borderColor: COLORS.teal },
  todayToggleText: { fontSize: 12, fontWeight: '700', color: COLORS.textSecondary },
  specGrid: { padding: 20, flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  specGridCard: { width: '48%', alignItems: 'center', paddingVertical: 18 },
  specGridTitle: { fontSize: 14, fontWeight: '700', color: COLORS.navy, textAlign: 'center' },
  specGridCount: { fontSize: 12, color: COLORS.textSecondary, marginTop: 4 },
});

