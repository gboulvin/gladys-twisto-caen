# Twisto Caen

Next tram and bus departures in Caen

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Twisto Caen** and click **Install**.
3. Wait for the container to start: the integration shows up in the list.

## Configuration

Open the **Configuration** tab of the integration:

- **Stop name**: the stop as written in the [Twisto open data](https://data.twisto.fr/explore/dataset/horaires-tr/) (commune, dash, stop), e.g. `Caen-Rethel`. Press **Test the stop** to check it.
- **Line** (optional): keep one line only, e.g. `T1`.
- **"Departing soon" threshold**: minutes before departure at which the scene trigger fires (5 by default).
- **Refresh interval**: seconds between two reads (120 by default, one minute minimum).

## Usage

In the Discovery tab, add the device **Twisto - <stop>**. It exposes the minutes left before the next and the following departure, and a text with the line and destination of the next one. Data comes from the free Twisto open data portal: no account and no API key, internet access only (cloud). The service covers Caen (France).

## Scenes and dashboards

- **Trigger** _Departure soon_: fires once per tram or bus when it gets within the threshold; filter by line; variables `line`, `destination`, `stop`, `minutes`, `delay_minutes`.
- **Action** _Get the next departure_: looks up a stop (the configured one by default) and returns `found`, `minutes`, `line`, `destination`, `summary`.
- **Action** _Refresh the departures_: reads the configured stop now.
- **Widget** _Next departures_: the next five departures with their delay (green on time, orange or red when late) and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-twisto-caen/issues).
