import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  Alert 
} from 'react-native';
import BLEService, { SensorData, DiscoveredDevice } from '../services/BLEService';
import SensorCard from '../components/SensorCard';
import ControlButton from '../components/ControlButton';
import ConnectionStatus from '../components/ConnectionStatus';
import DeviceSelectionModal from '../components/DeviceSelectionModal';

interface DashboardScreenProps {
  sensorData: SensorData;
  connected: boolean;
  scanning: boolean;
  systemRunning: boolean;
  discoveredDevices: DiscoveredDevice[];
  showDeviceModal: boolean;
  selectedDeviceId: string | null;
  connectedDeviceName: string;
  onConnect: () => void;
  onDisconnect: () => void;
  onStartSystem: () => void;
  onStopSystem: () => void;
  onDeviceSelect: (deviceId: string) => void;
  onScanAgain: () => void;
  onCloseDeviceModal: () => void;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({
  sensorData,
  connected,
  scanning,
  systemRunning,
  discoveredDevices,
  showDeviceModal,
  selectedDeviceId,
  connectedDeviceName,
  onConnect,
  onDisconnect,
  onStartSystem,
  onStopSystem,
  onDeviceSelect,
  onScanAgain,
  onCloseDeviceModal,
}) => {
  const handleSystemToggle = async () => {
    if (!connected) {
      Alert.alert('Not Connected', 'Please connect to ESP32 device first');
      return;
    }

    try {
      if (systemRunning) {
        await onStopSystem();
      } else {
        await onStartSystem();
      }
    } catch (error) {
      Alert.alert('Command Error', `Failed to ${systemRunning ? 'stop' : 'start'} system`);
    }
  };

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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>ZeroHeat Control</Text>
        <Text style={styles.subtitle}>Powered by Boriif Technologies LLC</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ConnectionStatus
          connected={connected}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          scanning={scanning}
          deviceName={connectedDeviceName}
        />

        <View style={styles.controlSection}>
          <Text style={styles.sectionTitle}>Manual Control</Text>
          <View style={styles.controlContainer}>
            <ControlButton
              title={systemRunning ? "STOP SYSTEM" : "START SYSTEM"}
              onPress={handleSystemToggle}
              disabled={!connected}
            />
          </View>
        </View>

        <View style={styles.sensorSection}>
          <Text style={styles.sectionTitle}>System Monitoring</Text>
          <View style={styles.sensorGrid}>
            <SensorCard
              title="Motor RPM"
              value={sensorData.motorRPM}
              unit="RPM"
              status={getMotorStatus(sensorData.motorRPM)}
            />
            <SensorCard
              title="Jacket Pressure (Pin 36)"
              value={sensorData.evaporatorPressure}
              unit="bars"
              status={getSensorStatus(sensorData.evaporatorPressure)}
            />
            <SensorCard
              title="Motor Pressure (Pin 39)"
              value={sensorData.compressorPressure}
              unit="bars"
              status={getSensorStatus(sensorData.compressorPressure)}
            />
            <SensorCard
              title="Box Pressure (Pin 34)"
              value={sensorData.condenserPressure}
              unit="bars"
              status={getSensorStatus(sensorData.condenserPressure)}
            />
            <SensorCard
              title="TXV Pressure (Pin 35)"
              value={sensorData.expansionPressure}
              unit="bars"
              status={getSensorStatus(sensorData.expansionPressure)}
            />
          </View>
        </View>
      </ScrollView>

      <DeviceSelectionModal
        visible={showDeviceModal}
        onClose={onCloseDeviceModal}
        onDeviceSelect={onDeviceSelect}
        onScanAgain={onScanAgain}
        devices={discoveredDevices}
        scanning={scanning}
      />
    </SafeAreaView>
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
  controlSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  controlContainer: {
    alignItems: 'center',
    paddingVertical: 16,
  },
  sensorSection: {
    marginBottom: 24,
  },
  sensorGrid: {
    // Sensors will stack vertically for better mobile display
  },
});

export default DashboardScreen;