import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Alert,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SensorData, DiscoveredDevice } from '../services/BLEService';
import ControlButton from '../components/ControlButton';
import ConnectionStatus from '../components/ConnectionStatus';
import DeviceSelectionModal from '../components/DeviceSelectionModal';

interface ControlScreenProps {
  sensorData: SensorData;
  connected: boolean;
  scanning: boolean;
  systemRunning: boolean;
  discoveredDevices: DiscoveredDevice[];
  showDeviceModal: boolean;
  selectedDeviceId: string | null;
  connectedDeviceName: string;
  buttonState: 'start' | 'debounce' | 'stop';
  remainingTime: number;
  onConnect: () => void;
  onDisconnect: () => void;
  onStartSystem: () => void;
  onStopSystem: () => void;
  onDeviceSelect: (deviceId: string) => void;
  onScanAgain: () => void;
  onCloseDeviceModal: () => void;
}

const ControlScreen: React.FC<ControlScreenProps> = ({
  sensorData,
  connected,
  scanning,
  systemRunning,
  discoveredDevices,
  showDeviceModal,
  selectedDeviceId,
  connectedDeviceName,
  buttonState,
  remainingTime,
  onConnect,
  onDisconnect,
  onStartSystem,
  onStopSystem,
  onDeviceSelect,
  onScanAgain,
  onCloseDeviceModal,
}) => {
  const insets = useSafeAreaInsets();
  const handleSystemToggle = async () => {
    if (!connected) {
      Alert.alert('Not Connected', 'Please connect to FrostR Vest device first');
      return;
    }

    try {
      if (systemRunning) {
        await onStopSystem();
      } else {
        await onStartSystem();
      }
    } catch (error) {
      Alert.alert(
        'Command Error',
        `Failed to ${systemRunning ? 'stop' : 'start'} system`,
      );
    }
  };

  const getSystemStateInfo = () => {
    const { systemState, isShuttingDown } = sensorData;
    
    if (isShuttingDown) {
      return { text: 'System Shutting Down', color: '#F44336' };
    }
    
    switch (systemState) {
      case 'state1':
        return { text: 'Initializing System', color: '#FF9800' };
      case 'state2':
        return { text: 'Starting Up', color: '#2196F3' };
      case 'state3':
        return { text: 'Operational', color: '#4CAF50' };
      case 'state4':
        return { text: 'Running Normally', color: '#4CAF50' };
      case 'shutdown':
        return { text: 'System Shutdown', color: '#F44336' };
      default:
        return { text: 'Status Unknown', color: '#9E9E9E' };
    }
  };

  const systemStateInfo = getSystemStateInfo();

  return (
    <>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      <SafeAreaView style={[styles.container, { paddingTop: insets.top + 12, paddingBottom: insets.bottom + 12 }]}>
      <View style={styles.header}>
        <Text style={styles.title}>System Control</Text>
        <Text style={styles.subtitle}>Manual Operations & Status</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Connection Status - Compact Version */}
        <View style={styles.connectionSection}>
          <ConnectionStatus
            connected={connected}
            onConnect={onConnect}
            onDisconnect={onDisconnect}
            scanning={scanning}
            deviceName={connectedDeviceName}
          />
        </View>


        {/* System State Indicator */}
        <View style={styles.stateSection}>
          <Text style={styles.sectionTitle}>Current State</Text>
          <View style={styles.stateCard}>
            <View style={styles.stateHeader}>
              <View style={[styles.stateIndicator, { backgroundColor: systemStateInfo.color }]} />
              <Text style={styles.stateText}>{systemStateInfo.text}</Text>
            </View>
            <Text style={styles.stateDescription}>
              {sensorData.systemComplete 
                ? 'System initialization complete' 
                : sensorData.systemStarted 
                  ? 'System initialization in progress' 
                  : 'System waiting to start'
              }
            </Text>
          </View>
        </View>

        {/* Manual Control Section */}
        <View style={styles.controlSection}>
          <Text style={styles.sectionTitle}>Manual Control</Text>
          <View style={styles.controlContainer}>
            <View style={styles.systemStatusRow}>
              <Text style={styles.systemStatusLabel}>System Status:</Text>
              <Text style={[
                styles.systemStatusValue,
                { color: systemRunning ? '#4CAF50' : '#F44336' }
              ]}>
                {systemRunning ? 'RUNNING' : 'STOPPED'}
              </Text>
            </View>
            
            <ControlButton
              title={buttonState === 'stop' ? 'STOP SYSTEM' : 'START SYSTEM'}
              onPress={handleSystemToggle}
              disabled={!connected}
              buttonType={buttonState}
              remainingTime={remainingTime}
            />
            
            {!connected && (
              <Text style={styles.disconnectedWarning}>
                ⚠️ Connect to FrostR Vest device to enable controls
              </Text>
            )}
          </View>
        </View>

        {/* Quick System Info */}
        <View style={styles.quickInfoSection}>
          <Text style={styles.sectionTitle}>Quick Info</Text>
          <View style={styles.quickInfoGrid}>
            <View style={styles.quickInfoItem}>
              <Text style={styles.quickInfoLabel}>Motor RPM</Text>
              <Text style={styles.quickInfoValue}>{sensorData.motorRPM}</Text>
            </View>
            <View style={styles.quickInfoItem}>
              <Text style={styles.quickInfoLabel}>Battery</Text>
              <Text style={[
                styles.quickInfoValue,
                { color: (sensorData.battery || 0) > 40 ? '#4CAF50' : (sensorData.battery || 0) > 20 ? '#FF9800' : '#F44336' }
              ]}>
                {(sensorData.battery || 0).toFixed(1)}%
              </Text>
            </View>
            <View style={styles.quickInfoItem}>
              <Text style={styles.quickInfoLabel}>EM</Text>
              <Text style={[
                styles.quickInfoValue,
                { color: (sensorData as any).steps?.electromagnet ? '#4CAF50' : '#FF6B35' }
              ]}>
                {(sensorData as any).steps?.electromagnet ? 'ON' : 'OFF'}
              </Text>
            </View>
            <View style={styles.quickInfoItem}>
              <Text style={styles.quickInfoLabel}>Valve Position</Text>
              <Text style={styles.quickInfoValue}>{sensorData.valvePosition}°</Text>
            </View>
            <View style={styles.quickInfoItem}>
              <Text style={styles.quickInfoLabel}>Fan</Text>
              <Text style={[
                styles.quickInfoValue,
                { color: sensorData.condenserFanOn ? '#4CAF50' : '#FF6B35' }
              ]}>
                {sensorData.condenserFanOn ? 'ON' : 'OFF'}
              </Text>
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
  connectionSection: {
    marginBottom: 24,
  },
  statusSection: {
    marginBottom: 24,
  },
  stateSection: {
    marginBottom: 24,
  },
  controlSection: {
    marginBottom: 24,
  },
  quickInfoSection: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  stateCard: {
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  stateHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  stateIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  stateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  stateDescription: {
    fontSize: 14,
    color: '#B0B0B0',
    marginLeft: 20,
  },
  controlContainer: {
    alignItems: 'center',
    paddingVertical: 16,
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    paddingHorizontal: 20,
  },
  systemStatusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  systemStatusLabel: {
    fontSize: 16,
    color: '#FFFFFF',
    marginRight: 8,
  },
  systemStatusValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  disconnectedWarning: {
    color: '#FF9800',
    fontSize: 12,
    fontStyle: 'italic',
    textAlign: 'center',
    marginTop: 8,
  },
  quickInfoGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  quickInfoItem: {
    width: '48%',
    backgroundColor: '#2C2C2C',
    borderRadius: 8,
    padding: 12,
    marginBottom: 12,
  },
  quickInfoLabel: {
    fontSize: 12,
    color: '#B0B0B0',
    marginBottom: 4,
  },
  quickInfoValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
});

export default ControlScreen;