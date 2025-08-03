#include <BLEDevice.h>
#include <BLEUtils.h>
#include <BLEServer.h>
#include <BLE2902.h>

// UUIDs (must match your app)
#define SERVICE_UUID "12345678-1234-1234-1234-123456789abc"
#define SENSOR_CHAR_UUID "12345678-1234-1234-1234-123456789abd"
#define CONTROL_CHAR_UUID "12345678-1234-1234-1234-123456789abe"

BLECharacteristic *pSensorChar;
BLEServer *pServer;

bool deviceConnected = false;
unsigned long lastNotify = 0;

// Sample mock sensor values
float evap = 1.0, comp = 2.0, cond = 3.0, expv = 4.0;
int rpm = 1000;

// === Connection Callbacks ===
class ServerCallbacks : public BLEServerCallbacks
{
  void onConnect(BLEServer *pServer) override
  {
    deviceConnected = true;
    Serial.println("BLE client connected");

    // Try to set a larger MTU for longer data transmission
    Serial.println("Requesting MTU size 512...");
  }

  void onDisconnect(BLEServer *pServer) override
  {
    deviceConnected = false;
    Serial.println("BLE client disconnected");
    pServer->getAdvertising()->start(); // Restart advertising
  }
};

// === Control Command Handler ===
class ControlCallbacks : public BLECharacteristicCallbacks
{
  void onWrite(BLECharacteristic *pChar) override
  {
    std::string value = pChar->getValue();
    Serial.print("Received: ");
    Serial.println(value.c_str());

    // Simple check for button command (expecting Base64 encoded JSON)
    if (value.length() > 0)
    {
      Serial.println("Button pressed from app");
      rpm += 50; // mock change
    }
  }
};

void setupBLE()
{
  BLEDevice::init("ESP32-SIMPLE");
  pServer = BLEDevice::createServer();
  pServer->setCallbacks(new ServerCallbacks());

  BLEService *pService = pServer->createService(SERVICE_UUID);

  // Notify characteristic
  pSensorChar = pService->createCharacteristic(
      SENSOR_CHAR_UUID,
      BLECharacteristic::PROPERTY_NOTIFY);
  pSensorChar->addDescriptor(new BLE2902());

  // Write characteristic
  BLECharacteristic *pControlChar = pService->createCharacteristic(
      CONTROL_CHAR_UUID,
      BLECharacteristic::PROPERTY_WRITE_NR);
  pControlChar->setCallbacks(new ControlCallbacks());

  pService->start();
  pServer->getAdvertising()->addServiceUUID(SERVICE_UUID);
  pServer->getAdvertising()->start();

  Serial.println("BLE started and advertising");
}

// Manual JSON construction - SHORT format to reduce size
String createSensorJSON()
{
  String json = "{";
  json += "\"e\":" + String(evap, 1) + ","; // evap -> e
  json += "\"c\":" + String(comp, 1) + ","; // comp -> c
  json += "\"d\":" + String(cond, 1) + ","; // cond -> d
  json += "\"x\":" + String(expv, 1) + ","; // exp -> x
  json += "\"r\":" + String(rpm);           // rpm -> r
  json += "}";

  Serial.print("JSON size: ");
  Serial.print(json.length());
  Serial.println(" chars");

  return json;
}

void setup()
{
  Serial.begin(115200);
  setupBLE();
}

void loop()
{
  if (deviceConnected && millis() - lastNotify > 2000)
  {
    lastNotify = millis();

    // Create JSON manually - SHORT format
    String jsonData = createSensorJSON();

    // Debug: Show exactly what we're sending
    Serial.print("Sending JSON: ");
    Serial.println(jsonData);
    Serial.print("Total length: ");
    Serial.print(jsonData.length());
    Serial.println(" characters");

    // Convert to byte array and send
    pSensorChar->setValue(jsonData.c_str());
    pSensorChar->notify();

    Serial.println("Data sent successfully");
    Serial.println("---");

    // Update mock data
    evap += 0.1;
    rpm += 5;

    // Keep values in reasonable range
    if (evap > 10.0)
      evap = 1.0;
    if (rpm > 2000)
      rpm = 1000;
  }
}