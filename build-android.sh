#!/bin/bash

# MStroy TreeView - Android Build Script
# This script sets up the environment and builds the Android APK

set -e  # Exit on any error

echo "🚀 Starting MStroy TreeView Android build..."

# Set Android environment variables
export ANDROID_HOME=/home/ame/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin

# Check if Android SDK is available
if [ ! -d "$ANDROID_HOME" ]; then
    echo "❌ Error: Android SDK not found at $ANDROID_HOME"
    echo "Please install Android SDK or update ANDROID_HOME path"
    exit 1
fi

# Check if Java is available
if ! command -v java &> /dev/null; then
    echo "❌ Error: Java not found"
    echo "Please install Java 17 or higher"
    exit 1
fi

echo "✅ Environment check passed"
echo "📦 Android SDK: $ANDROID_HOME"
echo "☕ Java version: $(java --version | head -n1)"

# Build the web application for mobile
echo "🔨 Building web application for mobile..."
npm run build:mobile

# Prepare Cordova files
echo "📁 Preparing Cordova files..."
npm run cordova:prepare

# Change to Cordova directory
cd mstroy-mobile

# Clean previous build
echo "🧹 Cleaning previous build..."
cordova clean android

# Build Android APK
echo "🔨 Building Android APK..."
cordova build android

# Check if APK was created successfully
APK_PATH="platforms/android/app/build/outputs/apk/debug/app-debug.apk"
if [ -f "$APK_PATH" ]; then
    APK_SIZE=$(ls -lh "$APK_PATH" | awk '{print $5}')
    echo "✅ Build successful!"
    echo "📱 APK created: $APK_PATH"
    echo "📏 APK size: $APK_SIZE"

    # Copy APK to project root with timestamp
    cd ..
    TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
    APK_NAME="mstroy-treeview-${TIMESTAMP}.apk"
    cp "mstroy-mobile/$APK_PATH" "$APK_NAME"

    echo "📦 APK copied to project root: $APK_NAME"
    echo ""
    echo "🎉 MStroy TreeView Android app is ready!"
    echo "📱 APK location: $(pwd)/$APK_NAME"
    echo "💡 To install: adb install $APK_NAME"
    echo "🔗 Or drag & drop the APK file into Android Studio emulator"
else
    echo "❌ Build failed - APK not found"
    exit 1
fi
