import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  SafeAreaView, 
  ScrollView,
  StatusBar,
  Alert 
} from 'react-native';
import BLEService, { SensorData, DebugMessage, DiscoveredDevice } from './src/services/BLEService';
import SensorCard from './src/components/SensorCard';
import ControlButton from './src/components/ControlButton';
import EnhancedDebugPanel from './src/components/EnhancedDebugPanel';
import ConnectionStatus from './src/components/ConnectionStatus';
import DeviceSelectionModal from './src/components/DeviceSelectionModal';
import PasscodeModal from './src/components/PasscodeModal';

const App = () => {
  const [connected, setConnected] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [sensorData, setSensorData] = useState<SensorData>({
    evaporatorPressure: 0,
    compressorPressure: 0,
    condenserPressure: 0,
    expansionPressure: 0,
    motorRPM: 0,
    timestamp: 0,
  });
  const [debugMessages, setDebugMessages] = useState<DebugMessage[]>([]);
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [showPasscodeModal, setShowPasscodeModal] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [passcodeLoading, setPasscodeLoading] = useState(false);
  const [connectedDeviceName, setConnectedDeviceName] = useState<string>('');

  useEffect(() => {
    // Set up BLE service callbacks
    BLEService.setOnSensorDataReceived((data: SensorData) => {
      setSensorData(data);
    });

    BLEService.setOnDebugMessage((message: DebugMessage) => {
      setDebugMessages(prev => [...prev, message]);
    });

    BLEService.setOnConnectionStateChange((isConnected: boolean) => {
      setConnected(isConnected);
      setScanning(false);
      if (isConnected) {
        setConnectedDeviceName(BLEService.getConnectedDeviceName());
        setAuthenticated(false); // Reset authentication on new connection
      } else {
        setConnectedDeviceName('');
        setAuthenticated(false);
        setShowPasscodeModal(false);
        setSelectedDeviceId(null);
      }
    });

    return () => {
      BLEService.disconnect();
    };
  }, []);

  const handleConnect = async () => {
    try {
      setScanning(true);
      const devices = await BLEService.startScan();
      setDiscoveredDevices(devices);
      setScanning(false);
      setShowDeviceModal(true);
    } catch (error) {
      Alert.alert('Scan Error', 'Failed to scan for ESP32 devices');
      setScanning(false);
    }
  };

  const handleScanAgain = async () => {
    try {
      setScanning(true);
      const devices = await BLEService.startScan();
      setDiscoveredDevices(devices);
      setScanning(false);
    } catch (error) {
      Alert.alert('Scan Error', 'Failed to scan for ESP32 devices');
      setScanning(false);
    }
  };

  const handleDeviceSelect = async (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    setShowDeviceModal(false);
    
    try {
      await BLEService.connectToSpecificDevice(deviceId);
      // Connection will trigger the callback which shows passcode modal
      setShowPasscodeModal(true);
    } catch (error) {
      Alert.alert('Connection Error', 'Failed to connect to selected device');
      setSelectedDeviceId(null);
    }
  };

  const handlePasscodeSubmit = async (passcode: string) => {
    setPasscodeLoading(true);
    
    try {
      const success = await BLEService.sendPasscode(passcode);
      if (success) {
        // Wait a moment for authentication
        setTimeout(() => {
          setAuthenticated(BLEService.isAuthenticated());
          setPasscodeLoading(false);
          setShowPasscodeModal(false);
        }, 1500);
      } else {
        setPasscodeLoading(false);
        Alert.alert('Authentication Failed', 'Invalid passcode. Please try again.');
      }
    } catch (error) {
      setPasscodeLoading(false);
      Alert.alert('Authentication Error', 'Failed to authenticate with device');
    }
  };

  const handleDisconnect = async () => {
    await BLEService.disconnect();
  };

  const handleButtonPress = async () => {
    if (!connected) {
      Alert.alert('Not Connected', 'Please connect to ESP32 device first');
      return;
    }

    if (!authenticated) {
      Alert.alert('Not Authenticated', 'Please authenticate with the device first');
      return;
    }
    
    try {
      await BLEService.sendButtonPress();
    } catch (error) {
      Alert.alert('Command Error', 'Failed to send button press command');
    }
  };

  const clearDebugMessages = () => {
    setDebugMessages([]);
  };

  const getSensorStatus = (value: number): 'normal' | 'warning' | 'error' => {
    // Simple status logic - you can customize these thresholds
    if (value < 0 || value > 100) return 'error';
    if (value > 80) return 'warning';
    return 'normal';
  };

  const getMotorStatus = (rpm: number): 'normal' | 'warning' | 'error' => {
    // Motor RPM status logic - customize these thresholds for your motor
    if (rpm < 0) return 'error';
    if (rpm === 0) return 'warning'; // Motor stopped
    if (rpm > 5000) return 'error'; // Overspeed
    if (rpm > 4000) return 'warning'; // High speed warning
    return 'normal';
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      
      <View style={styles.header}>
        <Text style={styles.title}>ESP32 Refrigeration Control</Text>
        <Text style={styles.subtitle}>Cooling Jacket Management System</Text>
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        <ConnectionStatus
          connected={connected}
          authenticated={authenticated}
          onConnect={handleConnect}
          onDisconnect={handleDisconnect}
          scanning={scanning}
          deviceName={connectedDeviceName}
        />

        <View style={styles.controlSection}>
          <Text style={styles.sectionTitle}>Manual Control</Text>
          <View style={styles.controlContainer}>
            <ControlButton
              title="START SYSTEM"
              onPress={handleButtonPress}
              disabled={!connected || !authenticated}
            />
          </View>
        </View>

        <View style={styles.sensorSection}>
          <Text style={styles.sectionTitle}>System Monitoring</Text>
          <View style={styles.sensorGrid}>
            {/* Commented out temporarily - Evaporator Pressure (Pin 36)
            <SensorCard
              title="Evaporator Pressure"
              value={sensorData.evaporatorPressure}
              unit="PSI"
              status={getSensorStatus(sensorData.evaporatorPressure)}
            />
            */}
            
            {/* Commented out temporarily - Compressor Pressure (Pin 39)  
            <SensorCard
              title="Compressor Pressure"
              value={sensorData.compressorPressure}
              unit="PSI"
              status={getSensorStatus(sensorData.compressorPressure)}
            />
            */}
            
            <SensorCard
              title="Motor RPM"
              value={sensorData.motorRPM}
              unit="RPM"
              status={getMotorStatus(sensorData.motorRPM)}
            />
            <SensorCard
              title="Condenser Pressure"
              value={sensorData.condenserPressure}
              unit="PSI"
              status={getSensorStatus(sensorData.condenserPressure)}
            />
            <SensorCard
              title="Expansion Valve Pressure"
              value={sensorData.expansionPressure}
              unit="PSI"
              status={getSensorStatus(sensorData.expansionPressure)}
            />
          </View>
        </View>

        <EnhancedDebugPanel
          messages={debugMessages}
          onClear={clearDebugMessages}
        />
      </ScrollView>

      <DeviceSelectionModal
        visible={showDeviceModal}
        onClose={() => setShowDeviceModal(false)}
        onDeviceSelect={handleDeviceSelect}
        onScanAgain={handleScanAgain}
        devices={discoveredDevices}
        scanning={scanning}
      />

      <PasscodeModal
        visible={showPasscodeModal}
        onClose={() => setShowPasscodeModal(false)}
        onSubmit={handlePasscodeSubmit}
        deviceName={connectedDeviceName}
        loading={passcodeLoading}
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

export default App;
