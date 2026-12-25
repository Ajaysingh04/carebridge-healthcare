const TINTS = [
  { tint: '#EAF2FF', color: '#155EEF' },
  { tint: '#E6F7F5', color: '#0D9488' },
  { tint: '#EDE9FE', color: '#7C3AED' },
  { tint: '#FEF3C7', color: '#D97706' },
];

const DEFAULT_SLOTS = {
  morning: ['10:00 AM', '11:00 AM'],
  afternoon: ['02:00 PM', '04:00 PM'],
  evening: ['06:00 PM'],
};

function getInitials(name = 'DR') {
  const parts = name.replace(/^Dr\.?\s+/i, '').trim().split(/\s+/);
  return parts.slice(0, 2).map((p) => p[0] || '').join('').toUpperCase() || 'DR';
}

function getLocalPhoto(name = '') {
  const lower = name.toLowerCase();
  if (lower.includes('rajesh')) return require('../../assets/doctor-rajesh.jpg');
  if (lower.includes('priya')) return require('../../assets/doctor-priya.jpg');
  return null;
}

export function mapApiDoctor(doc, index = 0) {
  const palette = TINTS[index % TINTS.length];
  return {
    id: doc.id,
    userId: doc.userId,
    name: doc.name,
    specialty: doc.specialty,
    qualification: Array.isArray(doc.qualifications) ? doc.qualifications.join(', ') : doc.qualification || 'MBBS',
    experience: `${doc.experienceYears || 5} yrs Exp.`,
    rating: doc.rating || 4.8,
    reviewsCount: doc.reviewsCount || 120,
    fee: doc.consultationFee || 600,
    availability: 'Available Today',
    clinic: `${doc.clinicName || 'HealCare Clinic'}, ${doc.city || 'New Delhi'}`,
    city: doc.city || 'New Delhi',
    initials: getInitials(doc.name),
    photo: getLocalPhoto(doc.name),
    tint: palette.tint,
    color: palette.color,
    verified: Boolean(doc.verified !== false),
    about: doc.bio || 'Verified specialist on HealCare.',
    languages: ['English', 'Hindi'],
    slots: DEFAULT_SLOTS,
  };
}
