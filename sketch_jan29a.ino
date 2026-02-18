#include "BluetoothSerial.h"
#include <Wire.h>
#include <SHT2x.h>

BluetoothSerial SerialBT;
SHT2x SHT;

const int touchPin = 4;
const int ledPin = 16;
const int threshold = 300;
int touchValue;
int led_logic = 0;

void setup() {
  Serial.begin(115200);
  SerialBT.begin("C2R1_TOUCH_35_44");
  Serial.println("The device started, now you can pair it with bluetooth!");
  pinMode(ledPin, OUTPUT);

  Wire.begin(); // Initialize I2C
}

void loop() {
  touchValue = touchRead(touchPin);

  if (touchValue <= threshold) {
    led_logic = !led_logic;
    digitalWrite(ledPin, led_logic);
  }

  // Correct usage: call functions directly
  float temp = SHT.getTemperature();
  float hum  = SHT.getHumidity();

  // Print CSV line
  Serial.printf("%d,%d,%.2f,%.2f\n", touchValue, led_logic, temp, hum);
  if (SerialBT.connected()) {
    SerialBT.printf("%d,%d,%.2f,%.2f\n", touchValue, led_logic, temp, hum);
  }

  delay(1000);
}
