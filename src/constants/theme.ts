import { rf, rs, getResponsiveValue } from '../utils/responsive';

// Color Palette
export const COLORS = {
  // Primary Colors
  primary: '#FF6B35',
  primaryDark: '#E55A2B',
  primaryLight: '#FF8A5C',
  
  // Background Colors
  background: '#1E1E1E',
  surface: '#2C2C2C',
  card: '#2C2C2C',
  border: '#333333',
  divider: '#444444',
  
  // Text Colors
  text: '#FFFFFF',
  textSecondary: '#B0B0B0',
  textTertiary: '#888888',
  
  // Status Colors
  success: '#4CAF50',
  warning: '#FF9800',
  error: '#F44336',
  info: '#2196F3',
  
  // Neutral Colors
  white: '#FFFFFF',
  black: '#000000',
  gray: '#9E9E9E',
  lightGray: '#E0E0E0',
  darkGray: '#666666',
  
  // Semantic Colors
  online: '#4CAF50',
  offline: '#F44336',
  connecting: '#FF9800',
};

// Typography
export const TYPOGRAPHY = {
  // Font Sizes
  fontSize: {
    xs: rf(10),
    sm: rf(12),
    base: rf(14),
    lg: rf(16),
    xl: rf(18),
    '2xl': rf(20),
    '3xl': rf(24),
    '4xl': rf(28),
    '5xl': rf(32),
    '6xl': rf(48),
  },
  
  // Font Weights
  fontWeight: {
    light: '300' as const,
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
  },
  
  // Line Heights
  lineHeight: {
    xs: rf(12),
    sm: rf(16),
    base: rf(20),
    lg: rf(24),
    xl: rf(28),
  },
};

// Spacing
export const SPACING = {
  xs: rs(4),
  sm: rs(8),
  md: rs(12),
  lg: rs(16),
  xl: rs(20),
  '2xl': rs(24),
  '3xl': rs(32),
  '4xl': rs(40),
  '5xl': rs(48),
  '6xl': rs(64),
};

// Border Radius
export const BORDER_RADIUS = {
  none: 0,
  sm: rs(2),
  base: rs(4),
  md: rs(6),
  lg: rs(8),
  xl: rs(12),
  '2xl': rs(16),
  full: 9999,
};

// Shadows
export const SHADOWS = {
  none: {
    shadowColor: 'transparent',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
    elevation: 0,
  },
  sm: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.18,
    shadowRadius: 1.0,
    elevation: 1,
  },
  base: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  lg: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.30,
    shadowRadius: 4.65,
    elevation: 8,
  },
  xl: {
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.37,
    shadowRadius: 7.49,
    elevation: 12,
  },
};

// Component Styles
export const COMPONENT_STYLES = {
  // Card styles
  card: {
    backgroundColor: COLORS.card,
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    ...SHADOWS.base,
  },
  
  // Button styles
  button: {
    primary: {
      backgroundColor: COLORS.primary,
      borderRadius: BORDER_RADIUS.md,
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.xl,
      minHeight: 44, // Accessibility minimum
    },
    secondary: {
      backgroundColor: 'transparent',
      borderColor: COLORS.primary,
      borderWidth: 1,
      borderRadius: BORDER_RADIUS.md,
      paddingVertical: SPACING.md,
      paddingHorizontal: SPACING.xl,
      minHeight: 44,
    },
  },
  
  // Header styles
  header: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.lg,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  
  // Section styles
  section: {
    marginBottom: SPACING['2xl'],
  },
  
  // Input styles
  input: {
    backgroundColor: COLORS.background,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    fontSize: TYPOGRAPHY.fontSize.base,
    color: COLORS.text,
    minHeight: 44,
  },
};

// Status indicator styles
export const STATUS_STYLES = {
  normal: {
    color: COLORS.success,
    backgroundColor: COLORS.success,
  },
  warning: {
    color: COLORS.warning,
    backgroundColor: COLORS.warning,
  },
  error: {
    color: COLORS.error,
    backgroundColor: COLORS.error,
  },
  info: {
    color: COLORS.info,
    backgroundColor: COLORS.info,
  },
};

// Responsive breakpoints for styles
export const RESPONSIVE_STYLES = {
  container: {
    paddingHorizontal: getResponsiveValue({
      small: SPACING.md,
      medium: SPACING.lg,
      large: SPACING.xl,
      tablet: SPACING['2xl'],
    }),
    paddingTop: getResponsiveValue({
      small: SPACING.lg,
      medium: SPACING.xl,
      large: SPACING.xl,
      tablet: SPACING['2xl'],
    }),
  },
  
  grid: {
    gap: getResponsiveValue({
      small: SPACING.sm,
      medium: SPACING.md,
      large: SPACING.lg,
      tablet: SPACING.xl,
    }),
  },
  
  text: {
    title: {
      fontSize: getResponsiveValue({
        small: TYPOGRAPHY.fontSize['2xl'],
        medium: TYPOGRAPHY.fontSize['3xl'],
        large: TYPOGRAPHY.fontSize['4xl'],
        tablet: TYPOGRAPHY.fontSize['5xl'],
      }),
    },
    subtitle: {
      fontSize: getResponsiveValue({
        small: TYPOGRAPHY.fontSize.sm,
        medium: TYPOGRAPHY.fontSize.base,
        large: TYPOGRAPHY.fontSize.lg,
        tablet: TYPOGRAPHY.fontSize.xl,
      }),
    },
  },
};