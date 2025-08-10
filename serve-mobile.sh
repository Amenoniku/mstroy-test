#!/bin/bash

# MStroy TreeView - Mobile Development Server Script
# This script starts a development server for testing the mobile app in browser

set -e  # Exit on any error

echo "🚀 Starting MStroy TreeView mobile development server..."

# Set Android environment variables (if needed for Cordova)
export ANDROID_HOME=/home/ame/Android/Sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/tools:$ANDROID_HOME/tools/bin

echo "📦 Building mobile web application..."
npm run build:mobile

echo "📁 Preparing Cordova files..."
npm run cordova:prepare

# Change to Cordova directory
cd mstroy-mobile

echo "🌐 Starting Cordova development server..."
echo "📱 The mobile app will be available at:"
echo "   http://localhost:8000"
echo ""
echo "💡 Tips:"
echo "   - Use Chrome DevTools to simulate mobile devices"
echo "   - Press Ctrl+C to stop the server"
echo "   - The server will automatically serve the mobile-optimized version"
echo ""

# Start the Cordova server
cordova serve
