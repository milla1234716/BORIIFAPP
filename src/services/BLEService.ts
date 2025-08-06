import { BleManager, Device } from 'react-native-ble-plx';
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
  private discoveredDevices: DiscoveredDevice[] = [];
  private onSensorDataReceived: ((data: SensorData) => void) | null = null;
  private onDebugMessage: ((message: DebugMessage) => void) | null = null;
  private onConnectionStateChange: ((connected: boolean) => void) | null = null;

  // ESP32 service and characteristic UUIDs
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
      
      if (this.onConnectionStateChange) {
        this.onConnectionStateChange(true);
      }
      
      this.addDebugMessage('Connected successfully!');
      
      // Request larger MTU for longer data transmission
      try {
        const mtu = await this.device.requestMTU(512);
        this.addDebugMessage(`MTU negotiated: ${mtu} bytes`);
      } catch (mtuError) {
        this.addDebugMessage(`MTU negotiation failed: ${mtuError}`, 'warning');
      }
      
      await this.device.discoverAllServicesAndCharacteristics();
      this.startSensorMonitoring();
      
    } catch (error) {
      this.addDebugMessage(`Connection failed: ${error}`, 'error');
      this.connected = false;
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
              // Simple approach: Always Base64 decode BLE data
              const base64Data = characteristic.value;
              const jsonString = Buffer.from(base64Data, 'base64').toString('utf8');
              
              // Validate JSON string looks complete
              if (!jsonString.includes('{') || !jsonString.includes('}')) {
                throw new Error(`Incomplete JSON received: "${jsonString}"`);
              }
              
              const data = JSON.parse(jsonString);
              
              // Parse sensor data - support both long and short field names
              const sensorData: SensorData = {
                evaporatorPressure: data.evap || data.e || 0,
                compressorPressure: data.comp || data.c || 0,
                condenserPressure: data.cond || data.d || 0,
                expansionPressure: data.exp || data.x || 0,
                motorRPM: data.rpm || data.r || 0,
                timestamp: Date.now(),
              };

              if (this.onSensorDataReceived) {
                this.onSensorDataReceived(sensorData);
              }
              
              this.addDebugMessage(`Data received: RPM=${sensorData.motorRPM}, Evap=${sensorData.evaporatorPressure}PSI, Comp=${sensorData.compressorPressure}PSI, Cond=${sensorData.condenserPressure}PSI, Exp=${sensorData.expansionPressure}PSI`);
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

  public async sendButtonPress(): Promise<void> {
    if (!this.device || !this.connected) {
      this.addDebugMessage('Device not connected', 'warning');
      return;
    }

    try {
      const command = JSON.stringify({ button: true, timestamp: Date.now() });
      
      await this.device.writeCharacteristicWithResponseForService(
        this.SERVICE_UUID,
        this.CONTROL_CHARACTERISTIC_UUID,
        Buffer.from(command, 'utf8').toString('base64')
      );
      
      this.addDebugMessage('START command sent to ESP32');
    } catch (error) {
      this.addDebugMessage(`Failed to send start command: ${error}`, 'error');
    }
  }

  public async sendStopCommand(): Promise<void> {
    if (!this.device || !this.connected) {
      this.addDebugMessage('Device not connected', 'warning');
      return;
    }

    try {
      const command = JSON.stringify({ button: false, timestamp: Date.now() });
      
      await this.device.writeCharacteristicWithResponseForService(
        this.SERVICE_UUID,
        this.CONTROL_CHARACTERISTIC_UUID,
        Buffer.from(command, 'utf8').toString('base64')
      );
      
      this.addDebugMessage('STOP command sent to ESP32');
    } catch (error) {
      this.addDebugMessage(`Failed to send stop command: ${error}`, 'error');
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
    
    if (this.onConnectionStateChange) {
      this.onConnectionStateChange(false);
    }
  }

  public isConnected(): boolean {
    return this.connected;
  }

  public getDevice(): Device | null {
    return this.device;
  }

  public getConnectedDeviceName(): string {
    return this.device?.name ?? 'Unknown Device';
  }
}

export default new BLEService();