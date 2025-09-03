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
import type {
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
  selectedDeviceId: string | null;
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
  selectedDeviceId,
  connectedDeviceName,
  onConnect,
  onDisconnect,
  onDeviceSelect,
  onScanAgain,
  onCloseDeviceModal,
}) => {
  const insets = useSafeAreaInsets();

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor={COLORS.background} />
      <SafeAreaView style={[styles.container, { paddingTop: insets.top + SPACING.md }]}>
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
            systemState={(sensorData as any).systemState || 'unknown'}
            systemStarted={(sensorData as any).systemStarted || false}
            systemComplete={(sensorData as any).systemComplete || false}
            isShuttingDown={(sensorData as any).isShuttingDown || false}
          />
          <SystemControlsCard
            steps={(sensorData as any).steps || {electromagnet: false, valve: false, pressures: false, pwm: false}}
            valvePosition={(sensorData as any).valvePosition || 0}
            sensorOk={(sensorData as any).sensorOk || false}
            condenserFanOn={(sensorData as any).condenserFanOn || false}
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
    </>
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
