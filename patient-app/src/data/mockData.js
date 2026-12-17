export const SPECIALTIES = [
  { id: 'general', label: 'General Physician', short: 'General\nPhysician', icon: '🩺', tint: '#EAF2FF', color: '#155EEF', doctorsCount: 91 },
  { id: 'cardiology', label: 'Cardiologist', short: 'Cardiologist', icon: '❤️', tint: '#FEE2E2', color: '#E5484D', doctorsCount: 62 },
  { id: 'dermatology', label: 'Dermatologist', short: 'Dermatologist', icon: '✨', tint: '#E6F7F5', color: '#0D9488', doctorsCount: 48 },
  { id: 'pediatrics', label: 'Pediatrician', short: 'Pediatrician', icon: '👶', tint: '#FEF3C7', color: '#D97706', doctorsCount: 54 },
  { id: 'orthopedics', label: 'Orthopedic', short: 'Orthopedic', icon: '🦴', tint: '#EDE9FE', color: '#7C3AED', doctorsCount: 39 },
  { id: 'dental', label: 'Dentist', short: 'Dentist', icon: '🦷', tint: '#E0F2FE', color: '#0284C7', doctorsCount: 46 },
];

export const SAMPLE_DOCTORS = [
  {
    id: 'doc-1',
    name: 'Dr. Rajesh Kumar',
    specialty: 'Cardiologist',
    qualification: 'MBBS, MD, DM (Cardiology)',
    experience: '15 yrs Exp.',
    rating: 4.8,
    reviewsCount: 1200,
    fee: 800,
    availability: 'Available Today',
    clinic: 'HeartFirst Centre, New Delhi',
    city: 'New Delhi',
    initials: 'RK',
    photo: require('../../assets/doctor-rajesh.jpg'),
    tint: '#EAF2FF',
    color: '#155EEF',
    verified: true,
    about: 'Senior interventional cardiologist specializing in preventive heart care, hypertension management, and echocardiography.',
    languages: ['English', 'Hindi'],
    slots: {
      morning: ['09:30 AM', '10:30 AM', '11:15 AM'],
      afternoon: ['02:00 PM', '03:30 PM', '04:15 PM'],
      evening: ['06:00 PM', '06:45 PM'],
    },
  },
  {
    id: 'doc-2',
    name: 'Dr. Priya Sharma',
    specialty: 'General Physician',
    qualification: 'MBBS, MD (Internal Medicine)',
    experience: '11 yrs Exp.',
    rating: 4.9,
    reviewsCount: 840,
    fee: 600,
    availability: 'Available Today',
    clinic: 'CareBridge Family Clinic, New Delhi',
    city: 'New Delhi',
    initials: 'PS',
    photo: require('../../assets/doctor-priya.jpg'),
    tint: '#E6F7F5',
    color: '#0D9488',
    verified: true,
    about: 'Comprehensive primary care physician focused on diabetes, thyroid disorders, seasonal fevers, and preventive health checkups.',
    languages: ['English', 'Hindi'],
    slots: {
      morning: ['10:00 AM', '10:30 AM', '11:30 AM'],
      afternoon: ['01:30 PM', '03:00 PM'],
      evening: ['05:30 PM', '07:00 PM'],
    },
  },
  {
    id: 'doc-3',
    name: 'Dr. Meera Iyer',
    specialty: 'Dermatologist',
    qualification: 'MBBS, MD (DVL)',
    experience: '9 yrs Exp.',
    rating: 4.8,
    reviewsCount: 512,
    fee: 750,
    availability: 'Next Slot Tomorrow',
    clinic: 'ClearSkin Studio, South Delhi',
    city: 'New Delhi',
    initials: 'MI',
    tint: '#EDE9FE',
    color: '#7C3AED',
    verified: true,
    about: 'Clinical and aesthetic dermatologist treating acne, eczema, hair loss, and skin allergies with evidence-based protocols.',
    languages: ['English', 'Hindi', 'Tamil'],
    slots: {
      morning: ['09:45 AM', '11:00 AM'],
      afternoon: ['02:30 PM', '04:00 PM'],
      evening: ['06:15 PM'],
    },
  },
  {
    id: 'doc-4',
    name: 'Dr. Arjun Kapoor',
    specialty: 'Pediatrician',
    qualification: 'MBBS, DCH, MD (Pediatrics)',
    experience: '13 yrs Exp.',
    rating: 4.9,
    reviewsCount: 930,
    fee: 650,
    availability: 'Available Today',
    clinic: 'Little Steps Child Care, New Delhi',
    city: 'New Delhi',
    initials: 'AK',
    tint: '#FEF3C7',
    color: '#D97706',
    verified: true,
    about: 'Trusted child specialist for newborn care, vaccinations, growth monitoring, and pediatric respiratory infections.',
    languages: ['English', 'Hindi', 'Punjabi'],
    slots: {
      morning: ['09:00 AM', '10:15 AM', '11:45 AM'],
      afternoon: ['03:00 PM', '04:30 PM'],
      evening: ['05:45 PM'],
    },
  },
];

export const NEARBY_CLINICS = [
  { id: 'cl-1', name: 'HeartFirst Centre', distance: '1.4 km', doctors: 8, area: 'Connaught Place, New Delhi', rating: 4.8 },
  { id: 'cl-2', name: 'CareBridge Family Clinic', distance: '2.1 km', doctors: 12, area: 'Saket, New Delhi', rating: 4.9 },
  { id: 'cl-3', name: 'ClearSkin Studio', distance: '3.0 km', doctors: 5, area: 'Hauz Khas, New Delhi', rating: 4.7 },
];

export const INITIAL_APPOINTMENTS = [
  {
    id: 'APT-2091',
    doctorId: 'doc-2',
    doctorName: 'Dr. Priya Sharma',
    specialty: 'General Physician',
    clinic: 'CareBridge Family Clinic, New Delhi',
    date: 'Tomorrow',
    time: '10:30 AM',
    mode: 'In-Person',
    patientName: 'Priya Verma (Self)',
    fee: 600,
    status: 'Confirmed',
    isSample: true,
  },
  {
    id: 'APT-2044',
    doctorId: 'doc-1',
    doctorName: 'Dr. Rajesh Kumar',
    specialty: 'Cardiologist',
    clinic: 'HeartFirst Centre, New Delhi',
    date: '10 Dec 2026',
    time: '11:15 AM',
    mode: 'Video Consult',
    patientName: 'Priya Verma (Self)',
    fee: 800,
    status: 'Completed',
    isSample: true,
  },
];

export const INITIAL_FAMILY = [
  { id: 'fam-1', name: 'Rohan Verma', relation: 'Spouse', age: 34, bloodGroup: 'O+', phone: '+91 98765 43211' },
  { id: 'fam-2', name: 'Aarav Verma', relation: 'Son', age: 6, bloodGroup: 'B+', phone: 'Linked to primary' },
  { id: 'fam-3', name: 'Sunita Verma', relation: 'Mother', age: 61, bloodGroup: 'A+', phone: '+91 98111 22334' },
];

export const SAMPLE_PRESCRIPTIONS = [
  {
    id: 'RX-9042',
    doctorName: 'Dr. Priya Sharma',
    specialty: 'General Physician',
    date: '10 Dec 2026',
    diagnosis: 'Seasonal Viral Fever & Mild Dehydration',
    patientName: 'Priya Verma',
    medicines: [
      { name: 'Paracetamol 650mg', dose: '1 tablet', frequency: 'SOS (max 3/day)', duration: '3 days' },
      { name: 'ORS Electrolytes', dose: '1 sachet in 1L water', frequency: 'Sip throughout day', duration: '5 days' },
    ],
    notes: 'Rest adequately, monitor temperature twice daily, and follow up if fever persists beyond 72 hours.',
  },
  {
    id: 'RX-8871',
    doctorName: 'Dr. Rajesh Kumar',
    specialty: 'Cardiologist',
    date: '22 Nov 2026',
    diagnosis: 'Routine Lipid & BP Screening',
    patientName: 'Sunita Verma',
    medicines: [
      { name: 'Atorvastatin 10mg', dose: '1 tablet', frequency: 'Once at bedtime', duration: '30 days' },
    ],
    notes: 'Low-sodium diet, 30 min brisk walk daily. Repeat lipid profile after 6 weeks.',
  },
];

export const INITIAL_NOTIFICATIONS = [
  { id: 'not-1', title: 'Appointment Confirmed', body: 'Your visit with Dr. Priya Sharma is confirmed for Tomorrow at 10:30 AM.', time: '15m ago', unread: true },
  { id: 'not-2', title: 'Prescription Ready', body: 'Dr. Priya Sharma uploaded your digital prescription (RX-9042).', time: '2d ago', unread: true },
  { id: 'not-3', title: 'Go Premium Offer', body: 'Add up to 5 family members & get priority booking benefits.', time: '5d ago', unread: false },
];

export const SAMPLE_REVIEWS = [
  { id: 'rev-1', doctorId: 'doc-1', author: 'Ananya S.', rating: 5, date: '14 Dec 2026', comment: 'Very patient and explained the ECG report clearly without rushing.' },
  { id: 'rev-2', doctorId: 'doc-1', author: 'Vikram M.', rating: 5, date: '09 Dec 2026', comment: 'Minimal wait time and thorough follow-up instructions.' },
  { id: 'rev-3', doctorId: 'doc-2', author: 'Neha K.', rating: 5, date: '12 Dec 2026', comment: 'Friendly and practical advice. Prescription was available immediately.' },
];


export const LAB_TESTS = [
  { id: 'lab-1', name: 'Full Body Checkup', subtitle: '85 tests · Home sample', price: 999, originalPrice: 2999, tint: '#FCE7F3', color: '#E93B6B' },
  { id: 'lab-2', name: 'Thyroid Profile', subtitle: '3 tests · T3, T4, TSH', price: 399, originalPrice: 999, tint: '#E0F2FE', color: '#0EA5E9' },
  { id: 'lab-3', name: 'Diabetes Care', subtitle: 'HbA1c + fasting sugar', price: 549, originalPrice: 1299, tint: '#DCFCE7', color: '#16A34A' },
  { id: 'lab-4', name: 'Vitamin D & B12', subtitle: '2 tests · Energy & bone', price: 799, originalPrice: 1999, tint: '#FEF3C7', color: '#D97706' },
];
