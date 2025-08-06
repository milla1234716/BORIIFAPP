import React, { useState, useEffect } from 'react';
import { StatusBar } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import BLEService, { SensorData, DebugMessage, DiscoveredDevice } from './src/services/BLEService';
import TabNavigator from './src/navigation/TabNavigator';

const App = () => {
  const [connected, setConnected] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [systemRunning, setSystemRunning] = useState(false);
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
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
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
      } else {
        setConnectedDeviceName('');
        setSelectedDeviceId(null);
        setSystemRunning(false); // Reset system state when disconnected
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
    } catch (error) {
      Alert.alert('Connection Error', 'Failed to connect to selected device');
      setSelectedDeviceId(null);
    }
  };


  const handleDisconnect = async () => {
    await BLEService.disconnect();
  };


  const clearDebugMessages = () => {
    setDebugMessages([]);
  };

  const handleStartSystem = async () => {
    try {
      await BLEService.sendButtonPress();
      setSystemRunning(true);
    } catch (error) {
      console.error('Failed to start system:', error);
    }
  };

  const handleStopSystem = async () => {
    try {
      await BLEService.sendStopCommand();
      setSystemRunning(false);
    } catch (error) {
      console.error('Failed to stop system:', error);
    }
  };


  return (
    <NavigationContainer>
      <StatusBar barStyle="light-content" backgroundColor="#1E1E1E" />
      <TabNavigator
        sensorData={sensorData}
        debugMessages={debugMessages}
        connected={connected}
        scanning={scanning}
        systemRunning={systemRunning}
        discoveredDevices={discoveredDevices}
        showDeviceModal={showDeviceModal}
        selectedDeviceId={selectedDeviceId}
        connectedDeviceName={connectedDeviceName}
        onConnect={handleConnect}
        onDisconnect={handleDisconnect}
        onStartSystem={handleStartSystem}
        onStopSystem={handleStopSystem}
        onDeviceSelect={handleDeviceSelect}
        onScanAgain={handleScanAgain}
        onCloseDeviceModal={() => setShowDeviceModal(false)}
        onClearDebugMessages={clearDebugMessages}
      />
    </NavigationContainer>
  );
};


export default App;
