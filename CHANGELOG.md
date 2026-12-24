# Changelog

All notable changes to this integration are documented in this file. The format
follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project
uses [semantic versioning](https://semver.org/).

Describe each change under `## [Unreleased]` as you make it. The Release
workflow moves that section under the version it ships, and the section becomes
the notes of the version's GitHub Release.

## [Unreleased]

## [1.1.1] - 2026-12-24

### Security

- Runtime dependency `ws` updated to 8.23.4 (GHSA-37g9-w4hg-h9qr: memory exhaustion through unbounded automatic pong replies).

## [1.1.0] - 2026-12-15

### Added

- First version of the Twisto Caen integration, created from the Gladys JavaScript template.
- Real-time departures of a Twisto stop (Caen) from the Twisto open data: minutes before the next two departures and a text with the line and destination, with a "Test the stop" button.
- Scene trigger `departure_soon`, scene actions `get_next_departure` and `refresh_departures`, and the `next_departures` dashboard widget.
- Manifest descriptions and texts in English, French, German and Spanish; documentation in four languages; a cover drawn for the integration. Declared cloud-only and limited to France (`countries`).

### Changed

- SDK `@gladysassistant/integration-sdk` checked: already at the latest version, 0.16.1.

### Removed

- The demo devices (weather station, switch, light, plug, motion sensor, camera), `src/weather.js` and their manifest entries, tests and documentation.

[Unreleased]: https://github.com/gboulvin/gladys-twisto-caen/compare/v1.1.1...HEAD
[1.1.1]: https://github.com/gboulvin/gladys-twisto-caen/compare/v1.1.0...v1.1.1
[1.1.0]: https://github.com/gboulvin/gladys-twisto-caen/releases/tag/v1.1.0
