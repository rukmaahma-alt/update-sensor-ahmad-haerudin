#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include "MAX30105.h"
#include <WiFi.h>
#include <HTTPClient.h>

/* ======================= OLED Configuration ======================= */
#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_RESET -1
#define OLED_ADDR 0x3C
Adafruit_SSD1306 display(SCREEN_WIDTH, SCREEN_HEIGHT, &Wire, OLED_RESET);

/* ======================= Sensor Configuration ======================= */
MAX30105 max30102;
const int pulsePin = 34; // GPIO34 (Analog Input)

/* ======================= WiFi Configuration ======================= */
const char* ssid = "S25";
const char* password = "12345678";

// URL API - Pastikan ID Pasien sudah benar (dalam contoh ini ID adalah 2)
const char* url = "http://d43cf896-8f54-4159-b802-08a6839f2161-00-2iugg9l43jaa0.riker.replit.dev/api/patients/2/bpm";

/* ======================= Graph Configuration ======================= */
int graphBuffer[SCREEN_WIDTH];
int graphIndex = 0;

/* ======================= Setup ======================= */
void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);

  // OLED Init
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("OLED tidak terdeteksi!");
    while (true);
  }
  display.clearDisplay();
  splashScreen();

  // MAX30102 Init
  if (!max30102.begin(Wire, 0x57)) {
    errorScreen("MAX30102 ERROR");
    while (true);
  }
  max30102.setup(60, 4, 2, 100, 411, 4096);
  successScreen("Sensor Siap");

  // WiFi Init
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(1000);
    Serial.println("Menghubungkan ke WiFi...");
  }
  Serial.println("Terhubung ke WiFi");
}

/* ======================= Loop ======================= */
void loop() {
  long irValue = max30102.getIR();
  int pulseValue = analogRead(pulsePin);
  
  // Simulasi BPM sederhana jika sensor belum stabil (opsional)
  // int bpmValue = map(pulseValue, 0, 4095, 60, 100); 

  updateGraph(irValue);
  drawUI(irValue, pulseValue);
  Serial.printf("IR: %ld | Detak: %d\n", irValue, pulseValue);

  if (WiFi.status() == WL_CONNECTED) {
    WiFiClient client;
    HTTPClient http;
    http.begin(client, url);
    http.addHeader("Content-Type", "application/json");

    // Mengirim data sebagai angka (numeric) agar lebih efisien
    String jsonData = "{\"ir\":" + String(irValue) + ",\"detak\":" + String(pulseValue) + "}";
    
    int httpCode = http.POST(jsonData);
    if (httpCode > 0) {
      Serial.printf("Data terkirim! Response: %d\n", httpCode);
    } else {
      Serial.printf("Gagal mengirim data! Error: %s\n", http.errorToString(httpCode).c_str());
    }
    http.end();
  }

  delay(1000); // Kirim data setiap 1 detik agar dashboard real-time
}

/* ======================= UI Functions ======================= */
void splashScreen() {
  display.clearDisplay();
  display.setTextSize(2);
  display.setTextColor(SSD1306_WHITE);
  display.setCursor(10, 20);
  display.println("HEARTBEAT");
  display.setCursor(10, 40);
  display.println("MONITOR");
  display.display();
  delay(1500);
}

void successScreen(String msg) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(25, 28);
  display.println(msg);
  display.display();
  delay(1000);
}

void errorScreen(String msg) {
  display.clearDisplay();
  display.setTextSize(1);
  display.setCursor(10, 28);
  display.println(msg);
  display.display();
}

void drawUI(long ir, int detak) {
  display.clearDisplay();
  // Header
  display.setTextSize(1);
  display.setCursor(5, 0);
  display.print("MONITOR REAL-TIME");
  display.drawLine(0, 12, 128, 12, SSD1306_WHITE);
  
  // Data Display
  display.setCursor(0, 16);
  display.print("IR    : "); display.println(ir);
  display.setCursor(0, 26);
  display.print("DETAK : "); display.println(detak);
  
  // Graph Frame
  display.drawRect(0, 38, 128, 26, SSD1306_WHITE);
  
  // Draw Graph
  for (int x = 0; x < SCREEN_WIDTH - 1; x++) {
    int y1 = graphBuffer[(graphIndex + x) % SCREEN_WIDTH];
    int y2 = graphBuffer[(graphIndex + x + 1) % SCREEN_WIDTH];
    display.drawLine(x, y1, x + 1, y2, SSD1306_WHITE);
  }
  display.display();
}

/* ======================= Graph Processing ======================= */
void updateGraph(long irValue) {
  // Mapping nilai IR ke koordinat Y grafik (40-62)
  int y = map(irValue, 0, 100000, 62, 40);
  y = constrain(y, 40, 62);
  graphBuffer[graphIndex] = y;
  graphIndex = (graphIndex + 1) % SCREEN_WIDTH;
}
