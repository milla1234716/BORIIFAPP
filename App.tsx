import React, { useState, useEffect, useRef } from 'react';
import { StatusBar, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import BLEService, {
  SensorData,
  DebugMessage,
  DiscoveredDevice,
} from './src/services/BLEService';
import TabNavigator from './src/navigation/TabNavigator';

// Firebase (RN Firebase v22+ modular)
import { getApp } from '@react-native-firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  serverTimestamp,
} from '@react-native-firebase/firestore';

const db = getFirestore(getApp());

// Helper: ISO timestamp for unique, readable doc IDs
const isoNow = () => new Date().toISOString();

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
    temp1: 0,
    temp2: 0,
    temp3: 0,
    temp4: 0,
    battery: 0,
    systemState: 'unknown',
    systemStarted: false,
    systemComplete: false,
    steps: {
      electromagnet: false,
      valve: false,
      pressures: false,
      pwm: false,
    },
    valvePosition: 0,
    sensorOk: false,
    condenserFanOn: false,
    alarmMessage: '',
    isShuttingDown: false,
  });
  const [debugMessages, setDebugMessages] = useState<DebugMessage[]>([]);
  const [discoveredDevices, setDiscoveredDevices] = useState<DiscoveredDevice[]>([]);
  const [showDeviceModal, setShowDeviceModal] = useState(false);
  const [selectedDeviceId, setSelectedDeviceId] = useState<string | null>(null);
  const [connectedDeviceName, setConnectedDeviceName] = useState<string>('Unknown');

  const [buttonState, setButtonState] = useState<'start' | 'debounce' | 'stop'>('start');
  const [debounceEndTime, setDebounceEndTime] = useState<number>(0);
  const [remainingTime, setRemainingTime] = useState<number>(0);

  // 👇 keep latest device name without re-running effects
  const deviceNameRef = useRef<string>('Unknown');

  // Register BLE listeners ONCE; don't depend on device state here
  useEffect(() => {
    // Sensor data stream → update UI + write to Firestore
    BLEService.setOnSensorDataReceived(async (data: SensorData) => {
      setSensorData(data);

      const name = deviceNameRef.current;
      if (!name || name === 'Unknown') {
        // Not yet connected / no name known; skip write
        return;
      }

      try {
        const deviceCollection = collection(db, name);
        const docId = isoNow(); // e.g. 2025-09-28T15:04:05.123Z
        await setDoc(doc(deviceCollection, docId), {
          ...data,
          createdAt: serverTimestamp(),
        });
        console.log(`✅ Firestore write → [${name}] ${docId}`);
      } catch (err) {
        console.error('🔥 Firestore write error:', err);
      }
    });

    // Debug messages from BLE
    BLEService.setOnDebugMessage((message: DebugMessage) => {
      setDebugMessages(prev => [...prev, message]);
    });

    // Connection state changes
    BLEService.setOnConnectionStateChange((isConnected: boolean) => {
      setConnected(isConnected);
      setScanning(false);
      if (isConnected) {
        const name = BLEService.getConnectedDeviceName();
        deviceNameRef.current = name || 'Unknown';
        setConnectedDeviceName(deviceNameRef.current);
      } else {
        deviceNameRef.current = 'Unknown';
        setConnectedDeviceName('Unknown');
        setSelectedDeviceId(null);
        setSystemRunning(false);
      }
    });

    // Cleanup only on unmount
    return () => {
      BLEService.disconnect();
    };
  }, []);

  // Debounce timer
  useEffect(() => {
    let interval: NodeJS.Timeout | undefined;
    if (buttonState === 'debounce' && debounceEndTime > 0) {
      interval = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.ceil((debounceEndTime - now) / 1000));
        setRemainingTime(remaining);
        if (remaining <= 0) {
          setButtonState(systemRunning ? 'stop' : 'start');
          setDebounceEndTime(0);
        }
      }, 1000);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [buttonState, debounceEndTime, systemRunning]);

  // === UI handlers ===
  const handleConnect = async () => {
    try {
      setScanning(true);
      const devices = await BLEService.startScan();
      setDiscoveredDevices(devices);
      setScanning(false);
      setShowDeviceModal(true);
    } catch (err) {
      Alert.alert('Scan Error', 'Failed to scan for FrostR devices');
      setScanning(false);
    }
  };

  const handleScanAgain = async () => {
    try {
      setScanning(true);
      const devices = await BLEService.startScan();
      setDiscoveredDevices(devices);
      setScanning(false);
    } catch (err) {
      Alert.alert('Scan Error', 'Failed to scan for FrostR devices');
      setScanning(false);
    }
  };

  const handleDeviceSelect = async (deviceId: string) => {
    setSelectedDeviceId(deviceId);
    setShowDeviceModal(false);
    try {
      await BLEService.connectToSpecificDevice(deviceId);
    } catch (err) {
      Alert.alert('Connection Error', 'Failed to connect to selected device');
      setSelectedDeviceId(null);
    }
  };

  const handleDisconnect = async () => {
    await BLEService.disconnect();
  };

  const clearDebugMessages = () => setDebugMessages([]);

  const handleStartSystem = async () => {
    if (buttonState !== 'start') return;
    try {
      await BLEService.sendButtonPress();
      setSystemRunning(true);
      const endTime = Date.now() + 10 * 60 * 1000;
      setDebounceEndTime(endTime);
      setButtonState('debounce');
      console.log('✅ System started');
    } catch (err) {
      console.error('Failed to start system:', err);
    }
  };

  const handleStopSystem = async () => {
    if (buttonState !== 'stop') return;
    try {
      await BLEService.sendStopCommand();
      setSystemRunning(false);
      const endTime = Date.now() + 2 * 60 * 1000;
      setDebounceEndTime(endTime);
      setButtonState('debounce');
      console.log('✅ System stopped');
    } catch (err) {
      console.error('Failed to stop system:', err);
    }
  };

  // === Render ===
  return (
    <SafeAreaProvider>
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
          buttonState={buttonState}
          remainingTime={remainingTime}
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
    </SafeAreaProvider>
  );
};

export default App;
