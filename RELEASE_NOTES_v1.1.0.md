# DeskThing-LightsOut v1.1.0 Release Notes

**Release Date:** December 20, 2024

## Overview
Bug fixes and improvements to navigation, particularly for the Info Menu feature, ensuring smooth scrolling and option selection across all menu views.

## ✨ New Features
None in this release (focus on bug fixes and stability)

## 🐛 Bug Fixes
- **Fixed Info Menu Scrolling**: Arrow keys now properly navigate through all 5 info menu options
- **Fixed Selection Bounds**: Info menu now correctly limits index to available options (0-4)
- **Fixed Wheel Navigation**: Wheel scrolling now works correctly when browsing info menu options
- **Fixed Selection Handler**: Updated moveSelection function to handle info-menu view with proper array bounds

## 🔄 Changes
- Refactored moveSelection function to properly handle different view types with their respective list lengths
- Improved navigation logic to prevent out-of-bounds selection
- Enhanced key event handling for consistency across all views

## 📦 Package Information
- **Package Name**: DeskThing-LightsOut
- **Version**: 1.1.0
- **Platforms**: Windows, Linux, macOS
- **DeskThing Requirements**: Server >=0.11.0, Client >=0.11.2

## 🔧 Technical Details
### Modified Files
- `src/App.tsx`: Fixed moveSelection function to properly handle infoMenuOptions length
- `package.json`: Updated version to 1.1.0
- `deskthing/manifest.json`: Updated version to 1.1.0 and version_code to 110

### Code Improvements
- Separated update function logic for different view types
- Added explicit bounds checking for info-menu navigation
- Improved state management for infoMenuIndex selection

## 📋 Known Limitations
None at this time.

## 🚀 Installation
Download `DeskThing-LightsOut-v1.1.0.zip` and import into DeskThing via the app installation interface.

## 📞 Support
For issues or feature requests, please visit: https://github.com/DSOLT-BITS/RaceThing

---

**Previous Version**: v1.0.9 (Info menu had navigation issues with arrow keys and scrolling)
