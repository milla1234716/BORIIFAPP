import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DashboardScreen from '../screens/DashboardScreen';
import ControlScreen from '../screens/ControlScreen';
import MonitoringScreen from '../screens/MonitoringScreen';
import LogsScreen from '../screens/LogsScreen';
import { SensorData, DebugMessage, DiscoveredDevice } from '../services/BLEService';

const Tab = createBottomTabNavigator();

interface TabNavigatorProps {
  sensorData: SensorData;
  debugMessages: DebugMessage[];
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
  onClearDebugMessages: () => void;
}

const TabNavigator: React.FC<TabNavigatorProps> = ({
  sensorData,
  debugMessages,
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
  onClearDebugMessages,
}) => {
  const insets = useSafeAreaInsets();
  const getTabIcon = (name: string, focused: boolean) => {
    const color = focused ? '#FF6B35' : '#888888';
    switch (name) {
      case 'Dashboard':
        return <Text style={{ color, fontSize: 20 }}>📊</Text>;
      case 'Control':
        return <Text style={{ color, fontSize: 20 }}>🎮</Text>;
      case 'Monitoring':
        return <Text style={{ color, fontSize: 20 }}>📈</Text>;
      case 'Logs':
        return <Text style={{ color, fontSize: 20 }}>📋</Text>;
      default:
        return null;
    }
  };

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused }) => getTabIcon(route.name, focused),
        tabBarActiveTintColor: '#FF6B35',
        tabBarInactiveTintColor: '#888888',
        tabBarStyle: {
          backgroundColor: '#2C2C2C',
          borderTopColor: '#333333',
          borderTopWidth: 1,
          paddingBottom: insets.bottom,
          height: 60 + insets.bottom,
        },
        headerShown: false,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        options={{}}
      >
        {() => (
          <DashboardScreen
            sensorData={sensorData}
            connected={connected}
            scanning={scanning}
            discoveredDevices={discoveredDevices}
            showDeviceModal={showDeviceModal}
            selectedDeviceId={selectedDeviceId}
            connectedDeviceName={connectedDeviceName}
            onConnect={onConnect}
            onDisconnect={onDisconnect}
            onDeviceSelect={onDeviceSelect}
            onScanAgain={onScanAgain}
            onCloseDeviceModal={onCloseDeviceModal}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Control"
        options={{}}
      >
        {() => (
          <ControlScreen
            sensorData={sensorData}
            connected={connected}
            scanning={scanning}
            systemRunning={systemRunning}
            discoveredDevices={discoveredDevices}
            showDeviceModal={showDeviceModal}
            selectedDeviceId={selectedDeviceId}
            connectedDeviceName={connectedDeviceName}
            buttonState={buttonState}
            remainingTime={remainingTime}
            onConnect={onConnect}
            onDisconnect={onDisconnect}
            onStartSystem={onStartSystem}
            onStopSystem={onStopSystem}
            onDeviceSelect={onDeviceSelect}
            onScanAgain={onScanAgain}
            onCloseDeviceModal={onCloseDeviceModal}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Monitoring"
        options={{}}
      >
        {() => (
          <MonitoringScreen
            sensorData={sensorData}
            connected={connected}
          />
        )}
      </Tab.Screen>
      <Tab.Screen
        name="Logs"
        options={{
          tabBarBadge: debugMessages.filter(msg => msg.type === 'error').length > 0 
            ? debugMessages.filter(msg => msg.type === 'error').length 
            : undefined,
          tabBarBadgeStyle: {
            backgroundColor: '#F44336',
            color: '#FFFFFF',
            fontSize: 10,
          },
        }}
      >
        {() => (
          <LogsScreen
            messages={debugMessages}
            sensorData={sensorData}
            onClear={onClearDebugMessages}
          />
        )}
      </Tab.Screen>
    </Tab.Navigator>
  );
};

export default TabNavigator;