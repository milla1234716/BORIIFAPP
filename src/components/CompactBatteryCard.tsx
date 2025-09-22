import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { isSmallScreen, rf, rs } from '../utils/responsive';

interface CompactBatteryCardProps {
  batteryPercentage: number;
}

const CompactBatteryCard: React.FC<CompactBatteryCardProps> = ({ batteryPercentage }) => {
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  
  const getEnhancedBatteryStatus = (percentage: number): { 
    status: string; 
    color: string; 
    backgroundColor: string;
    icon: string;
    textColor: string;
  } => {
    const safePercentage = percentage || 0;
    
    if (safePercentage >= 90) {
      return { 
        status: 'Excellent', 
        color: '#4CAF50', 
        backgroundColor: '#1B5E20',
        icon: '🔋', 
        textColor: '#FFFFFF'
      };
    } else if (safePercentage >= 70) {
      return { 
        status: 'Good', 
        color: '#8BC34A', 
        backgroundColor: '#33691E',
        icon: '🔋', 
        textColor: '#FFFFFF'
      };
    } else if (safePercentage >= 50) {
      return { 
        status: 'Fair', 
        color: '#FFC107', 
        backgroundColor: '#FF8F00',
        icon: '🔋', 
        textColor: '#FFFFFF'
      };
    } else if (safePercentage >= 30) {
      return { 
        status: 'Low', 
        color: '#FF9800', 
        backgroundColor: '#E65100',
        icon: '🪫', 
        textColor: '#FFFFFF'
      };
    } else if (safePercentage >= 15) {
      return { 
        status: 'Critical', 
        color: '#FF5722', 
        backgroundColor: '#BF360C',
        icon: '🪫', 
        textColor: '#FFFFFF'
      };
    } else {
      return { 
        status: 'Emergency', 
        color: '#F44336', 
        backgroundColor: '#B71C1C',
        icon: '🪫', 
        textColor: '#FFFFFF'
      };
    }
  };

  const batteryInfo = getEnhancedBatteryStatus(batteryPercentage || 0);

  // Animate critical battery levels
  useEffect(() => {
    if ((batteryPercentage || 0) < 20) {
      // Pulse animation for low battery
      const pulseAnimation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.1,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      );
      pulseAnimation.start();

      return () => pulseAnimation.stop();
    } else {
      // Reset pulse animation
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  }, [batteryPercentage, pulseAnim]);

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
        borderLeftColor: batteryInfo.color,
        backgroundColor: batteryInfo.backgroundColor,
        opacity: fadeAnim,
        transform: [{ scale: pulseAnim }]
      }
    ]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{batteryInfo.icon}</Text>
        <Text style={styles.title}>Battery</Text>
      </View>
      
      <View style={styles.mainContent}>
        <View style={styles.percentageSection}>
          <Animated.Text style={[
            styles.percentage, 
            { 
              color: batteryInfo.textColor,
              transform: [{ scale: (batteryPercentage || 0) < 15 ? pulseAnim : 1 }]
            }
          ]}>
            {(batteryPercentage || 0).toFixed(0)}%
          </Animated.Text>
          <Text style={[styles.status, { color: batteryInfo.textColor }]}>
            {batteryInfo.status}
          </Text>
        </View>
        
        <View style={styles.gaugeSection}>
          <View style={styles.miniGauge}>
            <Animated.View 
              style={[
                styles.gaugeFill, 
                { 
                  width: `${Math.max(8, batteryPercentage || 0)}%`,
                  backgroundColor: batteryInfo.color 
                }
              ]} 
            />
          </View>
        </View>
      </View>

      {(batteryPercentage || 0) < 20 && (
        <Animated.View 
          style={[
            styles.warningBanner, 
            { 
              backgroundColor: batteryInfo.color,
              opacity: fadeAnim
            }
          ]}
        >
          <Text style={styles.warningText}>
            {(batteryPercentage || 0) < 15 ? '⚠️ Emergency Level' : '⚠️ Low Battery'}
          </Text>
        </Animated.View>
      )}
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
  percentageSection: {
    flex: 1,
  },
  percentage: {
    fontSize: rf(isSmallScreen() ? 20 : 24),
    fontWeight: 'bold',
    marginBottom: rs(2),
  },
  status: {
    fontSize: rf(11),
    fontWeight: '500',
  },
  gaugeSection: {
    flex: 1,
    alignItems: isSmallScreen() ? 'flex-start' : 'flex-end',
    marginTop: isSmallScreen() ? rs(4) : 0,
  },
  miniGauge: {
    width: isSmallScreen() ? 80 : 60,
    height: 6,
    backgroundColor: '#444444',
    borderRadius: 3,
    overflow: 'hidden',
  },
  gaugeFill: {
    height: '100%',
    borderRadius: 3,
    minWidth: 4,
  },
  warningBanner: {
    marginTop: rs(8),
    paddingVertical: rs(4),
    paddingHorizontal: rs(8),
    borderRadius: 4,
    alignItems: 'center',
  },
  warningText: {
    color: '#FFFFFF',
    fontSize: rf(10),
    fontWeight: '600',
  },
});

export default CompactBatteryCard;