/*
 * ESP32 Mock BLE Test - Simplified Sensor and Authentication Simulation
 * 
 * This file provides a lightweight BLE testing environment for app development
 * without requiring complex hardware dependencies. It simulates sensor readings,
 * authentication, and debug message broadcasting.
 */

#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>
#include <BLE2902.h>
#include <ArduinoJson.h>

// =============================================================================
// BLE SERVICE AND CHARACTERISTIC UUIDS
// =============================================================================

#define SERVICE_UUID               "12345678-1234-1234-1234-123456789abc"
#define SENSOR_CHARACTERISTIC_UUID "12345678-1234-1234-1234-123456789abd"
#define CONTROL_CHARACTERISTIC_UUID "12345678-1234-1234-1234-123456789abe"

// =============================================================================
// PIN DEFINITIONS (Minimal for testing)
// =============================================================================

#define LED_PIN                   2   // Built-in LED for visual feedback
#define BUTTON_PIN               21   // Physical button for testing

// =============================================================================
// SIMULATION CONSTANTS
// =============================================================================


// Sensor simulation ranges
const float EVAP_PRESSURE_MIN = 8.0;    // bar
const float EVAP_PRESSURE_MAX = 15.0;   // bar
const float COMP_PRESSURE_MIN = 15.0;   // bar  
const float COMP_PRESSURE_MAX = 25.0;   // bar
const float COND_PRESSURE_MIN = 18.0;   // bar
const float COND_PRESSURE_MAX = 28.0;   // bar
const float EXP_PRESSURE_MIN = 6.0;     // bar
const float EXP_PRESSURE_MAX = 12.0;    // bar
const float RPM_MIN = 2000.0;           // RPM
const float RPM_MAX = 3500.0;           // RPM

// Temperature simulation ranges (°C)
const float TEMP1_MIN = 20.0;           // Inlet temp
const float TEMP1_MAX = 35.0;           // Inlet temp
const float TEMP2_MIN = 25.0;           // Outlet temp
const float TEMP2_MAX = 45.0;           // Outlet temp
const float TEMP3_MIN = 18.0;           // Ambient temp
const float TEMP3_MAX = 30.0;           // Ambient temp
const float TEMP4_MIN = 30.0;           // Motor temp
const float TEMP4_MAX = 50.0;           // Motor temp

// Battery simulation
const float BATTERY_MIN = 15.0;         // Battery percentage
const float BATTERY_MAX = 100.0;        // Battery percentage

// =============================================================================
// GLOBAL VARIABLES
// =============================================================================

// BLE Communication Variables
BLEServer* pServer = NULL;
BLECharacteristic* pSensorCharacteristic = NULL;
BLECharacteristic* pControlCharacteristic = NULL;
bool deviceConnected = false;
bool oldDeviceConnected = false;

// Simulated Sensor Data
float evaporatorPressure = 10.5;
float compressorPressure = 20.2;
float condenserPressure = 22.8;
float expansionPressure = 8.3;
float currentRPM = 2850.0;
int valvePosition = 0;

// Temperature sensor data (°C)
float temperature1 = 25.5;  // Inlet temperature
float temperature2 = 30.2;  // Outlet temperature  
float temperature3 = 22.8;  // Ambient temperature
float temperature4 = 35.4;  // Motor temperature

// Battery data
float batteryPercentage = 85.0;

// System State
bool systemRunning = false;
bool emergencyStop = false;
unsigned long lastSensorUpdate = 0;
unsigned long lastDebugMessage = 0;
unsigned long systemStartTime = 0;

// =============================================================================
// FUNCTION PROTOTYPES
// =============================================================================

void sendDebugMessage(String level, String message);
void sendSensorData();
void simulateSensorReadings();
void handleSystemStartup();
void handleEmergencyStop();

// =============================================================================
// BLE SERVER CALLBACKS
// =============================================================================

class MyServerCallbacks: public BLEServerCallbacks {
    void onConnect(BLEServer* pServer) {
        deviceConnected = true;
        digitalWrite(LED_PIN, HIGH); // Turn on LED when connected
        Serial.println("Client connected");
        sendDebugMessage("INFO", "BLE Client connected");
    }

    void onDisconnect(BLEServer* pServer) {
        deviceConnected = false;
        digitalWrite(LED_PIN, LOW); // Turn off LED when disconnected
        Serial.println("Client disconnected");
        sendDebugMessage("INFO", "BLE Client disconnected");
    }
};

// =============================================================================
// BLE CONTROL CALLBACKS
// =============================================================================

class MyControlCallbacks: public BLECharacteristicCallbacks {
    void onWrite(BLECharacteristic *pCharacteristic) {
        std::string rxValue = pCharacteristic->getValue();

        if (rxValue.length() > 0) {
            Serial.println("Received command: " + String(rxValue.c_str()));

            // Parse JSON command
            DynamicJsonDocument doc(1024);
            deserializeJson(doc, rxValue);

            // Handle control commands
                // Button press command
                if (doc["button"] == true) {
                    Serial.println("Remote button press command received!");
                    sendDebugMessage("INFO", "Remote button press command received");
                    handleSystemStartup();
                }

                // Emergency stop command
                if (doc["emergency_stop"] == true) {
                    Serial.println("Emergency stop command received!");
                    sendDebugMessage("WARNING", "Emergency stop command received - Shutting down system");
                    handleEmergencyStop();
                }

                // Test command for debugging
                if (doc["test"] == true) {
                    sendDebugMessage("INFO", "Test command received - System responding normally");
                }
        }
    }
};

// =============================================================================
// BLE COMMUNICATION FUNCTIONS
// =============================================================================

void sendDebugMessage(String level, String message) {
    // Only send to Serial for local debugging - no BLE transmission to prevent app crashes
    Serial.println("[" + level + "] " + message);
}

void sendSensorData() {
    if (!deviceConnected) return;
    
    // Create JSON sensor data - only fields the app expects
    DynamicJsonDocument doc(1024);
    doc["evap"] = round(evaporatorPressure * 100.0) / 100.0;  // Round to 2 decimal places
    doc["comp"] = round(compressorPressure * 100.0) / 100.0;
    doc["cond"] = round(condenserPressure * 100.0) / 100.0;
    doc["exp"] = round(expansionPressure * 100.0) / 100.0;
    doc["rpm"] = round(currentRPM * 10.0) / 10.0;             // Round to 1 decimal place
    
    // Temperature sensor data
    doc["temp1"] = round(temperature1 * 10.0) / 10.0;         // Round to 1 decimal place
    doc["temp2"] = round(temperature2 * 10.0) / 10.0;
    doc["temp3"] = round(temperature3 * 10.0) / 10.0;
    doc["temp4"] = round(temperature4 * 10.0) / 10.0;
    
    // Battery data
    doc["battery"] = round(batteryPercentage * 10.0) / 10.0;  // Round to 1 decimal place
    
    doc["timestamp"] = millis();

    String jsonString;
    serializeJson(doc, jsonString);

    // Send via BLE
    pSensorCharacteristic->setValue(jsonString.c_str());
    pSensorCharacteristic->notify();

    Serial.println("Sensor data sent: " + jsonString);
}

// =============================================================================
// SIMULATION FUNCTIONS
// =============================================================================

void simulateSensorReadings() {
    // Generate realistic varying sensor readings
    unsigned long currentTime = millis();
    float timeFactorSlow = sin(currentTime / 10000.0);  // Slow variation
    float timeFactorFast = sin(currentTime / 2000.0);   // Fast variation
    
    // Simulate evaporator pressure (varies slowly)
    evaporatorPressure = EVAP_PRESSURE_MIN + 
        (EVAP_PRESSURE_MAX - EVAP_PRESSURE_MIN) * (0.5 + 0.3 * timeFactorSlow + 0.1 * timeFactorFast);
    
    // Simulate compressor pressure (varies with system state)
    if (systemRunning) {
        compressorPressure = COMP_PRESSURE_MIN + 
            (COMP_PRESSURE_MAX - COMP_PRESSURE_MIN) * (0.6 + 0.25 * timeFactorSlow + 0.15 * timeFactorFast);
    } else {
        compressorPressure = COMP_PRESSURE_MIN + 2.0 + 1.0 * timeFactorFast;
    }
    
    // Simulate condenser pressure (higher when running)
    if (systemRunning) {
        condenserPressure = COND_PRESSURE_MIN + 
            (COND_PRESSURE_MAX - COND_PRESSURE_MIN) * (0.7 + 0.2 * timeFactorSlow + 0.1 * timeFactorFast);
    } else {
        condenserPressure = COND_PRESSURE_MIN + 3.0 + 1.5 * timeFactorFast;
    }
    
    // Simulate expansion pressure (lower when running)
    expansionPressure = EXP_PRESSURE_MIN + 
        (EXP_PRESSURE_MAX - EXP_PRESSURE_MIN) * (0.4 + 0.3 * timeFactorSlow + 0.2 * timeFactorFast);
    
    // Simulate RPM (varies when running)
    if (systemRunning && !emergencyStop) {
        currentRPM = RPM_MIN + (RPM_MAX - RPM_MIN) * (0.7 + 0.2 * timeFactorSlow + 0.1 * timeFactorFast);
    } else {
        currentRPM = 0.0;
    }
    
    // Simulate temperature sensors (vary with system state and ambient conditions)
    float timeFactorTemp = sin(currentTime / 15000.0);  // Temperature variation factor
    
    // Inlet temperature (varies with ambient conditions)
    temperature1 = TEMP1_MIN + (TEMP1_MAX - TEMP1_MIN) * (0.6 + 0.3 * timeFactorTemp + 0.1 * timeFactorFast);
    
    // Outlet temperature (higher when system running)
    if (systemRunning) {
        temperature2 = TEMP2_MIN + (TEMP2_MAX - TEMP2_MIN) * (0.7 + 0.2 * timeFactorTemp + 0.1 * timeFactorFast);
    } else {
        temperature2 = temperature1 + 2.0 + 1.0 * timeFactorFast;  // Slightly warmer than inlet
    }
    
    // Ambient temperature (slow variation)
    temperature3 = TEMP3_MIN + (TEMP3_MAX - TEMP3_MIN) * (0.5 + 0.4 * timeFactorSlow + 0.1 * timeFactorTemp);
    
    // Motor temperature (higher when running, correlates with RPM)
    if (systemRunning && !emergencyStop) {
        float rpmFactor = currentRPM / RPM_MAX;  // 0 to 1 based on RPM
        temperature4 = TEMP4_MIN + (TEMP4_MAX - TEMP4_MIN) * (0.6 + 0.3 * rpmFactor + 0.1 * timeFactorFast);
    } else {
        temperature4 = temperature3 + 5.0 + 2.0 * timeFactorFast;  // Ambient + some heat
    }
    
    // Battery simulation (slow discharge, faster when system running)
    float batteryDrainRate = systemRunning ? 0.02 : 0.005;  // Drain rate per minute
    static unsigned long lastBatteryUpdate = 0;
    if (currentTime - lastBatteryUpdate > 60000) {  // Update every minute
        batteryPercentage -= batteryDrainRate;
        lastBatteryUpdate = currentTime;
        
        // Reset battery if it gets too low (simulate charging)
        if (batteryPercentage < BATTERY_MIN) {
            batteryPercentage = BATTERY_MAX;
            sendDebugMessage("INFO", "Battery recharged to 100%");
        }
    }
    
    // Clamp values to realistic ranges
    evaporatorPressure = max(0.0f, min(50.0f, evaporatorPressure));
    compressorPressure = max(0.0f, min(50.0f, compressorPressure));
    condenserPressure = max(0.0f, min(50.0f, condenserPressure));
    expansionPressure = max(0.0f, min(50.0f, expansionPressure));
    currentRPM = max(0.0f, min(4000.0f, currentRPM));
    
    // Clamp temperature values
    temperature1 = max(0.0f, min(60.0f, temperature1));
    temperature2 = max(0.0f, min(60.0f, temperature2));
    temperature3 = max(0.0f, min(60.0f, temperature3));
    temperature4 = max(0.0f, min(80.0f, temperature4));
    
    // Clamp battery value
    batteryPercentage = max(0.0f, min(100.0f, batteryPercentage));
}

void handleSystemStartup() {
    if (emergencyStop) {
        sendDebugMessage("WARNING", "Cannot start system - Emergency stop active");
        return;
    }
    
    if (!systemRunning) {
        sendDebugMessage("INFO", "=== SYSTEM STARTUP SEQUENCE INITIATED ===");
        
        // Simulate startup sequence with delays and status updates
        sendDebugMessage("INFO", "Step 1: Initializing electromagnet...");
        delay(500);
        sendDebugMessage("INFO", "✓ Electromagnet activated - Reed valve closed");
        
        sendDebugMessage("INFO", "Step 2: Closing expansion valve...");
        for (int i = 0; i <= 100; i += 25) {
            delay(200);
            sendDebugMessage("INFO", "Valve closing progress: " + String(i) + "%");
        }
        valvePosition = 0;
        sendDebugMessage("INFO", "✓ Expansion valve fully closed");
        
        sendDebugMessage("INFO", "Step 3: Reading initial pressures...");
        simulateSensorReadings();
        sendSensorData();
        sendDebugMessage("INFO", "✓ Initial pressure readings completed");
        
        sendDebugMessage("INFO", "Step 4: Initializing PWM system...");
        delay(300);
        sendDebugMessage("INFO", "✓ ESC and PWM system ready");
        
        systemRunning = true;
        systemStartTime = millis();
        digitalWrite(LED_PIN, HIGH);
        
        sendDebugMessage("INFO", "✓ SYSTEM STARTUP COMPLETE - System is now running");
    } else {
        sendDebugMessage("INFO", "System is already running");
    }
}

void handleEmergencyStop() {
    systemRunning = false;
    emergencyStop = true;
    currentRPM = 0.0;
    
    sendDebugMessage("ERROR", "EMERGENCY STOP ACTIVATED - All systems shut down");
    sendDebugMessage("INFO", "System can be restarted after emergency stop is cleared");
    
    // Blink LED to indicate emergency state
    for (int i = 0; i < 6; i++) {
        digitalWrite(LED_PIN, LOW);
        delay(150);
        digitalWrite(LED_PIN, HIGH);
        delay(150);
    }
}

// =============================================================================
// SETUP FUNCTION
// =============================================================================

void setup() {
    Serial.begin(115200);
    Serial.println("ESP32 Mock BLE Test System Starting...");
    
    // Initialize pins
    pinMode(LED_PIN, OUTPUT);
    pinMode(BUTTON_PIN, INPUT_PULLUP);
    digitalWrite(LED_PIN, LOW);
    
    // Initialize BLE
    Serial.println("Initializing BLE...");
    BLEDevice::init("ESP32_Mock_System");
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

    Serial.println("BLE Mock System ready!");
    Serial.println("Device Name: ESP32_Mock_System");
    Serial.println("Waiting for connections...");
    
    systemStartTime = millis();
    
    // Send initial startup message
    delay(1000);
    sendDebugMessage("INFO", "ESP32 Mock System initialized and ready for connections");
}

// =============================================================================
// MAIN LOOP
// =============================================================================

void loop() {
    // Update simulated sensor readings
    simulateSensorReadings();
    
    // Send sensor data every 2 seconds when connected
    if (deviceConnected && (millis() - lastSensorUpdate > 2000)) {
        sendSensorData();
        lastSensorUpdate = millis();
    }
    
    // Send periodic debug messages when connected
    if (deviceConnected && (millis() - lastDebugMessage > 15000)) {
        if (systemRunning) {
            sendDebugMessage("INFO", "System operating normally - Uptime: " + String((millis() - systemStartTime) / 1000) + "s");
        } else {
            sendDebugMessage("INFO", "System ready - Waiting for startup command");
        }
        lastDebugMessage = millis();
    }
    
    // Handle BLE connection changes
    if (!deviceConnected && oldDeviceConnected) {
        delay(500);
        pServer->startAdvertising();
        Serial.println("Start advertising again");
        oldDeviceConnected = deviceConnected;
    }
    
    if (deviceConnected && !oldDeviceConnected) {
        oldDeviceConnected = deviceConnected;
        Serial.println("New BLE connection established");
    }
    
    // Handle physical button press
    static bool lastButtonState = HIGH;
    bool currentButtonState = digitalRead(BUTTON_PIN);
    
    if (lastButtonState == HIGH && currentButtonState == LOW) {
        delay(50); // Debounce
        if (digitalRead(BUTTON_PIN) == LOW) {
            Serial.println("Physical button pressed");
            
            if (emergencyStop) {
                // Clear emergency stop
                emergencyStop = false;
                sendDebugMessage("INFO", "Emergency stop cleared - System ready for startup");
            } else {
                // Start system or clear emergency stop
                handleSystemStartup();
            }
        }
    }
    lastButtonState = currentButtonState;
    
    delay(100); // Small delay to prevent overwhelming the system
}