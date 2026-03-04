# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog],
and this project adheres to [Semantic Versioning].

## [Unreleased]

- 

## [0.0.1] - 2026-02-23

### Added

- changelog.md for tracking of changes
- shim.js created by FoundryVTT module lib-wrapper as a shim for its capabilities
- libwrapper as a required module within module.json
- main.js as location for primary code
- wog-socket-handler.js and WogInPersonSocketHandler class for handling of module sockets
- utils.js, errorToConsole function, and logToConsole function
- wog-setting-handler.js and WogInPersonSettingHandler class
- initial game settings created in WogInPersonSettingManager.registerGameSettings()
- WogInPersonSettingManager.isDisplayUser(), .isTabletopUser(), .shouldBlockChatFeatures(), .shouldBlockImagePopouts(), .shouldBlockPan()
- wog-flags-handler.js and WogInPersonFlagHandler class
- WogInPersonFlagHandler.getSceneType()
- WogInPersonSocketHandler static method initiateSocketHandler()
- styles folder and main.css

### Changed

### Deprecated

### Removed

### Fixed

### Security

## [1.0.0] - 2026-02-23

- initial release

<!-- Links -->
[keep a changelog]: https://keepachangelog.com/en/1.0.0/
[semantic versioning]: https://semver.org/spec/v2.0.0.html

<!-- Versions -->
[unreleased]: https://github.com/Author/Repository/compare/v0.0.2...HEAD
[0.0.2]: https://github.com/Author/Repository/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/Author/Repository/releases/tag/v0.0.1