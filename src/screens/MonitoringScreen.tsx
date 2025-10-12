import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SensorData } from '../services/BLEService';
import SensorCard from '../components/SensorCard';
import TemperatureCard from '../components/TemperatureCard';
import BatteryStatusCard from '../components/BatteryStatusCard';
import CompactBatteryCard from '../components/CompactBatteryCard';
import CompactMotorCard from '../components/CompactMotorCard';
import { isSmallScreen, wp } from '../utils/responsive';

interface MonitoringScreenProps {
  sensorData: SensorData;
  connected: boolean;
}

const MonitoringScreen: React.FC<MonitoringScreenProps> = ({
  sensorData,
  connected,
}) => {
  const insets = useSafeAreaInsets();
  const getSensorStatus = (value: number): 'normal' | 'warning' | 'error' => {
    if (value < 0 || value > 100) return 'error';
    if (value > 80) return 'warning';
    return 'normal';
  };

  const getMotorStatus = (rpm: number): 'normal' | 'warning' | 'error' => {
    if (rpm < 0) return 'error';
    if (rpm === 0) return 'warning';
    if (rpm > 5000) return 'error';
    if (rpm > 4000) return 'warning';
    return 'normal';
  };

  const getTemperatureStatus = (temp: number): 'normal' | 'warning' | 'critical' => {
    if (temp < 0 || temp > 60) return 'critical';
    if (temp > 45) return 'critical';
    if (temp > 35) return 'warning';
    return 'normal';
  };

  const getSensorHealthStatus = (): { status: 'normal' | 'warning' | 'error'; message: string } => {
    if (!connected) {
      return { status: 'error', message: 'No connection to FrostR Vest' };
    }
    
    if (!sensorData.sensorOk) {
      return { status: 'error', message: 'Sensor voltage error detected' };
    }

    // Check if any sensor has extreme values
    const sensors = [
      sensorData.evaporatorPressure,
      sensorData.compressorPressure,
      sensorData.condenserPressure,
      sensorData.expansionPressure,
    ];

    const errorCount = sensors.filter(sensor => getSensorStatus(sensor) === 'error').length;
    const warningCount = sensors.filter(sensor => getSensorStatus(sensor) === 'warning').length;

    if (errorCount > 0) {
      return { status: 'error', message: `${errorCount} sensor(s) in error state` };
    }

    if (warningCount > 0) {
      return { status: 'warning', message: `${warningCount} sensor(s) in warning range` };
    }

    return { status: 'normal', message: 'All sensors operating normally' };
  };

  const sensorHealth = getSensorHealthStatus();

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      <SafeAreaView style={[styles.container, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>System Monitoring</Text>
        <Text style={styles.subtitle}>Real-time Sensor Data & Analytics</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Connection & Health Status */}
        <View style={styles.healthSection}>
          <Text style={styles.sectionTitle}>Sensor Health</Text>
          <View style={[styles.healthCard, styles[`${sensorHealth.status}Card`]]}>
            <View style={styles.healthHeader}>
              <View style={[styles.healthIndicator, styles[`${sensorHealth.status}Indicator`]]} />
              <Text style={styles.healthTitle}>
                {connected ? 'Connected' : 'Disconnected'}
              </Text>
            </View>
            <Text style={styles.healthMessage}>{sensorHealth.message}</Text>
            {connected && (
              <Text style={styles.healthTimestamp}>
                Last updated: {new Date(sensorData.timestamp).toLocaleTimeString()}
              </Text>
            )}
          </View>
        </View>

        {/* Power Management & Motor Performance - Side by Side */}
        <View style={styles.compactSection}>
          <Text style={styles.sectionTitle}>Performance Overview</Text>
          <View style={[
            styles.compactContainer, 
            isSmallScreen() ? styles.verticalStack : styles.horizontalStack
          ]}>
            <View style={[
              styles.compactCard,
              isSmallScreen() ? styles.fullWidth : styles.halfWidth
            ]}>
              <CompactBatteryCard batteryPercentage={sensorData.battery || 0} />
            </View>
            <View style={[
              styles.compactCard,
              isSmallScreen() ? styles.fullWidth : styles.halfWidth
            ]}>
              <CompactMotorCard motorRPM={sensorData.motorRPM || 0} />
            </View>
          </View>
        </View>

        {/* Pressure Sensors Grid */}
        <View style={styles.sensorsSection}>
          <Text style={styles.sectionTitle}>Pressure Sensors</Text>
          <View style={[
            styles.sensorGrid,
            isSmallScreen() ? styles.singleColumnGrid : styles.multiColumnGrid
          ]}>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <SensorCard
                title="Jacket Pressure"
                value={sensorData.evaporatorPressure}
                unit="bars"
                status={getSensorStatus(sensorData.evaporatorPressure)}
              />
            </View>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <SensorCard
                title="Motor Pressure"
                value={sensorData.compressorPressure}
                unit="bars"
                status={getSensorStatus(sensorData.compressorPressure)}
              />
            </View>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <SensorCard
                title="Box Pressure"
                value={sensorData.condenserPressure}
                unit="bars"
                status={getSensorStatus(sensorData.condenserPressure)}
              />
            </View>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <SensorCard
                title="TXV Pressure"
                value={sensorData.expansionPressure}
                unit="bars"
                status={getSensorStatus(sensorData.expansionPressure)}
              />
            </View>
          </View>
        </View>

        {/* Temperature Sensors Grid */}
        <View style={styles.sensorsSection}>
          <Text style={styles.sectionTitle}>Temperature Sensors</Text>
          <View style={[
            styles.sensorGrid,
            isSmallScreen() ? styles.singleColumnGrid : styles.multiColumnGrid
          ]}>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <TemperatureCard
                title="Jacket Temperature"
                value={sensorData.temp1 || 0}
              />
            </View>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <TemperatureCard
                title="Motor Temperature"
                value={sensorData.temp2 || 0}
              />
            </View>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <TemperatureCard
                title="Box Temperature"
                value={sensorData.temp3 || 0}
              />
            </View>
            <View style={isSmallScreen() ? styles.fullWidthSensor : styles.halfWidthSensor}>
              <TemperatureCard
                title="TXV Temperature"
                value={sensorData.temp4 || 0}
              />
            </View>
          </View>
        </View>

      </ScrollView>
    </SafeAreaView>
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1E1E1E',
  },
  header: {
    backgroundColor: '#2C2C2C',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#333333',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#B0B0B0',
    textAlign: 'center',
    marginTop: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  healthSection: {
    marginBottom: 24,
  },
  rpmSection: {
    marginBottom: 24,
  },
  sensorsSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  healthCard: {
    borderRadius: 8,
    padding: 16,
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
  errorCard: {
    backgroundColor: '#2C2C2C',
    borderLeftColor: '#F44336',
  },
  healthHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  healthIndicator: {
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
  errorIndicator: {
    backgroundColor: '#F44336',
  },
  healthTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  healthMessage: {
    fontSize: 14,
    color: '#FFFFFF',
    marginBottom: 4,
  },
  healthTimestamp: {
    fontSize: 11,
    color: '#888888',
    fontStyle: 'italic',
  },
  rpmCard: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  rpmLabel: {
    fontSize: 16,
    color: '#B0B0B0',
    marginBottom: 8,
  },
  rpmValue: {
    fontSize: 48,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  rpmUnit: {
    fontSize: 16,
    color: '#B0B0B0',
    marginBottom: 16,
  },
  rpmStatusBar: {
    width: '100%',
    height: 8,
    backgroundColor: '#444444',
    borderRadius: 4,
    marginBottom: 12,
    overflow: 'hidden',
  },
  rpmStatusFill: {
    height: '100%',
    borderRadius: 4,
  },
  rpmStatus: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '500',
  },
  sensorGrid: {
    // Sensors will stack vertically for better mobile display
  },
  singleColumnGrid: {
    flexDirection: 'column',
  },
  multiColumnGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  fullWidthSensor: {
    width: '100%',
    marginBottom: 8,
  },
  halfWidthSensor: {
    width: '48%',
    marginBottom: 8,
  },
  compactSection: {
    marginBottom: 24,
  },
  compactContainer: {
    marginBottom: 8,
  },
  horizontalStack: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  verticalStack: {
    flexDirection: 'column',
  },
  compactCard: {
    marginBottom: 8,
  },
  halfWidth: {
    width: '48%',
  },
  fullWidth: {
    width: '100%',
  },
});

export default MonitoringScreen;