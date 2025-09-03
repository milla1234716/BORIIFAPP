import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface AlarmCardProps {
  alarmMessage: string;
  isShuttingDown: boolean;
}

const AlarmCard: React.FC<AlarmCardProps> = ({
  alarmMessage,
  isShuttingDown,
}) => {
  const hasAlarm = alarmMessage && alarmMessage.trim() !== '' && alarmMessage !== 'OK';
  const showCritical = isShuttingDown || (hasAlarm && alarmMessage.toLowerCase().includes('error'));

  if (!hasAlarm && !isShuttingDown) {
    // Show normal status when no alarms
    return (
      <View style={[styles.card, styles.normalCard]}>
        <View style={styles.header}>
          <View style={[styles.statusIndicator, styles.normalIndicator]} />
          <Text style={styles.title}>System Status</Text>
        </View>
        <Text style={styles.normalMessage}>✓ All systems normal</Text>
      </View>
    );
  }

  const getAlarmSeverity = (): 'critical' | 'warning' | 'info' => {
    if (isShuttingDown) return 'critical';
    if (!hasAlarm) return 'info';
    
    const message = alarmMessage.toLowerCase();
    if (message.includes('error') || message.includes('fault') || message.includes('emergency')) {
      return 'critical';
    }
    if (message.includes('warning') || message.includes('caution') || message.includes('high') || message.includes('low')) {
      return 'warning';
    }
    return 'info';
  };

  const severity = getAlarmSeverity();

  const getAlarmIcon = (): string => {
    switch (severity) {
      case 'critical': return '🚨';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  };

  const getAlarmTitle = (): string => {
    if (isShuttingDown) return 'System Shutdown';
    switch (severity) {
      case 'critical': return 'CRITICAL ALARM';
      case 'warning': return 'Warning';
      default: return 'System Alert';
    }
  };

  const getDisplayMessage = (): string => {
    if (isShuttingDown) return 'System shutdown in progress...';
    return alarmMessage;
  };

  return (
    <View style={[styles.card, styles[`${severity}Card`]]}>
      <View style={styles.header}>
        <View style={[styles.statusIndicator, styles[`${severity}Indicator`]]} />
        <Text style={[styles.title, styles[`${severity}Title`]]}>
          {getAlarmIcon()} {getAlarmTitle()}
        </Text>
      </View>
      
      <Text style={[styles.message, styles[`${severity}Message`]]}>
        {getDisplayMessage()}
      </Text>
      
      {severity === 'critical' && (
        <View style={styles.criticalBanner}>
          <Text style={styles.criticalBannerText}>
            IMMEDIATE ATTENTION REQUIRED
          </Text>
        </View>
      )}
      
      <Text style={styles.timestamp}>
        Last updated: {new Date().toLocaleTimeString()}
      </Text>
    </View>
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
});

export default AlarmCard;