import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SystemSteps } from '../services/BLEService';

interface SystemControlsCardProps {
  steps: SystemSteps;
  valvePosition: number;
  sensorOk: boolean;
  condenserFanOn: boolean;
}

const SystemControlsCard: React.FC<SystemControlsCardProps> = ({
  steps,
  valvePosition,
  sensorOk,
  condenserFanOn,
}) => {
  const getStatusColor = (isActive: boolean, isOk: boolean = true): string => {
    if (!isOk) return '#F44336'; // Red for error
    if (isActive) return '#4CAF50'; // Green for active
    return '#9E9E9E'; // Gray for inactive
  };

  const getStatusText = (isActive: boolean, activeText: string, inactiveText: string): string => {
    return isActive ? activeText : inactiveText;
  };

  return (
    <View style={styles.card}>
      <Text style={styles.title}>System Controls</Text>
      
      <View style={styles.controlsGrid}>
        {/* Electromagnet Status */}
        <View style={styles.controlItem}>
          <View style={styles.controlHeader}>
            <View style={[
              styles.statusIndicator, 
              { backgroundColor: getStatusColor(steps.electromagnet) }
            ]} />
            <Text style={styles.controlLabel}>Electromagnet</Text>
          </View>
          <Text style={[
            styles.controlValue,
            { color: getStatusColor(steps.electromagnet) }
          ]}>
            {getStatusText(steps.electromagnet, 'ACTIVATED', 'DEACTIVATED')}
          </Text>
        </View>

        {/* Condenser Fan Status */}
        <View style={styles.controlItem}>
          <View style={styles.controlHeader}>
            <View style={[
              styles.statusIndicator, 
              { backgroundColor: getStatusColor(condenserFanOn) }
            ]} />
            <Text style={styles.controlLabel}>Condenser Fan</Text>
          </View>
          <Text style={[
            styles.controlValue,
            { color: getStatusColor(condenserFanOn) }
          ]}>
            {getStatusText(condenserFanOn, 'RUNNING', 'STOPPED')}
          </Text>
        </View>

        {/* Valve Position */}
        <View style={styles.controlItem}>
          <View style={styles.controlHeader}>
            <View style={[
              styles.statusIndicator, 
              { backgroundColor: getStatusColor(steps.valve) }
            ]} />
            <Text style={styles.controlLabel}>Valve Position</Text>
          </View>
          <Text style={[
            styles.controlValue,
            { color: getStatusColor(steps.valve) }
          ]}>
            {valvePosition}°
          </Text>
        </View>

        {/* Sensor Status */}
        <View style={styles.controlItem}>
          <View style={styles.controlHeader}>
            <View style={[
              styles.statusIndicator, 
              { backgroundColor: getStatusColor(sensorOk, sensorOk) }
            ]} />
            <Text style={styles.controlLabel}>Sensors</Text>
          </View>
          <Text style={[
            styles.controlValue,
            { color: getStatusColor(sensorOk, sensorOk) }
          ]}>
            {getStatusText(sensorOk, 'OK', 'ERROR')}
          </Text>
        </View>
      </View>

      {/* System Steps Progress */}
      <View style={styles.stepsContainer}>
        <Text style={styles.stepsTitle}>Initialization Steps</Text>
        <View style={styles.stepsGrid}>
          <View style={styles.stepItem}>
            <View style={[
              styles.stepIndicator,
              { backgroundColor: getStatusColor(steps.electromagnet) }
            ]} />
            <Text style={styles.stepLabel}>Electromagnet</Text>
          </View>
          
          <View style={styles.stepItem}>
            <View style={[
              styles.stepIndicator,
              { backgroundColor: getStatusColor(steps.valve) }
            ]} />
            <Text style={styles.stepLabel}>Valve</Text>
          </View>
          
          <View style={styles.stepItem}>
            <View style={[
              styles.stepIndicator,
              { backgroundColor: getStatusColor(steps.pressures) }
            ]} />
            <Text style={styles.stepLabel}>Pressures</Text>
          </View>
          
          <View style={styles.stepItem}>
            <View style={[
              styles.stepIndicator,
              { backgroundColor: getStatusColor(steps.pwm) }
            ]} />
            <Text style={styles.stepLabel}>PWM</Text>
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  controlsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  controlItem: {
    width: '48%',
    marginBottom: 12,
  },
  controlHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  controlLabel: {
    fontSize: 12,
    color: '#B0B0B0',
    fontWeight: '500',
    marginLeft: 6,
  },
  controlValue: {
    fontSize: 14,
    fontWeight: 'bold',
    marginLeft: 18,
  },
  statusIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stepsContainer: {
    borderTopWidth: 1,
    borderTopColor: '#444444',
    paddingTop: 16,
  },
  stepsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  stepsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    flex: 1,
  },
  stepIndicator: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginBottom: 4,
  },
  stepLabel: {
    fontSize: 10,
    color: '#B0B0B0',
    textAlign: 'center',
  },
});

export default SystemControlsCard;