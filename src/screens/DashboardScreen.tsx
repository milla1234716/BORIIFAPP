import React, { useEffect } from 'react';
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
import AlarmCard from '../components/AlarmCard';
import BrandedHeader from '../components/BrandedHeader';
import { COLORS, SPACING, RESPONSIVE_STYLES } from '../constants/theme';
import { isSmallScreen } from '../utils/responsive';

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

        {/* Compact Battery Status */}
        <View style={styles.batteryStatusBar}>
          <View style={styles.batteryStatusContent}>
            <Text style={styles.batteryLabel}>Battery</Text>
            <View style={styles.batteryValueContainer}>
              <Text style={[
                styles.batteryValue,
                { color: (sensorData.battery || 0) > 40 ? '#4CAF50' : (sensorData.battery || 0) > 20 ? '#FF9800' : '#F44336' }
              ]}>
                {(sensorData.battery || 0).toFixed(0)}%
              </Text>
              <View style={[
                styles.batteryIndicator,
                { backgroundColor: (sensorData.battery || 0) > 40 ? '#4CAF50' : (sensorData.battery || 0) > 20 ? '#FF9800' : '#F44336' }
              ]} />
            </View>
          </View>
        </View>

        {/* Prominent Alarm Section */}
        <View style={styles.alarmSection}>
          <AlarmCard
            alarmMessage={(sensorData as any).alarmMessage || ''}
            isShuttingDown={(sensorData as any).isShuttingDown || false}
            onAlarmStateChange={(isActive, severity) => {
              // Could be used for parent component notifications
            }}
          />
        </View>

        {/* Condensed System Overview */}
        <View style={styles.systemOverviewSection}>
          <Text style={styles.sectionTitle}>System Overview</Text>
          <View style={[
            styles.systemCardsContainer,
            isSmallScreen() ? styles.verticalSystemCards : styles.horizontalSystemCards
          ]}>
            <View style={[
              styles.systemCardWrapper,
              isSmallScreen() ? styles.fullWidthCard : styles.halfWidthCard
            ]}>
              <SystemStatusCard
                systemState={(sensorData as any).systemState || 'unknown'}
                systemStarted={(sensorData as any).systemStarted || false}
                systemComplete={(sensorData as any).systemComplete || false}
                isShuttingDown={(sensorData as any).isShuttingDown || false}
              />
            </View>
            <View style={[
              styles.systemCardWrapper,
              isSmallScreen() ? styles.fullWidthCard : styles.halfWidthCard
            ]}>
              <SystemControlsCard
                steps={(sensorData as any).steps || {electromagnet: false, valve: false, pressures: false, pwm: false}}
                valvePosition={(sensorData as any).valvePosition || 0}
                sensorOk={(sensorData as any).sensorOk || false}
                condenserFanOn={(sensorData as any).condenserFanOn || false}
              />
            </View>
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
  sectionTitle: {
    fontSize: RESPONSIVE_STYLES.text.title.fontSize,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.lg,
  },
  batteryStatusBar: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 3,
  },
  batteryStatusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  batteryLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  batteryValueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  batteryValue: {
    fontSize: 18,
    fontWeight: 'bold',
    marginRight: 8,
  },
  batteryIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  alarmSection: {
    marginBottom: 20,
  },
  systemOverviewSection: {
    marginBottom: SPACING['2xl'],
  },
  systemCardsContainer: {
    marginBottom: 8,
  },
  horizontalSystemCards: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  verticalSystemCards: {
    flexDirection: 'column',
  },
  systemCardWrapper: {
    marginBottom: 8,
  },
  halfWidthCard: {
    width: '48%',
  },
  fullWidthCard: {
    width: '100%',
  },
});

export default DashboardScreen;
