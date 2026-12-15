# Twisto Caen

Nächste Tram- und Busabfahrten von Twisto in Caen

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen.
2. Suchen Sie **Twisto Caen** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist: die Integration erscheint in der Liste.

## Konfiguration

Öffnen Sie den Tab **Konfiguration** der Integration:

- **Haltestellenname**: die Haltestelle wie in den [Twisto-Open-Data](https://data.twisto.fr/explore/dataset/horaires-tr/) (Gemeinde, Bindestrich, Halt), z. B. `Caen-Rethel`. **Haltestelle testen** prüft sie.
- **Linie** (optional): nur eine Linie behalten, z. B. `T1`.
- **Schwelle „Abfahrt bald“**: Minuten vor der Abfahrt, bei denen der Szenen-Auslöser feuert (Standard 5).
- **Aktualisierungsintervall**: Sekunden zwischen zwei Abfragen (Standard 120, mindestens eine Minute).

## Verwendung

Fügen Sie im Tab Entdeckung das Gerät **Twisto - <Haltestelle>** hinzu. Es liefert die Minuten bis zur nächsten und zur folgenden Abfahrt sowie einen Text mit Linie und Ziel der nächsten. Die Daten stammen vom kostenlosen Open-Data-Portal von Twisto: kein Konto, kein API-Schlüssel, nur Internetzugang (Cloud). Der Dienst deckt Caen (Frankreich) ab.

## Szenen und Dashboards

- **Auslöser** _Abfahrt bald_: feuert einmal pro Tram oder Bus, sobald er unter die Schwelle fällt; Filter nach Linie; Variablen `line`, `destination`, `stop`, `minutes`, `delay_minutes`.
- **Aktion** _Nächste Abfahrt abrufen_: sucht eine Haltestelle (standardmäßig die konfigurierte) und liefert `found`, `minutes`, `line`, `destination`, `summary`.
- **Aktion** _Abfahrten aktualisieren_: liest die konfigurierte Haltestelle sofort.
- **Widget** _Nächste Abfahrten_: die nächsten fünf Abfahrten mit Verspätung (grün pünktlich, orange oder rot verspätet) und ein Aktualisieren-Knopf.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder öffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-twisto-caen/issues).
