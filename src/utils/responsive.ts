import { Dimensions, PixelRatio } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

// Design dimensions (base design)
const DESIGN_WIDTH = 375; // iPhone X design width
const DESIGN_HEIGHT = 812; // iPhone X design height

// Breakpoints
export const BREAKPOINTS = {
  SMALL_PHONE: 350,
  MEDIUM_PHONE: 400,
  LARGE_PHONE: 500,
  TABLET: 768,
  LARGE_TABLET: 1024,
};

// Screen type detection
export const getScreenType = () => {
  if (SCREEN_WIDTH < BREAKPOINTS.SMALL_PHONE) return 'small_phone';
  if (SCREEN_WIDTH < BREAKPOINTS.MEDIUM_PHONE) return 'medium_phone';
  if (SCREEN_WIDTH < BREAKPOINTS.LARGE_PHONE) return 'large_phone';
  if (SCREEN_WIDTH < BREAKPOINTS.TABLET) return 'small_tablet';
  if (SCREEN_WIDTH < BREAKPOINTS.LARGE_TABLET) return 'tablet';
  return 'large_tablet';
};

export const isPhone = () => SCREEN_WIDTH < BREAKPOINTS.TABLET;
export const isTablet = () => SCREEN_WIDTH >= BREAKPOINTS.TABLET;
export const isLandscape = () => SCREEN_WIDTH > SCREEN_HEIGHT;
export const isSmallScreen = () => SCREEN_WIDTH < BREAKPOINTS.MEDIUM_PHONE;

// Responsive dimensions
export const wp = (percentage: number): number => {
  const value = (percentage * SCREEN_WIDTH) / 100;
  return Math.round(PixelRatio.roundToNearestPixel(value));
};

export const hp = (percentage: number): number => {
  const value = (percentage * SCREEN_HEIGHT) / 100;
  return Math.round(PixelRatio.roundToNearestPixel(value));
};

// Responsive font scaling
export const rf = (size: number): number => {
  const scale = SCREEN_WIDTH / DESIGN_WIDTH;
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Responsive spacing
export const rs = (size: number): number => {
  const scale = Math.min(SCREEN_WIDTH / DESIGN_WIDTH, SCREEN_HEIGHT / DESIGN_HEIGHT);
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Get responsive value based on screen size
export const getResponsiveValue = (values: {
  small?: number;
  medium?: number;
  large?: number;
  tablet?: number;
}): number => {
  const screenType = getScreenType();
  
  switch (screenType) {
    case 'small_phone':
      return values.small || values.medium || values.large || values.tablet || 16;
    case 'medium_phone':
    case 'large_phone':
      return values.medium || values.large || values.tablet || 18;
    case 'small_tablet':
    case 'tablet':
    case 'large_tablet':
      return values.tablet || values.large || 20;
    default:
      return values.medium || 18;
  }
};

// Responsive grid columns
export const getColumnCount = (defaultColumns: number = 2): number => {
  if (isLandscape() && isTablet()) return Math.min(defaultColumns + 2, 4);
  if (isTablet()) return Math.min(defaultColumns + 1, 3);
  if (isSmallScreen()) return 1;
  return defaultColumns;
};

// Touch target sizes (minimum 44px for accessibility)
export const getTouchTargetSize = (size: number = 44): number => {
  const minSize = 44;
  const scaledSize = rs(size);
  return Math.max(minSize, scaledSize);
};

// Device info
export const DEVICE_INFO = {
  screenWidth: SCREEN_WIDTH,
  screenHeight: SCREEN_HEIGHT,
  isPhone: isPhone(),
  isTablet: isTablet(),
  isLandscape: isLandscape(),
  isSmallScreen: isSmallScreen(),
  screenType: getScreenType(),
  pixelRatio: PixelRatio.get(),
  fontScale: PixelRatio.getFontScale(),
};