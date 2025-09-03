import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  ActivityIndicator,
} from 'react-native';
import { DiscoveredDevice } from '../services/BLEService';

interface DeviceSelectionModalProps {
  visible: boolean;
  onClose: () => void;
  onDeviceSelect: (deviceId: string) => void;
  onScanAgain: () => void;
  devices: DiscoveredDevice[];
  scanning: boolean;
}

const DeviceSelectionModal: React.FC<DeviceSelectionModalProps> = ({
  visible,
  onClose,
  onDeviceSelect,
  onScanAgain,
  devices,
  scanning
}) => {
  const getSignalStrength = (rssi: number): string => {
    if (rssi > -50) return 'Excellent';
    if (rssi > -70) return 'Good';
    if (rssi > -85) return 'Fair';
    return 'Weak';
  };

  const getSignalColor = (rssi: number): string => {
    if (rssi > -50) return '#4CAF50';
    if (rssi > -70) return '#8BC34A';
    if (rssi > -85) return '#FF9800';
    return '#F44336';
  };

  const renderDeviceItem = ({ item }: { item: DiscoveredDevice }) => (
    <TouchableOpacity
      style={styles.deviceItem}
      onPress={() => onDeviceSelect(item.id)}
    >
      <View style={styles.deviceInfo}>
        <Text style={styles.deviceName}>{item.name}</Text>
        <Text style={styles.deviceId}>ID: {item.id.substring(0, 8)}...</Text>
      </View>
      <View style={styles.signalInfo}>
        <Text style={[styles.signalStrength, { color: getSignalColor(item.rssi) }]}>
          {getSignalStrength(item.rssi)}
        </Text>
        <Text style={styles.rssi}>{item.rssi} dBm</Text>
      </View>
      <TouchableOpacity
        style={styles.connectButton}
        onPress={() => onDeviceSelect(item.id)}
      >
        <Text style={styles.connectButtonText}>Connect</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <View style={styles.modalContent}>
          <View style={styles.header}>
            <Text style={styles.title}>Select FrostR Vest</Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={styles.closeButtonText}>✕</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.body}>
            {scanning ? (
              <View style={styles.scanningContainer}>
                <ActivityIndicator size="large" color="#FF6B35" />
                <Text style={styles.scanningText}>Scanning for FrostR Vest devices...</Text>
              </View>
            ) : (
              <>
                <View style={styles.deviceCount}>
                  <Text style={styles.deviceCountText}>
                    {devices.length} FrostR Vest device(s) found
                  </Text>
                </View>

                {devices.length === 0 ? (
                  <View style={styles.noDevicesContainer}>
                    <Text style={styles.noDevicesText}>
                      No FrostR Vest devices found nearby
                    </Text>
                    <Text style={styles.noDevicesSubtext}>
                      Make sure your FrostR Vest is powered on and broadcasting
                    </Text>
                  </View>
                ) : (
                  <FlatList
                    data={devices}
                    renderItem={renderDeviceItem}
                    keyExtractor={(item) => item.id}
                    style={styles.deviceList}
                    showsVerticalScrollIndicator={false}
                  />
                )}
              </>
            )}
          </View>

          <View style={styles.footer}>
            <TouchableOpacity
              style={styles.scanButton}
              onPress={onScanAgain}
              disabled={scanning}
            >
              <Text style={styles.scanButtonText}>
                {scanning ? 'Scanning...' : 'Scan Again'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.cancelButton} onPress={onClose}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#2C2C2C',
    borderRadius: 12,
    margin: 20,
    maxHeight: '80%',
    width: '90%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#444444',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 18,
    color: '#FFFFFF',
  },
  body: {
    padding: 20,
    minHeight: 200,
  },
  scanningContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  scanningText: {
    color: '#FFFFFF',
    fontSize: 16,
    marginTop: 16,
  },
  deviceCount: {
    marginBottom: 16,
  },
  deviceCountText: {
    color: '#B0B0B0',
    fontSize: 14,
  },
  noDevicesContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 40,
  },
  noDevicesText: {
    color: '#FFFFFF',
    fontSize: 16,
    textAlign: 'center',
    marginBottom: 8,
  },
  noDevicesSubtext: {
    color: '#B0B0B0',
    fontSize: 14,
    textAlign: 'center',
  },
  deviceList: {
    maxHeight: 300,
  },
  deviceItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1E1E1E',
    padding: 16,
    marginBottom: 8,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: '#FF6B35',
  },
  deviceInfo: {
    flex: 1,
  },
  deviceName: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  deviceId: {
    color: '#B0B0B0',
    fontSize: 12,
  },
  signalInfo: {
    alignItems: 'flex-end',
    marginRight: 16,
  },
  signalStrength: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  rssi: {
    color: '#B0B0B0',
    fontSize: 12,
  },
  connectButton: {
    backgroundColor: '#FF6B35',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
  },
  connectButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    borderTopWidth: 1,
    borderTopColor: '#444444',
  },
  scanButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 1,
    marginRight: 8,
  },
  scanButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  cancelButton: {
    backgroundColor: '#666666',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 6,
    flex: 1,
    marginLeft: 8,
  },
  cancelButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});

export default DeviceSelectionModal;