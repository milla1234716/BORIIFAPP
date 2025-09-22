import React, { useState, useEffect } from 'react';
import { StatusBar, Alert } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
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
    // Temperature sensors with default values
    temp1: 0,
    temp2: 0,
    temp3: 0,
    temp4: 0,
    // Battery status with default value
    battery: 0,
    // System status fields with default values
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
  const [connectedDeviceName, setConnectedDeviceName] = useState<string>('');
  
  // Button debouncing state
  const [buttonState, setButtonState] = useState<'start' | 'debounce' | 'stop'>('start');
  const [debounceEndTime, setDebounceEndTime] = useState<number>(0);
  const [remainingTime, setRemainingTime] = useState<number>(0);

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

  // Timer logic for button debouncing
  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (buttonState === 'debounce' && debounceEndTime > 0) {
      interval = setInterval(() => {
        const now = Date.now();
        const remaining = Math.max(0, Math.ceil((debounceEndTime - now) / 1000));
        
        setRemainingTime(remaining);
        
        if (remaining <= 0) {
          // Debounce period ended
          if (systemRunning) {
            setButtonState('stop');
          } else {
            setButtonState('start');
          }
          setDebounceEndTime(0);
        }
      }, 1000);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [buttonState, debounceEndTime, systemRunning]);

  const handleConnect = async () => {
    try {
      setScanning(true);
      const devices = await BLEService.startScan();
      setDiscoveredDevices(devices);
      setScanning(false);
      setShowDeviceModal(true);
    } catch (error) {
      Alert.alert('Scan Error', 'Failed to scan for FrostR Vest devices');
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
      Alert.alert('Scan Error', 'Failed to scan for FrostR Vest devices');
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
    if (buttonState !== 'start') return;
    
    try {
      await BLEService.sendButtonPress();
      setSystemRunning(true);
      
      // Start 10-minute debounce
      const endTime = Date.now() + (10 * 60 * 1000);
      setDebounceEndTime(endTime);
      setButtonState('debounce');
    } catch (error) {
      console.error('Failed to start system:', error);
    }
  };

  const handleStopSystem = async () => {
    if (buttonState !== 'stop') return;
    
    try {
      await BLEService.sendStopCommand();
      setSystemRunning(false);
      
      // Start 2-minute debounce
      const endTime = Date.now() + (2 * 60 * 1000);
      setDebounceEndTime(endTime);
      setButtonState('debounce');
    } catch (error) {
      console.error('Failed to stop system:', error);
    }
  };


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
