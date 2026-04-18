#include "DHT.h"

#define DHTPIN 4
#define DHTTYPE DHT11
#define SENSOR_ID 1  

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  dht.begin();
}

void loop() {
  delay(2000);

  float umidade = dht.readHumidity();
  float temperatura = dht.readTemperature();

  // Verifica se houve erro na leitura
  if (isnan(umidade) || isnan(temperatura)) {
    return;
  }

  
  Serial.print("{\"sensor_id\":");
  Serial.print(SENSOR_ID);
  Serial.print(",\"temperatura\":");
  Serial.print(temperatura, 1);
  Serial.print(",\"umidade\":");
  Serial.print(umidade, 1);
  Serial.println("}");
}
