import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface ConnectionStatusProps {
  connected: boolean;
  authenticated: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  scanning: boolean;
  deviceName?: string;
}

const ConnectionStatus: React.FC<ConnectionStatusProps> = ({
  connected,
  authenticated,
  onConnect,
  onDisconnect,
  scanning,
  deviceName
}) => {
  const getStatusColor = () => {
    if (scanning) return '#FF9800';
    if (connected && authenticated) return '#4CAF50';
    if (connected && !authenticated) return '#FF9800';
    return '#F44336';
  };

  const getStatusText = () => {
    if (scanning) return 'Scanning...';
    if (connected && authenticated) return 'Connected & Authenticated';
    if (connected && !authenticated) return 'Connected (Not Authenticated)';
    return 'Disconnected';
  };

  return (
    <View style={styles.container}>
      <View style={styles.statusContainer}>
        <View style={[styles.indicator, { backgroundColor: getStatusColor() }]} />
        <View style={styles.statusInfo}>
          <Text style={styles.statusText}>{getStatusText()}</Text>
          {connected && deviceName && (
            <Text style={styles.deviceName}>{deviceName}</Text>
          )}
        </View>
      </View>
      
      <TouchableOpacity
        style={[
          styles.button,
          connected ? styles.disconnectButton : styles.connectButton
        ]}
        onPress={connected ? onDisconnect : onConnect}
        disabled={scanning}
      >
        <Text style={styles.buttonText}>
          {scanning ? 'Scanning...' : connected ? 'Disconnect' : 'Connect'}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#2C2C2C',
    padding: 16,
    borderRadius: 8,
    marginBottom: 16,
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  indicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  statusInfo: {
    flex: 1,
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  deviceName: {
    color: '#B0B0B0',
    fontSize: 12,
    marginTop: 2,
  },
  button: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    minWidth: 80,
    alignItems: 'center',
  },
  connectButton: {
    backgroundColor: '#4CAF50',
  },
  disconnectButton: {
    backgroundColor: '#F44336',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default ConnectionStatus;