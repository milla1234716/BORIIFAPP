import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import {
  SensorData,
  DiscoveredDevice,
} from '../services/BLEService';
import ConnectionStatus from '../components/ConnectionStatus';
import DeviceSelectionModal from '../components/DeviceSelectionModal';
import SystemStatusCard from '../components/SystemStatusCard';
import SystemControlsCard from '../components/SystemControlsCard';
import BrandedHeader from '../components/BrandedHeader';
import { COLORS, SPACING, RESPONSIVE_STYLES } from '../constants/theme';

interface DashboardScreenProps {
  sensorData: SensorData;
  connected: boolean;
  scanning: boolean;
  discoveredDevices: DiscoveredDevice[];
  showDeviceModal: boolean;
  connectedDeviceName: string;
  onConnect: () => void;
  onDisconnect: () => void;
  onDeviceSelect: (deviceId: string) => void;
  onScanAgain: () => void;
  onCloseDeviceModal: () => void;
}

const DashboardScreen: React.FC<DashboardScreenProps> = ({
  sensorData,
  connected,
  scanning,
  discoveredDevices,
  showDeviceModal,
  connectedDeviceName,
  onConnect,
  onDisconnect,
  onDeviceSelect,
  onScanAgain,
  onCloseDeviceModal,
}) => {

  return (
    <SafeAreaView style={styles.container}>
      <BrandedHeader 
        title="FrostR Dashboard"
        subtitle="Powered by Boriif Tech LLC"
      />

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ConnectionStatus
          connected={connected}
          onConnect={onConnect}
          onDisconnect={onDisconnect}
          scanning={scanning}
          deviceName={connectedDeviceName}
        />

        {/* System Status Section */}
        <View style={styles.systemStatusSection}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          <SystemStatusCard
            systemState={sensorData.systemState}
            systemStarted={sensorData.systemStarted}
            systemComplete={sensorData.systemComplete}
            isShuttingDown={sensorData.isShuttingDown}
          />
          <SystemControlsCard
            steps={sensorData.steps}
            valvePosition={sensorData.valvePosition}
            sensorOk={sensorData.sensorOk}
            condenserFanOn={sensorData.condenserFanOn}
          />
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
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
    ...RESPONSIVE_STYLES.container,
  },
  systemStatusSection: {
    marginBottom: SPACING['2xl'],
  },
  sectionTitle: {
    fontSize: RESPONSIVE_STYLES.text.title.fontSize,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
});

export default DashboardScreen;
