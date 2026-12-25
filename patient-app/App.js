import React, { useEffect, useRef, useState } from 'react';
import { Alert, Animated, SafeAreaView, StatusBar, StyleSheet, TouchableOpacity, View } from 'react-native';
import { useFonts, Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold } from '@expo-google-fonts/inter';
import { AppText } from './src/components/UI';
import { COLORS, RADIUS, SHADOWS } from './src/constants/theme';
import {
  INITIAL_APPOINTMENTS,
  INITIAL_FAMILY,
  INITIAL_NOTIFICATIONS,
  SAMPLE_DOCTORS,
  SAMPLE_PRESCRIPTIONS,
  SAMPLE_REVIEWS,
} from './src/data/mockData';
import { OnboardingScreen, OtpLoginScreen, ProfileSetupScreen, SplashScreen } from './src/screens/AuthOnboardingScreens';
import { DoctorSearchScreen, HealthStatusScreen, HomeScreen, LabTestsScreen, SpecialtyCategoriesScreen } from './src/screens/HomeExploreScreens';
import { setAuthToken, setTokenHandlers } from './src/services/apiClient';
import { appointmentService } from './src/services/appointmentService';
import { authService } from './src/services/authService';
import { doctorService } from './src/services/doctorService';
import { familyService } from './src/services/familyService';
import { notificationService } from './src/services/notificationService';
import { patientService } from './src/services/patientService';
import { prescriptionService } from './src/services/prescriptionService';
import { mapApiAppointment } from './src/utils/appointmentMapper';
import { mapApiDoctor } from './src/utils/doctorMapper';
import { clearSession, loadSession, saveSession } from './src/utils/sessionStorage';
import {
  BookingConfirmationScreen,
  DateSelectionScreen,
  DoctorProfileScreen,
  PaymentCheckoutScreen,
  TimeSlotSelectionScreen,
} from './src/screens/BookingFlowScreens';
import {
  EditProfileScreen,
  HelpSupportScreen,
  LegalScreen,
  PaymentDetailsScreen,
  PaymentHistoryScreen,
  PremiumMembershipScreen,
} from './src/screens/PaymentsSupportScreens';
import {
  AddFamilyMemberScreen,
  AiHealthAssistantScreen,
  AppointmentDetailsScreen,
  DigitalPrescriptionsScreen,
  FamilyMembersScreen,
  MedicalRecordsScreen,
  MyAppointmentsScreen,
  NotificationsScreen,
  PrescriptionPdfViewerScreen,
  ProfileScreen,
  ReviewsRatingsScreen,
  SettingsScreen,
} from './src/screens/CareRecordsScreens';

const BOTTOM_TABS = [
  { key: 'Home', label: 'Home', icon: '⌂' },
  { key: 'Appointments', label: 'Appointments', icon: '📅' },
  { key: 'Explore', label: '', icon: '+', isFab: true },
  { key: 'Records', label: 'Records', icon: '📋' },
  { key: 'Profile', label: 'Profile', icon: '👤' },
];

export default function App() {
  const [fontsLoaded] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, Inter_800ExtraBold });

  // Screen & history stack
  const [screen, setScreen] = useState('Splash');
  const [history, setHistory] = useState([]);

  // App state
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [sessionLoaded, setSessionLoaded] = useState(false);
  const [tokens, setTokens] = useState({ token: null, refreshToken: null });
  const [profile, setProfile] = useState({ name: 'Priya Verma', phone: '9876543210', city: 'New Delhi', age: 29, bloodGroup: 'B+' });
  const [doctors, setDoctors] = useState(SAMPLE_DOCTORS);
  const [appointments, setAppointments] = useState(INITIAL_APPOINTMENTS);
  const [family, setFamily] = useState(INITIAL_FAMILY);
  const [notifications, setNotifications] = useState(INITIAL_NOTIFICATIONS);
  const [prescriptions, setPrescriptions] = useState(SAMPLE_PRESCRIPTIONS);
  const [reviews, setReviews] = useState(SAMPLE_REVIEWS);

  // Selected / flow state
  const [searchSpecialty, setSearchSpecialty] = useState('All');
  const [selectedDoctor, setSelectedDoctor] = useState(SAMPLE_DOCTORS[0]);
  const [selectedDate, setSelectedDate] = useState('Tomorrow, 18 Dec');
  const [selectedSlot, setSelectedSlot] = useState('10:30 AM');
  const [consultMode, setConsultMode] = useState('In-Person');
  const [latestAppointment, setLatestAppointment] = useState(INITIAL_APPOINTMENTS[0]);
  const [selectedPrescription, setSelectedPrescription] = useState(SAMPLE_PRESCRIPTIONS[0]);
  const [selectedPayment, setSelectedPayment] = useState(null);

  const navigate = (nextScreen) => {
    setHistory((prev) => [...prev, screen]);
    setScreen(nextScreen);
  };

  const goBack = () => {
    setHistory((prev) => {
      if (!prev.length) {
        setScreen('Home');
        return [];
      }
      const copy = [...prev];
      const last = copy.pop();
      setScreen(last || 'Home');
      return copy;
    });
  };

  const switchTab = (tabKey) => {
    setHistory([]);
    if (tabKey === 'Explore') setSearchSpecialty('All');
    setScreen(tabKey);
  };

  const handleConfirmBooking = ({ patientName }) => {
    const newApt = {
      id: `APT-${Math.floor(2100 + Math.random() * 800)}`,
      doctorId: selectedDoctor.id,
      doctorName: selectedDoctor.name,
      specialty: selectedDoctor.specialty,
      clinic: selectedDoctor.clinic,
      date: selectedDate,
      time: selectedSlot,
      mode: consultMode,
      patientName,
      fee: selectedDoctor.fee,
      status: 'Confirmed',
      isSample: true,
    };
    setAppointments((prev) => [newApt, ...prev]);
    setLatestAppointment(newApt);
    setNotifications((prev) => [
      { id: `not-${Date.now()}`, title: 'Booking Confirmed', body: `${selectedDoctor.name} · ${selectedDate} at ${selectedSlot}`, time: 'Just now', unread: true },
      ...prev,
    ]);
    setHistory([]);
    setScreen('BookingConfirmation');
  };

  const handleCancelAppointment = async (id) => {
    if (tokens.token && /^[a-f\d]{24}$/i.test(String(id))) {
      try {
        await appointmentService.cancelAppointment(id);
      } catch (err) {
        Alert.alert('Cancellation Failed', err?.message || 'Could not cancel appointment.');
        return;
      }
    }
    setAppointments((prev) => prev.map((a) => (a.id === id ? { ...a, status: 'Cancelled' } : a)));
    setLatestAppointment((prev) => (prev && prev.id === id ? { ...prev, status: 'Cancelled' } : prev));
    Alert.alert('Appointment Cancelled', 'Your booking status has been updated.');
  };

  const unreadCount = notifications.filter((n) => n.unread).length;
  const showBottomBar = ['Home', 'Appointments', 'Explore', 'Records', 'Profile'].includes(screen);

  const screenFade = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    screenFade.setValue(0.35);
    Animated.timing(screenFade, { toValue: 1, duration: 220, useNativeDriver: true }).start();
  }, [screen, screenFade]);

  useEffect(() => {
    let active = true;
    loadSession().then((saved) => {
      if (!active) return;
      if (saved?.isLoggedIn) {
        setIsLoggedIn(true);
        if (saved.profile) setProfile(saved.profile);
        if (saved.token) {
          setAuthToken(saved.token);
          setTokens({ token: saved.token, refreshToken: saved.refreshToken || null });
        }
      }
      setSessionLoaded(true);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    let active = true;
    doctorService.getDoctors({ limit: 20 })
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || !res.data.length) return;
        const mapped = res.data.map((d, idx) => mapApiDoctor(d, idx));
        setDoctors(mapped);
        setSelectedDoctor((prev) => mapped.find((m) => m.id === prev?.id) || mapped[0]);
      })
      .catch(() => {
        // Keep local preview doctors if backend is unreachable
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!tokens.token) return undefined;
    let active = true;
    appointmentService.getMyAppointments()
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || !res.data.length) return;
        setAppointments(res.data.map(mapApiAppointment));
      })
      .catch(() => {});
    familyService.getFamilyMembers()
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || !res.data.length) return;
        setFamily(res.data.map((m) => ({
          id: m.id,
          name: m.name,
          relation: m.relation,
          age: m.age || 0,
          bloodGroup: m.bloodGroup || '-',
          phone: 'Linked to primary',
        })));
      })
      .catch(() => {});
    notificationService.getNotifications()
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || !res.data.length) return;
        setNotifications(res.data.map((n) => ({
          id: n.id,
          title: n.title,
          body: n.body,
          time: n.createdAt ? new Date(n.createdAt).toLocaleDateString('en-GB') : 'Recent',
          unread: !n.read,
        })));
      })
      .catch(() => {});
    prescriptionService.getMyPrescriptions()
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || !res.data.length) return;
        setPrescriptions(res.data.map((rx) => ({
          id: rx.id,
          doctorName: rx.doctor?.name || 'Doctor',
          specialty: 'Specialist',
          date: rx.createdAt ? new Date(rx.createdAt).toLocaleDateString('en-GB') : 'Recent',
          diagnosis: rx.diagnosis,
          patientName: profile.name || 'Self',
          medicines: rx.medicines || [],
          notes: rx.notes || '',
        })));
      })
      .catch(() => {});
    return () => { active = false; };
  }, [tokens.token]);

  useEffect(() => {
    setTokenHandlers({
      getRefreshToken: () => tokens.refreshToken,
      onTokensUpdated: async (next) => {
        const updatedTokens = { token: next.token, refreshToken: next.refreshToken || tokens.refreshToken };
        setTokens(updatedTokens);
        await saveSession({ isLoggedIn: true, ...updatedTokens, profile });
      },
      onSessionExpired: async () => {
        setAuthToken(null);
        setTokens({ token: null, refreshToken: null });
        setIsLoggedIn(false);
        await clearSession();
        setScreen('OtpLogin');
      },
    });
  }, [tokens, profile]);

  if (!fontsLoaded) return <SafeAreaView style={styles.safe} />;

  const renderScreen = () => {
    switch (screen) {
      case 'Splash':
        return (
          <SplashScreen
            onFinish={() => {
              if (!sessionLoaded) return;
              setScreen(isLoggedIn ? 'Home' : 'Onboarding');
            }}
          />
        );
      case 'Onboarding':
        return <OnboardingScreen onDone={() => setScreen('OtpLogin')} />;
      case 'OtpLogin':
        return (
          <OtpLoginScreen
            onAuthenticated={async ({ phone, email, token, refreshToken, user, isNewUser }) => {
              const nextProfile = {
                ...profile,
                ...(user || {}),
                ...(phone ? { phone } : {}),
                ...(email ? { email } : {}),
              };
              const nextTokens = { token: token || null, refreshToken: refreshToken || null };
              setAuthToken(nextTokens.token);
              setTokens(nextTokens);
              setProfile(nextProfile);
              if (!isNewUser && token) {
                setIsLoggedIn(true);
                await saveSession({ isLoggedIn: true, ...nextTokens, profile: nextProfile });
                setScreen('Home');
              } else {
                setScreen('ProfileSetup');
              }
            }}
          />
        );
      case 'ProfileSetup':
        return (
          <ProfileSetupScreen
            profile={profile}
            onSave={async (updated) => {
              let savedProfile = updated;
              if (tokens.token) {
                try {
                  const res = await patientService.updateProfile(updated);
                  if (res?.data) savedProfile = { ...updated, ...res.data };
                } catch {
                  // Keep local profile if backend is offline
                }
              }
              setProfile(savedProfile);
              setIsLoggedIn(true);
              await saveSession({ isLoggedIn: true, ...tokens, profile: savedProfile });
              setScreen('Home');
            }}
          />
        );
      case 'Home':
        return (
          <HomeScreen
            profile={profile}
            doctors={doctors}
            appointments={appointments}
            unreadCount={unreadCount}
            onOpenNotifications={() => navigate('Notifications')}
            onOpenProfile={() => switchTab('Profile')}
            onOpenSearch={() => { setSearchSpecialty('All'); navigate('Explore'); }}
            onOpenHealthStatus={() => navigate('HealthStatus')}
            onSelectDoctor={(doc) => { setSelectedDoctor(doc); navigate('DoctorProfile'); }}
            onOpenAppointments={() => switchTab('Appointments')}
            onOpenAppointmentDetail={(apt) => { setLatestAppointment(apt); navigate('AppointmentDetails'); }}
            onOpenRecords={() => switchTab('Records')}
            onOpenLabTests={() => navigate('LabTests')}
            onOpenAiAssistant={() => navigate('AiAssistant')}
            onChangeCity={() =>
              Alert.alert('Select City', 'Choose your city', [
                { text: 'New Delhi', onPress: () => setProfile((p) => ({ ...p, city: 'New Delhi' })) },
                { text: 'Bengaluru', onPress: () => setProfile((p) => ({ ...p, city: 'Bengaluru' })) },
                { text: 'Mumbai', onPress: () => setProfile((p) => ({ ...p, city: 'Mumbai' })) },
              ])
            }
          />
        );
      case 'Explore':
        return (
          <DoctorSearchScreen
            doctors={doctors}
            initialSpecialty={searchSpecialty}
            onSelectDoctor={(doc) => { setSelectedDoctor(doc); navigate('DoctorProfile'); }}
            onBack={history.length ? goBack : undefined}
          />
        );
      case 'HealthStatus':
        return <HealthStatusScreen onBack={goBack} />;
      case 'Records':
        return (
          <MedicalRecordsScreen
            profile={profile}
            onOpenPrescriptions={() => navigate('Prescriptions')}
            onOpenLabTests={() => navigate('LabTests')}
            onOpenHealthStatus={() => navigate('HealthStatus')}
          />
        );
      case 'LabTests':
        return <LabTestsScreen onBack={goBack} />;
      case 'Specialties':
        return (
          <SpecialtyCategoriesScreen
            onSelectSpecialty={(spec) => { setSearchSpecialty(spec); navigate('Explore'); }}
            onBack={goBack}
          />
        );
      case 'DoctorProfile':
        return (
          <DoctorProfileScreen
            doctor={selectedDoctor}
            reviews={reviews}
            onBook={() => navigate('DateSelection')}
            onViewReviews={() => navigate('Reviews')}
            onBack={goBack}
          />
        );
      case 'DateSelection':
        return (
          <DateSelectionScreen
            doctor={selectedDoctor}
            selectedDate={selectedDate}
            consultMode={consultMode}
            onSelectDate={setSelectedDate}
            onSelectMode={setConsultMode}
            onContinue={() => navigate('TimeSlotSelection')}
            onBack={goBack}
          />
        );
      case 'TimeSlotSelection':
        return (
          <TimeSlotSelectionScreen
            doctor={selectedDoctor}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            onSelectSlot={setSelectedSlot}
            onContinue={() => navigate('PaymentCheckout')}
            onBack={goBack}
          />
        );
      case 'PaymentCheckout':
        return (
          <PaymentCheckoutScreen
            doctor={selectedDoctor}
            selectedDate={selectedDate}
            selectedSlot={selectedSlot}
            consultMode={consultMode}
            family={family}
            profile={profile}
            onConfirmBooking={handleConfirmBooking}
            onBack={goBack}
          />
        );
      case 'BookingConfirmation':
        return (
          <BookingConfirmationScreen
            appointment={latestAppointment}
            onViewAppointments={() => switchTab('Appointments')}
            onBackHome={() => switchTab('Home')}
          />
        );
      case 'Appointments':
        return (
          <MyAppointmentsScreen
            appointments={appointments}
            onSelectAppointment={(apt) => { setLatestAppointment(apt); navigate('AppointmentDetails'); }}
            onExplore={() => switchTab('Explore')}
          />
        );
      case 'AppointmentDetails':
        return (
          <AppointmentDetailsScreen
            appointment={latestAppointment}
            onCancel={handleCancelAppointment}
            onOpenPrescription={() => navigate('Prescriptions')}
            onWriteReview={() => navigate('Reviews')}
            onBack={goBack}
          />
        );
      case 'Family':
        return <FamilyMembersScreen family={family} onAddMember={() => navigate('AddFamilyMember')} onBack={goBack} />;
      case 'AddFamilyMember':
        return (
          <AddFamilyMemberScreen
            onSave={async (member) => {
              let saved = member;
              if (tokens.token) {
                try {
                  const res = await familyService.addFamilyMember(member);
                  if (res?.data?.id) saved = { ...member, ...res.data };
                } catch {
                  // Keep local record if offline
                }
              }
              setFamily((prev) => [saved, ...prev]);
              goBack();
            }}
            onBack={goBack}
          />
        );
      case 'Prescriptions':
        return (
          <DigitalPrescriptionsScreen
            prescriptions={prescriptions}
            onOpenPdf={(rx) => { setSelectedPrescription(rx); navigate('PrescriptionPdf'); }}
            onBack={goBack}
          />
        );
      case 'PrescriptionPdf':
        return <PrescriptionPdfViewerScreen prescription={selectedPrescription} onBack={goBack} />;
      case 'Reviews':
        return (
          <ReviewsRatingsScreen
            reviews={reviews}
            onAddReview={(rev) => setReviews((prev) => [rev, ...prev])}
            onBack={goBack}
          />
        );
      case 'Notifications':
        return (
          <NotificationsScreen
            notifications={notifications}
            onMarkAllRead={async () => {
              if (tokens.token) {
                try { await notificationService.markAllAsRead(); } catch {}
              }
              setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
            }}
            onBack={goBack}
          />
        );
      case 'AiAssistant':
        return <AiHealthAssistantScreen onRecommendSearch={() => switchTab('Explore')} onBack={goBack} />;
      case 'Profile':
        return (
          <ProfileScreen
            profile={profile}
            onNavigate={navigate}
            onLogout={async () => {
              if (tokens.token) {
                try {
                  await authService.logout();
                } catch {
                  // Clear local session even if server is unreachable
                }
              }
              setAuthToken(null);
              setTokens({ token: null, refreshToken: null });
              await clearSession();
              setIsLoggedIn(false);
              setHistory([]);
              setScreen('OtpLogin');
            }}
          />
        );
      case 'Settings':
        return <SettingsScreen onNavigate={navigate} onBack={goBack} />;
      case 'EditProfile':
        return (
          <EditProfileScreen
            profile={profile}
            onSave={async (updated) => {
              let savedProfile = updated;
              if (tokens.token) {
                try {
                  const res = await patientService.updateProfile(updated);
                  if (res?.data) savedProfile = { ...updated, ...res.data };
                } catch {
                  // Fallback to local update if offline
                }
              }
              setProfile(savedProfile);
              await saveSession({ isLoggedIn: true, ...tokens, profile: savedProfile });
              goBack();
            }}
            onBack={goBack}
          />
        );
      case 'PaymentHistory':
        return (
          <PaymentHistoryScreen
            onSelectPayment={(txn) => { setSelectedPayment(txn); navigate('PaymentDetails'); }}
            onBack={goBack}
          />
        );
      case 'PaymentDetails':
        return <PaymentDetailsScreen payment={selectedPayment} onBack={goBack} />;
      case 'PremiumMembership':
        return (
          <PremiumMembershipScreen
            isPremium={false}
            onUpgrade={() => Alert.alert('Backend Required', 'Razorpay order creation (POST /api/payments/create-order) needs to be connected on backend.')}
            onBack={goBack}
          />
        );
      case 'HelpSupport':
        return <HelpSupportScreen onBack={goBack} />;
      case 'PrivacyPolicy':
        return <LegalScreen type="privacy" onBack={goBack} />;
      case 'Terms':
        return <LegalScreen type="terms" onBack={goBack} />;
      default:
        return null;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <Animated.View style={[styles.content, { opacity: screenFade }]}>{renderScreen()}</Animated.View>
      {showBottomBar && (
        <View style={styles.bottomNav}>
          {BOTTOM_TABS.map((item) => {
            const active = screen === item.key;
            if (item.isFab) {
              return (
                <TouchableOpacity key={item.key} style={styles.fabWrap} onPress={() => switchTab(item.key)} activeOpacity={0.85}>
                  <View style={styles.fabCircle}>
                    <AppText style={styles.fabText}>+</AppText>
                  </View>
                </TouchableOpacity>
              );
            }
            return (
              <TouchableOpacity key={item.key} style={styles.navItem} onPress={() => switchTab(item.key)} activeOpacity={0.8}>
                <View style={[styles.navPill, active && styles.navPillActive]}>
                  <AppText style={[styles.navIcon, active && styles.navActive]}>{item.icon}</AppText>
                </View>
                <AppText style={[styles.navLabel, active && styles.navActive]}>{item.label}</AppText>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.background },
  content: { flex: 1 },
  bottomNav: {
    height: 70,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.borderLight,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingBottom: 6,
    paddingHorizontal: 8,
    ...SHADOWS.lg,
  },
  navItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  navPill: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: RADIUS.full },
  navPillActive: { backgroundColor: COLORS.primarySoft },
  navIcon: { fontSize: 17, color: COLORS.textMuted },
  navLabel: { fontSize: 10, fontWeight: '600', color: COLORS.textMuted },
  navActive: { color: COLORS.primary, fontWeight: '800' },
  fabWrap: { flex: 1, alignItems: 'center', justifyContent: 'center', marginTop: -22 },
  fabCircle: { width: 52, height: 52, borderRadius: 26, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', borderWidth: 4, borderColor: '#FFFFFF', ...SHADOWS.primary },
  fabText: { color: '#FFFFFF', fontSize: 26, fontWeight: '600', lineHeight: 28 },
});
