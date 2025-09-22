import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { isSmallScreen, rf, rs } from '../utils/responsive';

interface CompactMotorCardProps {
  motorRPM: number;
}

const CompactMotorCard: React.FC<CompactMotorCardProps> = ({ motorRPM }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const rpmBarAnim = useRef(new Animated.Value(0)).current;
  
  const getMotorStatus = (rpm: number): 'normal' | 'warning' | 'error' => {
    if (rpm < 0) return 'error';
    if (rpm === 0) return 'warning';
    if (rpm > 5000) return 'error';
    if (rpm > 4000) return 'warning';
    return 'normal';
  };

  const getMotorColor = (status: string): string => {
    switch (status) {
      case 'normal': return '#4CAF50';
      case 'warning': return '#FF9800';
      case 'error': return '#F44336';
      default: return '#9E9E9E';
    }
  };

  const getMotorIcon = (status: string): string => {
    switch (status) {
      case 'normal': return '⚡';
      case 'warning': return '⚠️';
      case 'error': return '🔴';
      default: return '⚡';
    }
  };

  const motorStatus = getMotorStatus(motorRPM || 0);
  const statusColor = getMotorColor(motorStatus);
  const statusIcon = getMotorIcon(motorStatus);

  // Animate RPM bar fill
  useEffect(() => {
    const targetValue = Math.min(100, ((motorRPM || 0) / 3000) * 100) / 100;
    Animated.timing(rpmBarAnim, {
      toValue: targetValue,
      duration: 800,
      useNativeDriver: false,
    }).start();
  }, [motorRPM, rpmBarAnim]);

  // Fade in animation on mount
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  return (
    <Animated.View style={[
      styles.card, 
      { 
        borderLeftColor: statusColor,
        opacity: fadeAnim 
      }
    ]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{statusIcon}</Text>
        <Text style={styles.title}>Motor RPM</Text>
      </View>
      
      <View style={styles.mainContent}>
        <View style={styles.rpmSection}>
          <Text style={[styles.rpmValue, { color: statusColor }]}>
            {(motorRPM || 0).toFixed(0)}
          </Text>
          <Text style={styles.rpmUnit}>RPM</Text>
        </View>
        
        <View style={styles.statusSection}>
          <View style={styles.miniStatusBar}>
            <Animated.View 
              style={[
                styles.statusBarFill, 
                { 
                  width: rpmBarAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ['8%', `${Math.max(8, Math.min(100, ((motorRPM || 0) / 3000) * 100))}%`]
                  }),
                  backgroundColor: statusColor
                }
              ]} 
            />
          </View>
          <Text style={[styles.statusText, { color: statusColor }]}>
            {motorStatus === 'normal' ? 'Normal' : motorStatus === 'warning' ? 'Warning' : 'Error'}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: rs(12),
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    minHeight: isSmallScreen() ? 80 : 90,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: rs(8),
  },
  icon: {
    fontSize: rf(14),
    marginRight: rs(6),
  },
  title: {
    fontSize: rf(14),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  mainContent: {
    flexDirection: isSmallScreen() ? 'column' : 'row',
    alignItems: isSmallScreen() ? 'flex-start' : 'center',
    justifyContent: 'space-between',
  },
  rpmSection: {
    flex: 1,
    alignItems: 'flex-start',
  },
  rpmValue: {
    fontSize: rf(isSmallScreen() ? 20 : 24),
    fontWeight: 'bold',
    marginBottom: rs(2),
  },
  rpmUnit: {
    fontSize: rf(11),
    color: '#B0B0B0',
  },
  statusSection: {
    flex: 1,
    alignItems: isSmallScreen() ? 'flex-start' : 'flex-end',
    marginTop: isSmallScreen() ? rs(4) : 0,
  },
  miniStatusBar: {
    width: isSmallScreen() ? 80 : 60,
    height: 6,
    backgroundColor: '#444444',
    borderRadius: 3,
    marginBottom: rs(4),
    overflow: 'hidden',
  },
  statusBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  statusText: {
    fontSize: rf(10),
    fontWeight: '500',
  },
});

export default CompactMotorCard;