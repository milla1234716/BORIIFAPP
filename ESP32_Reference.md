# ESP32 Arduino Code Reference

## Overview
This document provides the Arduino code structure needed for your ESP32 to communicate with the Android app via BLE.

## Required Libraries
```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <ArduinoJson.h>
```

## Pin Definitions (Your Configuration)
```cpp
// --- Actuators ---
#define COMPRESSOR_PWM_PIN        18  // PWM to ESC
#define ELECTROMAGNET_PIN          2  // Reed valve control
#define FAN_PIN                    4  // Cooling fan

// --- HALL Sensors (Motor RPM) ---
#define HALL1_PIN                 25
#define HALL2_PIN                 26
#define HALL3_PIN                 27

// --- User Interface ---
#define BUTTON_PIN                21  // Start button

// --- Stepper Motor (Expansion Valve) ---
#define EXPANSION_STEP_PIN        17
#define EXPANSION_DIR_PIN         16

// --- Pressure Sensors (Analog Inputs) ---
#define SENSOR_PEVAP_PIN          36  // Evaporator Pressure
#define SENSOR_PCOMP_PIN          39  // Compressor Pressure
#define SENSOR_PCONDENSER_PIN     34  // Condenser Pressure
#define SENSOR_PEXPANSION_PIN     35  // Expansion Valve Outlet Pressure
```

## BLE Service UUIDs
```cpp
// Service and Characteristic UUIDs (match these with your app)
#define SERVICE_UUID               "12345678-1234-1234-1234-123456789abc"
#define SENSOR_CHARACTERISTIC_UUID "12345678-1234-1234-1234-123456789abd"
#define CONTROL_CHARACTERISTIC_UUID "12345678-1234-1234-1234-123456789abe"
```

## Basic ESP32 Code Structure
```cpp
#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <ArduinoJson.h>

BLEServer* pServer = NULL;
BLECharacteristic* pSensorCharacteristic = NULL;
BLECharacteristic* pControlCharacteristic = NULL;
bool deviceConnected = false;
bool oldDeviceConnected = false;
bool authenticated = false;

// Security Configuration
const String DEVICE_PASSCODE = "1234"; // Change this to your desired passcode

// RPM Calculation Variables
volatile unsigned long hallPulseCount = 0;
volatile unsigned long lastHallTime = 0;
unsigned long lastRPMCalculation = 0;
float currentRPM = 0.0;
const int PULSES_PER_REVOLUTION = 6; // Adjust based on your motor's HALL sensor configuration

// HALL Sensor Interrupt Function
void IRAM_ATTR hallSensorISR() {
    unsigned long currentTime = micros();
    if (currentTime - lastHallTime > 1000) { // Debounce: ignore pulses within 1ms
        hallPulseCount++;
        lastHallTime = currentTime;
    }
}

// Calculate RPM from HALL sensor pulses
void calculateRPM() {
    unsigned long currentTime = millis();
    if (currentTime - lastRPMCalculation >= 1000) { // Calculate every 1 second
        // Calculate RPM based on pulse count
        float pulsesPerMinute = (hallPulseCount * 60000.0) / (currentTime - lastRPMCalculation);
        currentRPM = pulsesPerMinute / PULSES_PER_REVOLUTION;
        
        // Reset counters
        hallPulseCount = 0;
        lastRPMCalculation = currentTime;
        
        Serial.println("Motor RPM: " + String(currentRPM));
    }
}

class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
        deviceConnected = true;
        authenticated = false; // Reset authentication on new connection
        Serial.println("Client connected - Authentication required");
    }

    void onDisconnect(BLEServer* pServer) {
        deviceConnected = false;
        authenticated = false;
        Serial.println("Client disconnected");
    }
};

class MyControlCallbacks: public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) {
        std::string rxValue = pCharacteristic->getValue();
        
        if (rxValue.length() > 0) {
            Serial.println("Received command: " + String(rxValue.c_str()));
            
            // Parse JSON command
            DynamicJsonDocument doc(1024);
            deserializeJson(doc, rxValue);
            
            // Handle passcode authentication
            if (doc.containsKey("passcode")) {
                String receivedPasscode = doc["passcode"];
                if (receivedPasscode == DEVICE_PASSCODE) {
                    authenticated = true;
                    Serial.println("Authentication successful!");
                    
                    // Send authentication success response
                    DynamicJsonDocument response(256);
                    response["auth"] = "success";
                    String responseStr;
                    serializeJson(response, responseStr);
                    pSensorCharacteristic->setValue(responseStr.c_str());
                    pSensorCharacteristic->notify();
                } else {
                    authenticated = false;
                    Serial.println("Authentication failed - Invalid passcode");
                    
                    // Send authentication failure response
                    DynamicJsonDocument response(256);
                    response["auth"] = "failed";
                    String responseStr;
                    serializeJson(response, responseStr);
                    pSensorCharacteristic->setValue(responseStr.c_str());
                    pSensorCharacteristic->notify();
                }
                return;
            }
            
            // Handle control commands (only if authenticated)
            if (doc["button"] == true) {
                if (authenticated) {
                    Serial.println("Button press command received!");
                    triggerStartButton();
                } else {
                    Serial.println("Button command rejected - Not authenticated");
                }
            }
        }
    }
};

void setup() {
    Serial.begin(115200);
    
    // Initialize pins
    pinMode(BUTTON_PIN, INPUT_PULLUP);
    pinMode(COMPRESSOR_PWM_PIN, OUTPUT);
    pinMode(ELECTROMAGNET_PIN, OUTPUT);
    pinMode(FAN_PIN, OUTPUT);
    
    // Initialize HALL sensor pins and interrupts
    pinMode(HALL1_PIN, INPUT_PULLUP);
    pinMode(HALL2_PIN, INPUT_PULLUP);
    pinMode(HALL3_PIN, INPUT_PULLUP);
    
    // Attach interrupts to HALL sensors (using HALL1 for RPM calculation)
    attachInterrupt(digitalPinToInterrupt(HALL1_PIN), hallSensorISR, RISING);
    // You can also attach to HALL2 and HALL3 if needed for more precise RPM calculation
    
    // Initialize BLE
    BLEDevice::init("ESP32_Refrigeration");
    pServer = BLEDevice::createServer();
    pServer->setCallbacks(new MyServerCallbacks());

    BLEService *pService = pServer->createService(SERVICE_UUID);

    // Sensor data characteristic (notify)
    pSensorCharacteristic = pService->createCharacteristic(
                              SENSOR_CHARACTERISTIC_UUID,
                              BLECharacteristic::PROPERTY_READ |
                              BLECharacteristic::PROPERTY_NOTIFY
                            );
    pSensorCharacteristic->addDescriptor(new BLE2902());

    // Control characteristic (write)
    pControlCharacteristic = pService->createCharacteristic(
                              CONTROL_CHARACTERISTIC_UUID,
                              BLECharacteristic::PROPERTY_WRITE
                            );
    pControlCharacteristic->setCallbacks(new MyControlCallbacks());

    pService->start();

    BLEAdvertising *pAdvertising = BLEDevice::getAdvertising();
    pAdvertising->addServiceUUID(SERVICE_UUID);
    pAdvertising->setScanResponse(false);
    pAdvertising->setMinPreferred(0x0);
    BLEDevice::startAdvertising();
    
    Serial.println("BLE Server started, waiting for connections...");
}

void loop() {
    // Calculate RPM continuously
    calculateRPM();
    
    // Read sensor data every 1 second (only if authenticated)
    if (deviceConnected && authenticated) {
        sendSensorData();
    }
    
    // Handle disconnection
    if (!deviceConnected && oldDeviceConnected) {
        delay(500);
        pServer->startAdvertising();
        Serial.println("Start advertising again");
        oldDeviceConnected = deviceConnected;
    }
    
    // Handle new connection
    if (deviceConnected && !oldDeviceConnected) {
        oldDeviceConnected = deviceConnected;
    }
    
    delay(1000);
}

void sendSensorData() {
    // Read analog values and convert to pressure
    float evapPressure = analogRead(SENSOR_PEVAP_PIN) * (100.0 / 4095.0);
    float compPressure = analogRead(SENSOR_PCOMP_PIN) * (100.0 / 4095.0);
    float condPressure = analogRead(SENSOR_PCONDENSER_PIN) * (100.0 / 4095.0);
    float expPressure = analogRead(SENSOR_PEXPANSION_PIN) * (100.0 / 4095.0);
    
    // Create JSON data
    DynamicJsonDocument doc(1024);
    doc["evap"] = evapPressure;
    doc["comp"] = compPressure;
    doc["cond"] = condPressure;
    doc["exp"] = expPressure;
    doc["rpm"] = currentRPM;  // Add RPM data
    doc["timestamp"] = millis();
    
    String jsonString;
    serializeJson(doc, jsonString);
    
    // Send via BLE
    pSensorCharacteristic->setValue(jsonString.c_str());
    pSensorCharacteristic->notify();
    
    Serial.println("Sensor data sent: " + jsonString);
}

void triggerStartButton() {
    // Simulate button press on pin 21
    Serial.println("Triggering start button logic");
    
    // Add your refrigeration system start logic here
    // For example:
    // - Start compressor
    // - Open valves
    // - Start fans
    // - etc.
}
```

## Installation Instructions

1. Install required libraries in Arduino IDE:
   - ESP32 BLE Arduino (included in ESP32 board package)
   - ArduinoJson (by Benoit Blanchon)

2. Upload the code to your ESP32

3. The ESP32 will advertise as "ESP32_Refrigeration"

4. Your Android app will automatically connect and start receiving sensor data

## Data Format

### Sensor Data (ESP32 → App)
```json
{
  "evap": 12.34,
  "comp": 45.67,
  "cond": 23.45,
  "exp": 8.90,
  "rpm": 2850.5,
  "timestamp": 123456789
}
```

### Authentication (App → ESP32)
```json
{
  "passcode": "1234",
  "timestamp": 123456789
}
```

### Authentication Response (ESP32 → App)
```json
{
  "auth": "success"
}
```
or
```json
{
  "auth": "failed"
}
```

### Control Commands (App → ESP32)
```json
{
  "button": true,
  "timestamp": 123456789
}
```

## Security Features

### Passcode Authentication
- **Default Passcode**: "1234" (change the `DEVICE_PASSCODE` constant)
- **Authentication Required**: All control commands are blocked until authentication
- **Session-Based**: Authentication is reset on each new connection
- **No Storage**: Passcode is hardcoded in firmware (no external storage needed)

### Security Behavior
- Sensor data is only transmitted after authentication
- Button commands are rejected if not authenticated
- Authentication status is reset on disconnect/reconnect
- Authentication responses are sent back to confirm status

## RPM Configuration

### HALL Sensor Setup
- **PULSES_PER_REVOLUTION**: Set this to match your motor's HALL sensor configuration
  - 3-phase brushless motors typically have 6 pulses per revolution
  - Adjust based on your specific motor specifications
- **Debounce Time**: 1ms debounce prevents false readings from electrical noise
- **Calculation Frequency**: RPM is calculated every 1 second for stability

### Motor Speed Monitoring
- Uses HALL1 sensor (pin 25) for RPM calculation
- Can be extended to use all 3 HALL sensors for higher precision
- Real-time RPM display in the Android app
- Configurable speed thresholds for warnings and errors

## Customization Notes

- Adjust the pressure conversion formula based on your sensor specifications
- Modify the sensor reading frequency in the `loop()` function
- Add your specific refrigeration control logic in `triggerStartButton()`
- Customize the BLE device name to match your preference
- Configure `PULSES_PER_REVOLUTION` for your specific motor
- Adjust RPM warning/error thresholds in the Android app
- Add error handling and safety checks as needed for your specific application