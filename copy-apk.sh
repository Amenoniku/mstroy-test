#!/bin/bash

# MStroy TreeView - Copy APK Script
# This script copies an existing APK file to the project root with timestamp

set -e  # Exit on any error

echo "📱 MStroy TreeView - Copy APK to project root"

# APK source path
APK_SOURCE="mstroy-mobile/platforms/android/app/build/outputs/apk/debug/app-debug.apk"

# Check if APK exists
if [ ! -f "$APK_SOURCE" ]; then
    echo "❌ Error: APK file not found at $APK_SOURCE"
    echo "💡 Please run ./build-android.sh first to build the APK"
    echo ""
    echo "Available commands:"
    echo "  ./build-android.sh    - Build APK from scratch"
    echo "  npm run cordova:build:android - Build via npm script"
    exit 1
fi

# Get APK size and info
APK_SIZE=$(ls -lh "$APK_SOURCE" | awk '{print $5}')
APK_DATE=$(ls -l "$APK_SOURCE" | awk '{print $6, $7, $8}')

echo "✅ Found APK file:"
echo "📍 Source: $APK_SOURCE"
echo "📏 Size: $APK_SIZE"
echo "📅 Modified: $APK_DATE"

# Generate timestamp for new filename
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
APK_NAME="mstroy-treeview-${TIMESTAMP}.apk"

# Copy APK to project root
cp "$APK_SOURCE" "$APK_NAME"

echo ""
echo "✅ APK copied successfully!"
echo "📦 New location: $(pwd)/$APK_NAME"
echo "📏 File size: $APK_SIZE"

echo ""
echo "🚀 Ready to install:"
echo "💡 Android Device: adb install $APK_NAME"
echo "🖥️  Emulator: Drag & drop $APK_NAME into emulator window"
echo "📱 Manual: Transfer $APK_NAME to device and install"

echo ""
echo "📋 App details:"
echo "   Package: com.mstroy.treeview"
echo "   Name: MStroy TreeView"
echo "   Version: 1.0.0"
echo "   Min Android: 5.1 (API 22)"
echo "   Target Android: 12+ (API 35)"
