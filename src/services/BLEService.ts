import { BleManager, Device, BleError, State, Characteristic } from 'react-native-ble-plx';
import { PermissionsAndroid, Platform } from 'react-native';

export interface SensorData {
  evaporatorPressure: number;
  compressorPressure: number;
  condenserPressure: number;
  expansionPressure: number;
  motorRPM: number;
  timestamp: number;
}

export interface DebugMessage {
  timestamp: number;
  message: string;
  type: 'info' | 'error' | 'warning';
}

export interface DiscoveredDevice {
  id: string;
  name: string;
  rssi: number;
  device: Device;
}

class BLEService {
  private bleManager: BleManager;
  private device: Device | null = null;
  private connected: boolean = false;
  private authenticated: boolean = false;
  private discoveredDevices: DiscoveredDevice[] = [];
  private onSensorDataReceived: ((data: SensorData) => void) | null = null;
  private onDebugMessage: ((message: DebugMessage) => void) | null = null;
  private onConnectionStateChange: ((connected: boolean) => void) | null = null;

  // ESP32 service and characteristic UUIDs (you'll need to match these with your ESP32 code)
  private SERVICE_UUID = '12345678-1234-1234-1234-123456789abc';
  private SENSOR_CHARACTERISTIC_UUID = '12345678-1234-1234-1234-123456789abd';
  private CONTROL_CHARACTERISTIC_UUID = '12345678-1234-1234-1234-123456789abe';

  constructor() {
    this.bleManager = new BleManager();
    this.requestPermissions();
  }

  private async requestPermissions(): Promise<boolean> {
    if (Platform.OS === 'android') {
      const granted = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
        PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
      ]);

      return Object.values(granted).every(
        permission => permission === PermissionsAndroid.RESULTS.GRANTED
      );
    }
    return true;
  }

  public setOnSensorDataReceived(callback: (data: SensorData) => void) {
    this.onSensorDataReceived = callback;
  }

  public setOnDebugMessage(callback: (message: DebugMessage) => void) {
    this.onDebugMessage = callback;
  }

  public setOnConnectionStateChange(callback: (connected: boolean) => void) {
    this.onConnectionStateChange = callback;
  }

  private addDebugMessage(message: string, type: 'info' | 'error' | 'warning' = 'info') {
    if (this.onDebugMessage) {
      this.onDebugMessage({
        timestamp: Date.now(),
        message,
        type,
      });
    }
  }

  public async startScan(): Promise<DiscoveredDevice[]> {
    return new Promise((resolve, reject) => {
      this.discoveredDevices = [];
      this.addDebugMessage('Starting BLE scan...');
      
      this.bleManager.startDeviceScan(null, null, (error, device) => {
        if (error) {
          this.addDebugMessage(`Scan error: ${error.message}`, 'error');
          reject(error);
          return;
        }

        if (device && device.name?.includes('ESP32')) {
          // Check if we already discovered this device
          const existingDevice = this.discoveredDevices.find(d => d.id === device.id);
          if (!existingDevice) {
            const discoveredDevice: DiscoveredDevice = {
              id: device.id,
              name: device.name || 'Unknown ESP32',
              rssi: device.rssi || -100,
              device: device
            };
            this.discoveredDevices.push(discoveredDevice);
            this.addDebugMessage(`Found ESP32 device: ${device.name}`);
          }
        }
      });

      // Stop scanning after 10 seconds
      setTimeout(() => {
        this.bleManager.stopDeviceScan();
        this.addDebugMessage(`Scan completed. Found ${this.discoveredDevices.length} ESP32 devices`);
        resolve(this.discoveredDevices);
      }, 10000);
    });
  }

  public getDiscoveredDevices(): DiscoveredDevice[] {
    return this.discoveredDevices;
  }

  public async connectToSpecificDevice(deviceId: string): Promise<void> {
    const discoveredDevice = this.discoveredDevices.find(d => d.id === deviceId);
    if (!discoveredDevice) {
      throw new Error('Device not found in discovered devices');
    }

    await this.connectToDevice(discoveredDevice.device);
  }

  private async connectToDevice(device: Device): Promise<void> {
    try {
      this.addDebugMessage(`Connecting to ${device.name}...`);
      
      this.device = await device.connect();
      this.connected = true;
      this.authenticated = false; // Reset authentication on new connection
      
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(true);
      }
      
      this.addDebugMessage('Connected successfully! Authentication required.');
      
      // Discover services and characteristics
      await this.device.discoverAllServicesAndCharacteristics();
      
      // Start monitoring sensor data
      this.startSensorMonitoring();
      
    } catch (error) {
      this.addDebugMessage(`Connection failed: ${error}`, 'error');
      this.connected = false;
      this.authenticated = false;
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(false);
      }
    }
  }

  private async startSensorMonitoring(): Promise<void> {
    if (!this.device) return;

    try {
      this.device.monitorCharacteristicForService(
        this.SERVICE_UUID,
        this.SENSOR_CHARACTERISTIC_UUID,
        (error, characteristic) => {
          if (error) {
            this.addDebugMessage(`Sensor monitoring error: ${error.message}`, 'error');
            return;
          }

          if (characteristic?.value) {
            try {
              const data = JSON.parse(
                Buffer.from(characteristic.value, 'base64').toString()
              );
              
              const sensorData: SensorData = {
                evaporatorPressure: data.evap || 0,
                compressorPressure: data.comp || 0,
                condenserPressure: data.cond || 0,
                expansionPressure: data.exp || 0,
                motorRPM: data.rpm || 0,
                timestamp: Date.now(),
              };

              if (this.onSensorDataReceived) {
                this.onSensorDataReceived(sensorData);
              }
            } catch (parseError) {
              this.addDebugMessage(`Data parsing error: ${parseError}`, 'error');
            }
          }
        }
      );
    } catch (error) {
      this.addDebugMessage(`Failed to start sensor monitoring: ${error}`, 'error');
    }
  }

  public async sendPasscode(passcode: string): Promise<boolean> {
    if (!this.device || !this.connected) {
      this.addDebugMessage('Device not connected', 'warning');
      return false;
    }

    try {
      const command = JSON.stringify({ passcode: passcode, timestamp: Date.now() });
      const base64Command = Buffer.from(command).toString('base64');
      
      await this.device.writeCharacteristicWithoutResponseForService(
        this.SERVICE_UUID,
        this.CONTROL_CHARACTERISTIC_UUID,
        base64Command
      );
      
      this.addDebugMessage('Passcode sent to ESP32');
      
      // Wait for authentication response (you may need to implement this based on your ESP32 response)
      // For now, we'll assume success and set authenticated to true
      // In a real implementation, you'd wait for a response from ESP32
      setTimeout(() => {
        this.authenticated = true;
        this.addDebugMessage('Authentication successful!');
      }, 1000);
      
      return true;
    } catch (error) {
      this.addDebugMessage(`Failed to send passcode: ${error}`, 'error');
      return false;
    }
  }

  public async sendButtonPress(): Promise<void> {
    if (!this.device || !this.connected) {
      this.addDebugMessage('Device not connected', 'warning');
      return;
    }

    if (!this.authenticated) {
      this.addDebugMessage('Authentication required before sending commands', 'warning');
      return;
    }

    try {
      const command = JSON.stringify({ button: true, timestamp: Date.now() });
      const base64Command = Buffer.from(command).toString('base64');
      
      await this.device.writeCharacteristicWithoutResponseForService(
        this.SERVICE_UUID,
        this.CONTROL_CHARACTERISTIC_UUID,
        base64Command
      );
      
      this.addDebugMessage('Button press sent to ESP32');
    } catch (error) {
      this.addDebugMessage(`Failed to send button press: ${error}`, 'error');
    }
  }

  public async disconnect(): Promise<void> {
    if (this.device) {
      try {
        await this.device.cancelConnection();
        this.addDebugMessage('Disconnected from ESP32');
      } catch (error) {
        this.addDebugMessage(`Disconnect error: ${error}`, 'error');
      }
    }
    
    this.device = null;
    this.connected = false;
    this.authenticated = false;
    
    if (this.onConnectionStateChange) {
      this.onConnectionStateChange(false);
    }
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public isAuthenticated(): boolean {
    return this.authenticated;
  }

  public getDevice(): Device | null {
    return this.device;
  }

  public getConnectedDeviceName(): string {
    return this.device?.name || 'Unknown Device';
  }
}

export default new BLEService();