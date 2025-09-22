import React, { useRef, useEffect } from 'react';
import { View, Text, StyleSheet, Animated, TouchableOpacity, Linking } from 'react-native';
import AlarmUtils from '../utils/AlarmUtils';

interface AlarmCardProps {
  alarmMessage: string;
  isShuttingDown: boolean;
  onAlarmStateChange?: (isActive: boolean, severity: string) => void;
}

const AlarmCard: React.FC<AlarmCardProps> = ({
  alarmMessage,
  isShuttingDown,
  onAlarmStateChange,
}) => {
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  // Parse alarm state using AlarmUtils
  const alarmState = AlarmUtils.parseAlarmMessage(alarmMessage);
  const finalAlarmState = isShuttingDown ? {
    ...alarmState,
    isActive: true,
    severity: 'critical' as const,
    displayMessage: 'System shutdown in progress...',
    shouldPlaySound: true,
  } : alarmState;

  // Handle alarm state changes
  useEffect(() => {
    const transition = AlarmUtils.analyzeAlarmTransition(alarmMessage);
    
    // Notify parent of alarm state change
    if (onAlarmStateChange) {
      onAlarmStateChange(finalAlarmState.isActive, finalAlarmState.severity);
    }
  }, [alarmMessage, isShuttingDown, finalAlarmState.isActive, finalAlarmState.severity, onAlarmStateChange]);

  // Animation effects
  useEffect(() => {
    let pulseAnimation: Animated.CompositeAnimation | null = null;

    if (finalAlarmState.isActive) {
      // Scale up for active alarms
      Animated.timing(scaleAnim, {
        toValue: 1.02,
        duration: 200,
        useNativeDriver: true,
      }).start();

      // Pulse animation for critical alarms
      if (finalAlarmState.severity === 'critical') {
        pulseAnimation = Animated.loop(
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
      }
    } else {
      // Reset animations for normal state
      Animated.timing(scaleAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
      
      Animated.timing(pulseAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }

    // Cleanup function
    return () => {
      if (pulseAnimation) {
        pulseAnimation.stop();
      }
    };
  }, [finalAlarmState.isActive, finalAlarmState.severity, scaleAnim, pulseAnim]);

  // Fade in animation on mount
  useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: true,
    }).start();
  }, [fadeAnim]);

  const handleAlarmReferencePress = () => {
    const url = AlarmUtils.getAlarmReferenceUrl(finalAlarmState.alarmCode);
    Linking.openURL(url).catch(err => {
      console.error('Failed to open alarm reference URL:', err);
    });
  };

  const alarmIcon = AlarmUtils.getAlarmIcon(finalAlarmState.severity);
  const alarmColor = AlarmUtils.getAlarmColor(finalAlarmState.severity);

  const getAlarmTitle = (): string => {
    if (isShuttingDown) return 'System Shutdown';
    switch (finalAlarmState.severity) {
      case 'critical': return 'CRITICAL ALARM';
      case 'warning': return 'Warning Alert';
      case 'info': return 'System Alert';
      case 'normal': return 'System Status';
      default: return 'System Status';
    }
  };

  return (
    <Animated.View style={[
      styles.card,
      styles[`${finalAlarmState.severity}Card`],
      {
        opacity: fadeAnim,
        transform: [
          { scale: finalAlarmState.severity === 'critical' ? pulseAnim : scaleAnim }
        ]
      }
    ]}>
      <View style={styles.header}>
        <View style={[
          styles.statusIndicator, 
          { backgroundColor: alarmColor }
        ]} />
        <Text style={[styles.title, styles[`${finalAlarmState.severity}Title`]]}>
          {alarmIcon} {getAlarmTitle()}
        </Text>
      </View>
      
      <Text style={[styles.message, styles[`${finalAlarmState.severity}Message`]]}>
        {finalAlarmState.displayMessage}
      </Text>
      
      {finalAlarmState.isActive && (
        <TouchableOpacity 
          style={styles.referenceButton}
          onPress={handleAlarmReferencePress}
          activeOpacity={0.7}
        >
          <Text style={styles.referenceButtonText}>
            📖 View Alarm Reference Guide
          </Text>
        </TouchableOpacity>
      )}
      
      {finalAlarmState.severity === 'critical' && (
        <Animated.View style={[
          styles.criticalBanner,
          { transform: [{ scale: pulseAnim }] }
        ]}>
          <Text style={styles.criticalBannerText}>
            IMMEDIATE ATTENTION REQUIRED
          </Text>
        </Animated.View>
      )}
      
      <Text style={styles.timestamp}>
        Last updated: {new Date().toLocaleTimeString()}
      </Text>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
    borderLeftWidth: 4,
  },
  normalCard: {
    backgroundColor: '#2C2C2C',
    borderLeftColor: '#4CAF50',
  },
  warningCard: {
    backgroundColor: '#2C2C2C',
    borderLeftColor: '#FF9800',
  },
  criticalCard: {
    backgroundColor: '#2C2C2C',
    borderLeftColor: '#F44336',
  },
  infoCard: {
    backgroundColor: '#2C2C2C',
    borderLeftColor: '#2196F3',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  normalIndicator: {
    backgroundColor: '#4CAF50',
  },
  warningIndicator: {
    backgroundColor: '#FF9800',
  },
  criticalIndicator: {
    backgroundColor: '#F44336',
  },
  infoIndicator: {
    backgroundColor: '#2196F3',
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  normalTitle: {
    color: '#FFFFFF',
  },
  warningTitle: {
    color: '#FFFFFF',
  },
  criticalTitle: {
    color: '#FFFFFF',
  },
  infoTitle: {
    color: '#FFFFFF',
  },
  message: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 20,
  },
  normalMessage: {
    color: '#4CAF50',
    fontWeight: '500',
  },
  warningMessage: {
    color: '#FFFFFF',
  },
  criticalMessage: {
    color: '#FFFFFF',
    fontWeight: '500',
  },
  infoMessage: {
    color: '#FFFFFF',
  },
  criticalBanner: {
    backgroundColor: '#F44336',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 4,
    marginTop: 8,
    marginBottom: 8,
  },
  criticalBannerText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
    textAlign: 'center',
    letterSpacing: 1,
  },
  timestamp: {
    fontSize: 11,
    color: '#888888',
    fontStyle: 'italic',
    textAlign: 'right',
  },
  referenceButton: {
    backgroundColor: '#2196F3',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    marginTop: 12,
    marginBottom: 8,
    alignItems: 'center',
  },
  referenceButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
});

export default AlarmCard;