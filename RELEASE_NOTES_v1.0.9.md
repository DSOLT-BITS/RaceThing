# DeskThing-LightsOut v1.0.9 Release Notes

**Release Date:** December 20, 2024

## Overview
Major UI improvements focusing on the Info Menu feature, making it fully functional and accessible from both button clicks and wheel input.

## ✨ New Features
- **Info Menu Navigation**: Full support for navigating through info menu options using arrow keys
- **Multi-Option Info Menu**: New selectable options including:
  - Track Info
  - Live Updates
  - Weather
  - Session Results
  - Calendar

## 🐛 Bug Fixes
- **Fixed Info Menu Button**: Button 4 (INFO) now properly displays the info menu interface
- **Fixed Option Selection**: All info menu options are now clickable and responsive
- **Fixed Wheel Input**: Wheel button now works correctly to select highlighted options
- **Cleaned Up Legacy Code**: Removed old news section code that caused compilation errors

## 🔄 Changes
- Renamed project from `deskthing-f1` to `DeskThing-LightsOut` for better branding
- Updated all release packages to reflect new project name
- Added repository metadata to manifest for proper DeskThing discovery
- Updated manifest version and GitHub repository URLs

## 📦 Package Information
- **Package Name**: DeskThing-LightsOut
- **Version**: 1.0.9
- **Platforms**: Windows, Linux, macOS
- **DeskThing Requirements**: Server >=0.11.0, Client >=0.11.2

## 🔧 Technical Details
### Modified Files
- `src/App.tsx`: Updated moveSelection function and added info-menu UI rendering
- `package.json`: Updated project name to DeskThing-LightsOut
- `dist/manifest.json`: Updated version, repository metadata, and URLs

### Code Improvements
- Added proper onClick handlers for info menu options
- Improved navigation state management for info menu view
- Synchronized index selection with option display

## 📋 Known Limitations
None at this time.

## 🚀 Installation
Download `DeskThing-LightsOut-v1.0.9.zip` and import into DeskThing via the app installation interface.

## 📞 Support
For issues or feature requests, please visit: https://github.com/DSOLT-BITS/RaceThing

---

**Previous Version**: v1.0.8 (Info menu UI was present but non-functional)
