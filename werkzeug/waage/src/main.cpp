/*
 * Die Waage von Boxenstopp: ein ESP32 liest die Wägezelle über einen HX711
 * und schickt die Gramm an Supabase Realtime (Broadcast auf einem Kanal).
 * Die App hört dort zu (js/waage.js) – im Kochmodus zählt sie dann mit,
 * was in die Schale kommt (js/wiegen.js).
 *
 * Die Waage ist absichtlich dumm: Sie sendet nur kalibrierte Gramm ohne
 * Tara, empfängt nichts und hat weder Display noch Tasten. Tara, Ziel und
 * „passt“ macht die App. Kalibriert wird einmal über den seriellen Monitor:
 *
 *   t         Nullpunkt: nichts auf der Waage, dann t
 *   c 1000    Kalibrieren: ein bekanntes Gewicht drauf (1 kg Zucker), dann c
 *             und die Gramm – beides bleibt im Flash (Preferences)
 *   r         den rohen Wert zeigen
 *   ?         Stand: WLAN, Kalibrierung, letzter Wert, gesendete Nachrichten
 *   n <Name>  WLAN-Name, p <Passwort> WLAN-Passwort – bleiben im Flash, dann
 *             verbindet sie sich neu (so steht das Passwort in keiner Datei)
 *   s         die WLANs in der Nähe zeigen (Name genau so, wie er ankommt)
 *   a <Min>   nach so vielen Minuten ohne Bewegung schlafen (0 = nie, Standard 20)
 *
 * Mit Powerbank: Steht das Gewicht so lange still, legt sich die Waage schlafen
 * (Deep Sleep, WLAN und HX711 aus). Dann zieht sie fast nichts mehr, und die
 * Powerbank schaltet sich von selbst ab. Zum Kochen den Knopf der Powerbank
 * drücken – die Waage startet neu. Am Netzteil: Stecker kurz ziehen (oder a 0).
 *
 * Gesendet wird 5-mal die Sekunde, solange sich in der letzten Minute etwas
 * getan hat (die App erkennt am gleichmäßigen Strom, wann ein Wert steht),
 * danach nur noch alle 10 Sekunden; eine Änderung weckt sofort wieder. Die
 * App meldet „Waage aus“, wenn 40 Sekunden nichts kommt.
 *
 * Schaltung: Wägezelle → HX711 (E+ rot, E- schwarz, A- weiß, A+ grün), HX711
 * VCC → 3V3, GND → GND, DT → GPIO 16, SCK → GPIO 4 (config.h). Siehe README.md.
 */
#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <Preferences.h>
#include <HX711.h>
#include <esp_sleep.h>
#include "config.h"

// Messen: so oft liest der HX711 (er liefert 10 Werte die Sekunde)
static const unsigned long MESS_MS = 100;
// Senden: wach (in der letzten Minute hat sich etwas getan) alle 200 ms, sonst alle 10 s
static const unsigned long SENDE_MS = 200;
static const unsigned long SENDE_SCHLAF_MS = 10000;
static const unsigned long SCHLAF_NACH_MS = 60000;
static const float AENDERUNG_G = 0.5f;
static const float RUHE_G = 1.0f;

HX711 zelle;
Preferences ablage;
WiFiClientSecure netz;
HTTPClient http;

static float faktor = 1.0f;     // rohe Einheiten je Gramm
static long nullpunkt = 0;      // roher Wert bei leerer Waage
static float gramm = 0;         // der letzte Wert
static float gesendet = NAN;    // der letzte gesendete Wert
static unsigned long zuletztGesendet = 0;
static unsigned long ruheSeit = 0;
static unsigned long bewegtSeit = 0;   // für die Abschaltung
static float grammBeiBewegung = 0;
static unsigned long zuletztGemessen = 0;
static unsigned long nachrichten = 0;
static unsigned long fehler = 0;
static String url;
static unsigned long ausNachMin = 20; // 0 = nie schlafen
static String ssid;             // WLAN aus dem Flash (n/p), sonst aus config.h
static String pass;
static volatile int grund = 0;  // warum das WLAN zuletzt getrennt hat (ESP-IDF-Code)

static const char* grundText(int g) {
  switch (g) {
    case 0: return "";
    case 201: return "WLAN-Name nicht gefunden – genau so geschrieben? (s zeigt die Netze in der Nähe; nur 2,4 GHz)";
    case 15: case 202: case 204: case 2: case 6: case 7: return "Passwort falsch – noch mal p <Passwort>";
    default: return "Verbindung abgelehnt";
  }
}

static void led(bool an) { digitalWrite(PIN_LED, an ? HIGH : LOW); }

static void kalibrierungLaden() {
  ablage.begin("waage", true);
  faktor = ablage.getFloat("faktor", 1.0f);
  nullpunkt = ablage.getLong("null", 0);
  ablage.end();
  if (!(faktor > 0.0001f) || isnan(faktor)) faktor = 1.0f;
  zelle.set_scale(faktor);
  zelle.set_offset(nullpunkt);
}

static void kalibrierungSpeichern() {
  ablage.begin("waage", false);
  ablage.putFloat("faktor", faktor);
  ablage.putLong("null", nullpunkt);
  ablage.end();
}

static void wlanLaden() {
  ablage.begin("waage", true);
  ausNachMin = ablage.getULong("aus", 20);
  ssid = ablage.getString("ssid", WLAN_SSID);
  pass = ablage.getString("pass", WLAN_PASS);
  ablage.end();
}

static void wlanVerbinden() {
  if (WiFi.status() == WL_CONNECTED) return;
  if (!ssid.length()) { Serial.println("WLAN: noch kein Name – n <WLAN-Name> und p <Passwort> eingeben"); return; }
  Serial.printf("WLAN: verbinde mit \"%s\"", ssid.c_str());
  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  // einen laufenden Versuch erst beenden, sonst nimmt er neue Daten nicht an
  WiFi.setAutoReconnect(false);
  WiFi.disconnect(false, false);
  delay(300);
  grund = 0;
  WiFi.begin(ssid.c_str(), pass.c_str());
  unsigned long start = millis();
  bool an = false;
  while (WiFi.status() != WL_CONNECTED && millis() - start < 20000) {
    led(an = !an);
    delay(250);
    Serial.print('.');
  }
  led(false);
  if (WiFi.status() == WL_CONNECTED) Serial.printf("\nWLAN: da, %s\n", WiFi.localIP().toString().c_str());
  else {
    Serial.printf("\nWLAN: nicht da – %s\n", grund ? grundText(grund) : "keine Antwort vom Router");
    WiFi.disconnect(false, false);
  }
}

static void httpStarten() {
  http.end();
  // Der anon-Schlüssel ist öffentlich und die Gramm sind kein Geheimnis: ohne Zertifikatsprüfung,
  // damit die Waage nicht eines Tages an einem ausgetauschten Wurzelzertifikat scheitert.
  netz.setInsecure();
  http.setReuse(true);
  http.setTimeout(4000);
  http.begin(netz, url);
  http.addHeader("apikey", SUPABASE_KEY);
  http.addHeader("Content-Type", "application/json");
}

static bool senden(float g, bool ruhig) {
  if (WiFi.status() != WL_CONNECTED) return false;
  char body[64];
  snprintf(body, sizeof body, "{\"g\":%.1f,\"s\":%d,\"n\":%lu}", g, ruhig ? 1 : 0, nachrichten);
  led(true);
  int code = http.POST((uint8_t*)body, strlen(body));
  http.getString(); // die Antwort leer lesen, damit die Verbindung offen bleibt
  led(false);
  if (code == 202 || code == 200) { nachrichten++; return true; }
  fehler++;
  Serial.printf("Senden: HTTP %d\n", code);
  if (code < 0) httpStarten(); // Verbindung weg – neu aufbauen
  return false;
}

static void befehl(const String& zeile) {
  String z = zeile;
  z.trim();
  if (z == "t") {
    if (!zelle.wait_ready_timeout(2000)) { Serial.println("HX711 antwortet nicht – Verdrahtung prüfen"); return; }
    nullpunkt = zelle.read_average(15);
    zelle.set_offset(nullpunkt);
    kalibrierungSpeichern();
    Serial.printf("Nullpunkt gesetzt: %ld\n", nullpunkt);
    return;
  }
  if (z.startsWith("c ")) {
    float bekannt = z.substring(2).toFloat();
    if (bekannt < 10) { Serial.println("c <Gramm>, z. B. c 1000 mit 1 kg Zucker auf der Waage"); return; }
    if (!zelle.wait_ready_timeout(2000)) { Serial.println("HX711 antwortet nicht"); return; }
    long roh = zelle.read_average(15);
    faktor = (float)(roh - nullpunkt) / bekannt;
    if (faktor < 0) { faktor = -faktor; Serial.println("Hinweis: Die Zelle zählt verkehrt herum (A+ und A- tauschen) – ich rechne es um."); }
    zelle.set_scale(faktor);
    kalibrierungSpeichern();
    Serial.printf("Kalibriert: %.3f Einheiten je Gramm (roh %ld, Nullpunkt %ld)\n", faktor, roh, nullpunkt);
    return;
  }
  if (z.startsWith("n ") || z.startsWith("p ")) {
    String wert = zeile.substring(2); // ungekürzt: Leerzeichen im Namen oder Passwort zählen mit
    while (wert.endsWith("\r") || wert.endsWith("\n")) wert.remove(wert.length() - 1);
    ablage.begin("waage", false);
    ablage.putString(z[0] == 'n' ? "ssid" : "pass", wert);
    ablage.end();
    if (z[0] == 'n') { ssid = wert; Serial.printf("WLAN-Name gespeichert: %s – jetzt p <Passwort>\n", ssid.c_str()); }
    else { pass = wert; Serial.println("Passwort gespeichert – verbinde neu"); }
    if (z[0] == 'p' || pass.length()) { WiFi.disconnect(); delay(200); wlanVerbinden(); if (WiFi.status() == WL_CONNECTED) httpStarten(); }
    return;
  }
  if (z.startsWith("a ")) {
    long m = z.substring(2).toInt();
    if (m < 0 || m > 1440) { Serial.println("a <Minuten>, z. B. a 20 – a 0 = nie schlafen"); return; }
    ausNachMin = (unsigned long)m;
    ablage.begin("waage", false);
    ablage.putULong("aus", ausNachMin);
    ablage.end();
    if (ausNachMin) Serial.printf("Schläft nach %lu Minuten ohne Bewegung.\n", ausNachMin);
    else Serial.println("Schläft nie (für den Betrieb am Netzteil).");
    return;
  }
  if (z == "s") {
    Serial.println("Suche WLANs …");
    WiFi.disconnect(false, false);
    delay(200);
    int n = WiFi.scanNetworks();
    if (n <= 0) Serial.println("Keine WLANs gefunden.");
    for (int i = 0; i < n; i++) Serial.printf("  \"%s\"  (Signal %d)\n", WiFi.SSID(i).c_str(), WiFi.RSSI(i));
    WiFi.scanDelete();
    return;
  }
  if (z == "r") { Serial.printf("roh: %ld\n", zelle.read_average(5)); return; }
  if (z == "?") {
    Serial.printf("WLAN %s (%s) | Nullpunkt %ld, Faktor %.3f | %.1f g | %lu gesendet, %lu Fehler | Kanal %s | schläft nach %lu min\n",
      WiFi.status() == WL_CONNECTED ? "da" : "weg", WiFi.localIP().toString().c_str(), nullpunkt, faktor, gramm, nachrichten, fehler, KANAL, ausNachMin);
    return;
  }
  Serial.println("Befehle: n <WLAN-Name>, p <Passwort>, s (WLANs zeigen), a <Min> (Abschaltung), t (Nullpunkt), c <Gramm> (kalibrieren), r (roh), ? (Stand)");
}

void setup() {
  Serial.begin(115200);
  pinMode(PIN_LED, OUTPUT);
  delay(300);
  Serial.println("\nBoxenstopp-Waage");
  zelle.begin(PIN_DT, PIN_SCK);
  kalibrierungLaden();
  wlanLaden();
  if (faktor == 1.0f && nullpunkt == 0) Serial.println("Noch nicht kalibriert: Waage leer lassen, t – dann 1 kg drauf, c 1000");
  else Serial.printf("Kalibrierung geladen: Nullpunkt %ld, Faktor %.3f\n", nullpunkt, faktor);
  WiFi.onEvent([](WiFiEvent_t, WiFiEventInfo_t info) { grund = info.wifi_sta_disconnected.reason; }, ARDUINO_EVENT_WIFI_STA_DISCONNECTED);
  url = String(SUPABASE_URL) + "/realtime/v1/api/broadcast/" + KANAL + "/events/g";
  wlanVerbinden();
  httpStarten();
  Serial.println("Befehle: n <WLAN-Name>, p <Passwort>, s, a <Min>, t, c <Gramm>, r, ?");
}

static void schlafen() {
  Serial.printf("Seit %lu Minuten keine Bewegung – schlafe. Zum Aufwecken neu einschalten.\n", ausNachMin);
  Serial.flush();
  http.end();
  WiFi.disconnect(true, false);
  WiFi.mode(WIFI_OFF);
  zelle.power_down();
  led(false);
  esp_deep_sleep_start(); // ohne Weckquelle: erst Strom aus und wieder an (oder EN) weckt sie
}

void loop() {
  // Serielle Befehle
  static String zeile;
  while (Serial.available()) {
    char c = (char)Serial.read();
    if (c == '\n' || c == '\r') { if (zeile.length()) befehl(zeile); zeile = ""; }
    else if (zeile.length() < 100) zeile += c;
  }

  if (WiFi.status() != WL_CONNECTED) {
    static unsigned long letzterVersuch = 0;
    if (millis() - letzterVersuch > 5000) { letzterVersuch = millis(); wlanVerbinden(); if (WiFi.status() == WL_CONNECTED) httpStarten(); }
  }

  unsigned long jetzt = millis();
  if (jetzt - zuletztGemessen < MESS_MS) { delay(5); return; }
  if (!zelle.is_ready()) return; // der HX711 liefert 10 Werte die Sekunde – nur lesen, wenn einer da ist
  zuletztGemessen = jetzt;
  float roh = zelle.get_units(1);
  if (isnan(roh)) return;
  // Der letzte und der neue Wert gemittelt: glatt genug, und trotzdem schnell, wenn etwas dazukommt
  static float vorher = NAN;
  float neu = isnan(vorher) ? roh : (roh + vorher) / 2;
  vorher = roh;
  bool ruhig = fabsf(neu - gramm) < RUHE_G;
  if (!ruhig) { ruheSeit = jetzt; bewegtSeit = jetzt; }
  gramm = neu;
  // Lange still: schlafen (langsames Wandern unter 1 g je Messung zählt nicht als Bewegung –
  // darum gegen den Wert beim letzten echten Bewegen vergleichen)
  if (fabsf(gramm - grammBeiBewegung) >= 3.0f) { grammBeiBewegung = gramm; bewegtSeit = jetzt; }
  if (ausNachMin && jetzt - bewegtSeit > ausNachMin * 60000UL) schlafen();

  // Senden: wach im Takt, im Schlaf selten – eine Änderung (die ruheSeit zurücksetzt) weckt sofort
  bool geaendert = isnan(gesendet) || fabsf(gramm - gesendet) >= AENDERUNG_G;
  bool wach = jetzt - ruheSeit <= SCHLAF_NACH_MS;
  unsigned long takt = wach || geaendert ? SENDE_MS : SENDE_SCHLAF_MS;
  if (jetzt - zuletztGesendet >= takt && senden(gramm, ruhig && jetzt - ruheSeit > 1000)) { gesendet = gramm; zuletztGesendet = jetzt; }
}
