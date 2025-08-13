#!/bin/bash
set -e

echo "🧹 Cleaning React Native iOS build and caches..."

# Remove node_modules
rm -rf node_modules

# Reinstall JS dependencies first (needed for pod install)
echo "📥 Installing npm packages..."
npm install  # or yarn install

# Remove iOS Pods and Podfile.lock
cd ios
rm -rf Pods Podfile.lock
echo "📦 Installing CocoaPods..."
pod install
cd ..

# Clear Metro bundler cache
echo "🧽 Clearing Metro cache..."
rm -rf /tmp/metro-*
npx react-native start --reset-cache & sleep 2 && kill $!

# Clear Xcode DerivedData
echo "🗑 Clearing Xcode DerivedData..."
rm -rf ~/Library/Developer/Xcode/DerivedData

# Rebuild iOS
echo "🚀 Building iOS app..."
npx react-native run-ios

echo "✅ Clean build completed!"
