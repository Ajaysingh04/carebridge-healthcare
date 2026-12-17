export const COLORS = {
  // 5-Color Core Healthcare Palette
  primary: '#155EEF',      // 1. Royal Blue
  primaryDark: '#0F47BD',
  primarySoft: '#EAF2FF',

  teal: '#0D9488',         // 2. Medical Teal
  tealDark: '#0F766E',
  tealSoft: '#E6F7F5',

  indigo: '#6366F1',       // 3. Soft Indigo
  indigoSoft: '#EEF2FF',

  amber: '#F59E0B',        // 4. Warm Amber
  amberSoft: '#FEF3C7',

  navy: '#172B4D',         // 5. Deep Navy
  navyLight: '#1E3A5F',

  // Neutrals & Surfaces
  background: '#F4F7FC',
  card: '#FFFFFF',
  surfaceMuted: '#F8FAFC',
  textPrimary: '#172B4D',
  textSecondary: '#64748B',
  textMuted: '#94A3B8',
  border: '#E2E8F0',
  borderLight: '#EEF2F7',

  // Semantic
  success: '#16A34A',
  successSoft: '#DCFCE7',
  warning: '#F59E0B',
  warningSoft: '#FEF3C7',
  danger: '#E5484D',
  dangerSoft: '#FEE2E2',
};

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  full: 999,
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

export const SHADOWS = {
  sm: {
    shadowColor: '#172B4D',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  card: {
    shadowColor: '#172B4D',
    shadowOpacity: 0.08,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 6 },
    elevation: 4,
  },
  lg: {
    shadowColor: '#172B4D',
    shadowOpacity: 0.12,
    shadowRadius: 24,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  primary: {
    shadowColor: '#155EEF',
    shadowOpacity: 0.28,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 6 },
    elevation: 6,
  },
  teal: {
    shadowColor: '#0D9488',
    shadowOpacity: 0.24,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 5 },
    elevation: 5,
  },
};

export const FONTS = {
  400: 'Inter_400Regular',
  500: 'Inter_500Medium',
  600: 'Inter_600SemiBold',
  700: 'Inter_700Bold',
  800: 'Inter_800ExtraBold',
};
