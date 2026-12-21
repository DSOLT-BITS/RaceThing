# DeskThing-LightsOut v1.1.0 Release Notes

**Release Date:** December 20, 2024

## Overview
Bug fixes and improvements to navigation, particularly for the Info Menu feature. Enhanced menu structure with new views for track information, live updates, and weather conditions during active sessions.

## ✨ New Features
- **Track Information Screen**: Browse circuit details, records, and history for selected weekend
- **Live Updates Screen**: View real-time session status, lap count, and weather during active races
- **Weather Screen**: Check current weather conditions (temperature and precipitation) during sessions with fallback message during off-time
- **Info Menu Refactor**: Streamlined menu with 3 core options (track-info, live-updates, weather) with 2 additional slots for future features

## 🐛 Bug Fixes
- **Fixed Info Menu Scrolling**: Arrow keys now properly navigate through all menu options
- **Fixed Selection Bounds**: Info menu now correctly limits index to available options
- **Fixed Wheel Navigation**: Wheel scrolling now works correctly when browsing menu options
- **Fixed Selection Handler**: Updated moveSelection function to handle info-menu view with proper array bounds

## 🔄 Changes
- Refactored moveSelection function to properly handle different view types with their respective list lengths
- Improved navigation logic to prevent out-of-bounds selection
- Enhanced key event handling for consistency across all views
- Restructured Info Menu from 5 to 3 core options with extensibility for future features
- Removed session-results and calendar views (placeholder for new features)

## 📦 Package Information
- **Package Name**: DeskThing-LightsOut
- **Version**: 1.1.0
- **Platforms**: Windows, Linux, macOS
- **DeskThing Requirements**: Server >=0.11.0, Client >=0.11.2

## 🔧 Technical Details
### Modified Files
- `src/App.tsx`: 
  - Fixed moveSelection function for info-menu view
  - Added track-info, live-updates, and weather view renderers
  - Removed session-results and calendar views
  - Updated infoMenuOptions array
  - Enhanced view type definitions
- `package.json`: Version 1.1.0
- `deskthing/manifest.json`: Version 1.1.0 and version_code 110

### Code Improvements
- Separated update function logic for different view types
- Added explicit bounds checking for info-menu navigation
- Improved state management for infoMenuIndex selection
- Added conditional rendering for active vs. inactive session states

## 📋 Known Limitations
- Track circuit records data (fastest lap, fastest race lap, pit stop record) currently shows placeholder text pending data source integration
- 2 info menu slots reserved for future features (not yet implemented)

## 🚀 Installation
Download `DeskThing-LightsOut-v1.1.0.zip` and import into DeskThing via the app installation interface.

## 📞 Support
For issues or feature requests, please visit: https://github.com/DSOLT-BITS/RaceThing

---

**Previous Version**: v1.0.9 (Info menu had navigation issues with arrow keys and scrolling)
