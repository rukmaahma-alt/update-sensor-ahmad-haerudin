#include <WiFi.h>
#include <HTTPClient.h>

// Konfigurasi WiFi
const char* ssid = "NAMA_WIFI_ANDA";
const char* password = "PASSWORD_WIFI_ANDA";

// URL API (Ganti dengan domain Replit Anda)
// Contoh: http://your-app.replit.app/api/patients/1/bpm
const char* serverName = "http://ALAMAT_WEB_REPLIT_ANDA/api/patients/ID_PASIEN/bpm";

void setup() {
  Serial.begin(115200);
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nWiFi Connected");
}

void loop() {
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverName);
    http.addHeader("Content-Type", "application/json");

    // Simulasi baca sensor atau ganti dengan bacaan sensor asli Anda
    int bpm = random(70, 90); 

    String httpRequestData = "{\"bpm\":" + String(bpm) + "}";
    int httpResponseCode = http.POST(httpRequestData);

    if (httpResponseCode > 0) {
      Serial.print("HTTP Response code: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("Error code: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  }
  delay(2000); // Kirim data setiap 2 detik
}
