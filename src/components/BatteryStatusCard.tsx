import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface BatteryStatusCardProps {
  batteryPercentage: number;
}

const BatteryStatusCard: React.FC<BatteryStatusCardProps> = ({ batteryPercentage }) => {
  const getBatteryStatus = (percentage: number): { status: string; color: string; icon: string } => {
    const safePercentage = percentage || 0;
    if (safePercentage >= 60) {
      return { status: 'Good', color: '#4CAF50', icon: '🔋' };
    } else if (safePercentage >= 40) {
      return { status: 'Medium', color: '#FF9800', icon: '🔋' };
    } else if (safePercentage >= 20) {
      return { status: 'Low', color: '#FF9800', icon: '🪫' };
    } else {
      return { status: 'Critical', color: '#F44336', icon: '🪫' };
    }
  };

  const batteryInfo = getBatteryStatus(batteryPercentage || 0);

  return (
    <View style={[styles.card, { borderLeftColor: batteryInfo.color }]}>
      <View style={styles.header}>
        <Text style={styles.icon}>{batteryInfo.icon}</Text>
        <Text style={styles.title}>Battery Status</Text>
      </View>
      
      <View style={styles.percentageContainer}>
        <Text style={[styles.percentage, { color: batteryInfo.color }]}>
          {(batteryPercentage || 0).toFixed(1)}%
        </Text>
        <Text style={[styles.statusText, { color: batteryInfo.color }]}>
          {batteryInfo.status}
        </Text>
      </View>

      {/* Battery Visual Indicator */}
      <View style={styles.batteryVisual}>
        <View style={styles.batteryFrame}>
          <View 
            style={[
              styles.batteryFill, 
              { 
                width: `${Math.max(5, batteryPercentage || 0)}%`,
                backgroundColor: batteryInfo.color 
              }
            ]} 
          />
        </View>
        <View style={[styles.batteryTip, { backgroundColor: '#666666' }]} />
      </View>

      {/* Battery Level Labels */}
      <View style={styles.levelIndicators}>
        <Text style={styles.levelLabel}>0%</Text>
        <Text style={styles.levelLabel}>50%</Text>
        <Text style={styles.levelLabel}>100%</Text>
      </View>

      {(batteryPercentage || 0) < 30 && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>⚠️ Low battery - Consider charging</Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  icon: {
    fontSize: 18,
    marginRight: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  percentageContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  percentage: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '600',
  },
  batteryVisual: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  batteryFrame: {
    flex: 1,
    height: 20,
    backgroundColor: '#444444',
    borderRadius: 4,
    borderWidth: 2,
    borderColor: '#666666',
    overflow: 'hidden',
    marginRight: 4,
  },
  batteryFill: {
    height: '100%',
    borderRadius: 2,
    minWidth: 8,
  },
  batteryTip: {
    width: 4,
    height: 12,
    borderRadius: 2,
  },
  levelIndicators: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  levelLabel: {
    fontSize: 10,
    color: '#888888',
  },
  warningContainer: {
    marginTop: 12,
    padding: 8,
    backgroundColor: '#FF9800',
    borderRadius: 4,
  },
  warningText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default BatteryStatusCard;