import React from 'react';
import { View, Image, StyleSheet } from 'react-native';

interface FrostRLogoProps {
  size?: 'small' | 'medium' | 'large';
  style?: any;
}

const FrostRLogo: React.FC<FrostRLogoProps> = ({ size = 'medium', style }) => {
  const getSizeStyles = () => {
    switch (size) {
      case 'small':
        return {
          container: { width: 40, height: 40 },
          logo: { width: 32, height: 32 },
        };
      case 'large':
        return {
          container: { width: 80, height: 80 },
          logo: { width: 64, height: 64 },
        };
      default: // medium
        return {
          container: { width: 60, height: 60 },
          logo: { width: 48, height: 48 },
        };
    }
  };

  const sizeStyles = getSizeStyles();

  return (
    <View style={[styles.container, sizeStyles.container, style]}>
      <Image
        source={require('../assets/images/frostr_logo_mdpi.png')}
        style={[styles.logo, sizeStyles.logo]}
        resizeMode="contain"
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
});

export default FrostRLogo;