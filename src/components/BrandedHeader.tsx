import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import FrostRLogo from './FrostRLogo';
import { COLORS, TYPOGRAPHY, SPACING, COMPONENT_STYLES, RESPONSIVE_STYLES } from '../constants/theme';
import { isTablet, getResponsiveValue } from '../utils/responsive';

interface BrandedHeaderProps {
  title: string;
  subtitle?: string;
  showLogo?: boolean;
  style?: any;
}

const BrandedHeader: React.FC<BrandedHeaderProps> = ({
  title,
  subtitle = 'Powered by Boriif Tech LLC',
  showLogo = true,
  style,
}) => {
  const logoSize = isTablet() ? 'large' : 'medium';

  return (
    <View style={[styles.container, style]}>
      <View style={styles.content}>
        {showLogo && (
          <View style={styles.logoContainer}>
            <FrostRLogo size={logoSize} />
          </View>
        )}
        <View style={styles.textContainer}>
          <Text style={styles.title}>{title}</Text>
          {subtitle && (
            <Text style={styles.subtitle}>{subtitle}</Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...COMPONENT_STYLES.header,
    paddingVertical: getResponsiveValue({
      small: SPACING.lg,
      medium: SPACING.lg,
      large: SPACING.xl,
      tablet: SPACING['2xl'],
    }),
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoContainer: {
    marginRight: SPACING.md,
  },
  textContainer: {
    alignItems: 'center',
    flex: 1,
  },
  title: {
    fontSize: RESPONSIVE_STYLES.text.title.fontSize,
    fontWeight: TYPOGRAPHY.fontWeight.bold,
    color: COLORS.text,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: RESPONSIVE_STYLES.text.subtitle.fontSize,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginTop: SPACING.xs,
  },
});

export default BrandedHeader;