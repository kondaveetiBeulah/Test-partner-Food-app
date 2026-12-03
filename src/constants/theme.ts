/**
 * ONE BUDDY Theme System
 * Primary Green: #16A34A (Clean, modern food partner branding)
 */

export const Colors = {
  primary: '#16A34A',
  primaryDark: '#15803D',
  primaryLight: '#DCFCE7',
  primaryMuted: '#86EFAC',
  
  secondary: '#0F766E',
  secondaryLight: '#CCFBF1',
  
  // Backgrounds & Surfaces
  background: '#FFFFFF',
  surface: '#F8FAFC',
  surfaceVariant: '#F1F5F9',
  surfaceCard: '#FFFFFF',
  
  // Typography Colors
  textPrimary: '#0F172A',
  textSecondary: '#475569',
  textMuted: '#94A3B8',
  textLight: '#F8FAFC',
  
  // Borders & Dividers
  border: '#E2E8F0',
  borderLight: '#F1F5F9',
  borderFocused: '#16A34A',
  
  // Status Colors
  success: '#16A34A',
  successLight: '#DCFCE7',
  warning: '#F59E0B',
  warningLight: '#FEF3C7',
  error: '#EF4444',
  errorLight: '#FEE2E2',
  info: '#3B82F6',
  infoLight: '#DBEAFE',
  
  // Dietary Badges
  vegGreen: '#16A34A',
  nonVegRed: '#DC2626',
  eggYellow: '#D97706',
  
  // Status Pills
  statusNew: '#3B82F6',
  statusPreparing: '#F59E0B',
  statusReady: '#8B5CF6',
  statusDelivered: '#16A34A',
  statusCancelled: '#EF4444',
  
  // Shadow color
  shadow: '#000000',
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const Typography = {
  h1: {
    fontSize: 26,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
    lineHeight: 32,
  },
  h2: {
    fontSize: 20,
    fontWeight: '700' as const,
    color: Colors.textPrimary,
    lineHeight: 26,
  },
  h3: {
    fontSize: 17,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    lineHeight: 22,
  },
  body: {
    fontSize: 14,
    color: Colors.textSecondary,
    lineHeight: 20,
  },
  bodyBold: {
    fontSize: 14,
    fontWeight: '600' as const,
    color: Colors.textPrimary,
    lineHeight: 20,
  },
  caption: {
    fontSize: 12,
    color: Colors.textMuted,
    lineHeight: 16,
  },
  small: {
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 14,
  },
};

export const BorderRadius = {
  sm: 6,
  md: 10,
  lg: 14,
  xl: 20,
  full: 9999,
};

export const Shadows = {
  card: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  hover: {
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 4,
  },
};

