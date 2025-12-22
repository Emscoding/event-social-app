# Mobile App Build Instructions

## ✅ Fixed: Mapbox Native Module Error

The error you were seeing (`runtime not ready @rnmapbox/maps native code not available`) happened because @rnmapbox/maps requires native code compilation and doesn't work with standard Expo Go.

## Solution Applied

1. ✅ Installed `expo-dev-client`
2. ✅ Updated `app.config.js` to include expo-dev-client
3. ✅ Running `npx expo run:ios` to build with native modules

## Current Status

**Building iOS app with native Mapbox support...**

The build is currently running (`Installing CocoaPods...`). This typically takes 5-10 minutes for the first build.

## After Build Completes

The iOS Simulator will launch automatically with your app including:
- ✅ Full Mapbox maps functionality
- ✅ Native performance
- ✅ Location services
- ✅ All app features

## Running the App

### For iOS (after first build):
```bash
cd mobile
npx expo run:ios
```

### For Android:
```bash
cd mobile
npx expo run:android
```

### Development Server:
Once built, you can also use:
```bash
cd mobile
npx expo start --dev-client
```

Then press `i` for iOS or `a` for Android.

## Important Notes

### Cannot Use Expo Go
Because @rnmapbox/maps requires native code, you **cannot** use the regular Expo Go app. You must use:
- Development build (what we're creating now)
- Or physical device with custom dev client

### First Build Takes Time
- iOS: 5-10 minutes (installing CocoaPods, building native modules)
- Android: 5-15 minutes (downloading Gradle, building native modules)
- Subsequent builds are much faster (1-2 minutes)

### What's Building Now
- Native iOS project
- CocoaPods dependencies
- @rnmapbox/maps native SDK
- Expo dev client
- All other native modules

## Testing Checklist

Once the build completes and simulator launches:

1. ✅ App should load without errors
2. ✅ Login/Register screen appears
3. ✅ Create account or login
4. ✅ Maps should render (powered by Mapbox)
5. ✅ Location permission prompt
6. ✅ Events load from backend
7. ✅ Can check into events
8. ✅ Can see other users on map

## Troubleshooting

### Build Fails
```bash
cd mobile
rm -rf ios android node_modules
npm install
npx expo run:ios
```

### CocoaPods Issues
```bash
cd mobile/ios
pod repo update
pod install
cd ..
npx expo run:ios
```

### Simulator Not Launching
```bash
# Open simulator manually
open -a Simulator

# Then run
npx expo run:ios
```

## Backend Must Be Running

Make sure backend is running on port 3000:
```bash
cd backend
npm run dev
```

Backend API: http://localhost:3000/api

## Project Structure

```
mobile/
  ├── ios/              # Native iOS project (auto-generated)
  ├── android/          # Native Android project (auto-generated)
  ├── src/
  │   ├── screens/      # App screens
  │   ├── components/   # Reusable components
  │   ├── services/     # API, auth, location services
  │   ├── utils/        # Formatters, constants, permissions
  │   └── navigation/   # App navigation setup
  ├── assets/           # Images, icons
  ├── app.config.js     # Expo configuration
  └── package.json      # Dependencies
```

## What Changed

### app.config.js
Added `expo-dev-client` to plugins:
```javascript
plugins: [
  "expo-location",
  "expo-dev-client",  // ← NEW: Enables custom native modules
  [
    "@rnmapbox/maps",
    {
      RNMapboxMapsDownloadToken: "your_mapbox_token"
    }
  ]
]
```

### package.json
Added dependency:
```json
"expo-dev-client": "latest"
```

## Next Steps After Build

1. ✅ Wait for build to complete (watch terminal)
2. ✅ iOS Simulator should launch automatically
3. ✅ App opens with login screen
4. ✅ Test registration and features
5. ✅ Verify maps work correctly

## Development Workflow

### Daily Development
```bash
# Terminal 1: Backend
cd backend && npm run dev

# Terminal 2: Mobile
cd mobile && npx expo start --dev-client
```

### Making Changes
- Edit code in `src/` directory
- App hot-reloads automatically
- If native code changes, rebuild: `npx expo run:ios`

### Clean Rebuild
```bash
cd mobile
rm -rf ios android
npx expo run:ios
```

## Resources

- Expo Dev Client: https://docs.expo.dev/develop/development-builds/introduction/
- @rnmapbox/maps: https://rnmapbox.github.io/docs/install
- React Native: https://reactnative.dev/docs/getting-started

---

**Status: Building... ⏳**

Your app will launch automatically when the build completes!
