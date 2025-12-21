# Event Social Mobile App - Development Guide

Complete setup and development guide for the Event Social mobile application.

## Prerequisites

Before starting, ensure you have:

- **Node.js** 16.x or higher
- **npm** or **yarn** package manager
- **Expo CLI** installed globally (`npm install -g expo-cli`)
- **Git** for version control
- **Code Editor** (VS Code recommended)

### Platform-Specific Requirements

#### iOS Development (Mac only)
- macOS 10.15 or higher
- Xcode 12 or higher
- iOS Simulator
- CocoaPods (`sudo gem install cocoapods`)

#### Android Development
- Android Studio
- Android SDK
- Android Emulator or physical device
- Java Development Kit (JDK) 11

## Initial Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Emscoding/event-social-app.git
cd event-social-app/mobile
```

### 2. Install Dependencies

```bash
npm install
```

This will install all required dependencies including:
- React Native & Expo
- Navigation libraries
- Mapbox GL
- Socket.IO client
- And more...

### 3. Configure Environment

Create or update `app.config.js` with your settings:

```javascript
export default {
  expo: {
    extra: {
      apiUrl: process.env.API_URL || 'http://localhost:3000',
      mapboxToken: 'pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg',
    },
  },
};
```

### 4. Start Development Server

```bash
npm start
```

This opens Expo DevTools in your browser.

### 5. Run on Device/Simulator

#### iOS Simulator (Mac only)
```bash
npm run ios
```

Or press `i` in the Expo DevTools terminal.

#### Android Emulator
```bash
npm run android
```

Or press `a` in the Expo DevTools terminal.

#### Physical Device
1. Install Expo Go app from App Store or Play Store
2. Scan QR code from Expo DevTools
3. App will load on your device

## Development Workflow

### Project Structure

Understanding the codebase:

```
src/
├── navigation/          # App navigation setup
├── screens/            # Full-screen components
├── components/         # Reusable UI components
├── services/           # API, Socket, Location services
├── hooks/              # Custom React hooks
├── context/            # React Context providers
└── utils/              # Helper functions, constants
```

### Making Changes

1. **Create a new branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```

2. **Make your changes** to the relevant files

3. **Test thoroughly** on both iOS and Android

4. **Commit your changes:**
   ```bash
   git add .
   git commit -m "Description of changes"
   ```

5. **Push to GitHub:**
   ```bash
   git push origin feature/your-feature-name
   ```

### Hot Reloading

The app supports Fast Refresh:
- Save any file to see changes instantly
- React components reload without losing state
- Press `r` in terminal to manually reload

### Debugging

#### Console Logs
- Use `console.log()` for debugging
- View logs in Expo DevTools or terminal

#### React DevTools
```bash
npm install -g react-devtools
react-devtools
```

#### Network Debugging
- Open Expo DevTools
- Click "Debug" to open Chrome DevTools
- View Network tab for API calls

#### Common Issues

**Metro bundler error:**
```bash
expo start -c  # Clear cache
```

**Dependency issues:**
```bash
rm -rf node_modules
npm install
```

**iOS build issues:**
```bash
cd ios && pod install && cd ..
```

## API Integration

### Backend Setup

Ensure backend is running:

```bash
cd ../backend  # Navigate to backend directory
npm install
npm start      # Start backend server
```

### API Configuration

For local development:

- **iOS Simulator:** `http://localhost:3000`
- **Android Emulator:** `http://10.0.2.2:3000`
- **Physical Device:** `http://YOUR_COMPUTER_IP:3000`

Update `app.config.js` accordingly.

### Testing API Calls

Use tools like Postman to test backend endpoints before integrating.

## Location Services

### Testing Location

#### iOS Simulator
1. Open Simulator
2. Features → Location → Custom Location
3. Enter coordinates (e.g., 37.7749, -122.4194)

#### Android Emulator
1. Open emulator
2. Click "..." (Extended controls)
3. Location → Set location
4. Enter coordinates

### Location Permissions

The app automatically requests permissions. To reset:

- **iOS:** Settings → Privacy → Location Services → Event Social
- **Android:** Settings → Apps → Event Social → Permissions

## Mapbox Configuration

### Mapbox Token

The app uses Mapbox for maps. Token is configured in `app.config.js`.

To use your own token:

1. Create account at [mapbox.com](https://mapbox.com)
2. Get your access token
3. Update `mapboxToken` in `app.config.js`

### Map Styles

Change map style in `EventMapScreen.js`:

```javascript
<Mapbox.MapView
  styleURL="mapbox://styles/mapbox/streets-v12"
  // or: light-v11, dark-v11, satellite-v9, outdoors-v12
/>
```

## Socket.IO Real-time Features

### Testing WebSocket

1. Ensure backend Socket.IO server is running
2. Open two devices/simulators
3. Log in to both
4. Check into same event
5. Observe real-time location updates

### Socket Events

Monitor socket events in services/socket.js:

```javascript
socket.on('connect', () => console.log('Connected'));
socket.on('userMoved', (data) => console.log('User moved:', data));
```

## Styling

### Design System

Colors are defined in `utils/constants.js`:

```javascript
export const COLORS = {
  primary: '#6366f1',
  secondary: '#8b5cf6',
  // ... more colors
};
```

### Responsive Design

Use React Native's Dimensions API:

```javascript
import { Dimensions } from 'react-native';
const { width, height } = Dimensions.get('window');
```

## Testing

### Manual Testing Checklist

- [ ] Authentication (login/register/logout)
- [ ] Event discovery and details
- [ ] Event check-in with location validation
- [ ] Real-time map with user markers
- [ ] Messaging functionality
- [ ] Profile editing
- [ ] Settings and privacy controls
- [ ] Location permissions
- [ ] Network error handling

### Testing on Multiple Devices

1. Test on both iOS and Android
2. Test on different screen sizes
3. Test with poor network conditions
4. Test location accuracy
5. Test real-time features with multiple users

## Building for Production

### Pre-build Checklist

- [ ] Update version in `app.json`
- [ ] Set production API URL
- [ ] Test thoroughly
- [ ] Update app icons and splash screen
- [ ] Review privacy policies

### iOS Build

```bash
expo build:ios
```

Follow prompts for:
- Apple ID
- Bundle identifier
- Distribution certificate
- Provisioning profile

### Android Build

```bash
expo build:android
```

Choose APK or AAB format.

### App Store Submission

1. **iOS:**
   - Use Application Loader or Transporter
   - Upload to App Store Connect
   - Submit for review

2. **Android:**
   - Upload to Google Play Console
   - Complete store listing
   - Submit for review

## Performance Optimization

### Tips

- Use `React.memo()` for expensive components
- Implement `FlatList` pagination for long lists
- Optimize images (compress, use appropriate sizes)
- Lazy load screens with React.lazy()
- Profile with React DevTools Profiler

### Monitoring

- Enable Hermes for better performance
- Use Flipper for debugging
- Monitor memory usage
- Track app crashes

## Security Best Practices

- Never commit secrets to Git
- Use environment variables
- Implement proper authentication
- Validate all user inputs
- Use HTTPS for all API calls
- Implement rate limiting
- Handle sensitive data securely

## Resources

### Documentation

- [React Native Docs](https://reactnative.dev/)
- [Expo Docs](https://docs.expo.dev/)
- [React Navigation](https://reactnavigation.org/)
- [Mapbox GL](https://github.com/rnmapbox/maps)
- [Socket.IO Client](https://socket.io/docs/v4/client-api/)

### Community

- React Native Discord
- Stack Overflow
- GitHub Issues

### Tools

- [Expo Snack](https://snack.expo.dev/) - Online playground
- [React Native Debugger](https://github.com/jhen0409/react-native-debugger)
- [Reactotron](https://github.com/infinitered/reactotron)

## Troubleshooting

### Common Errors

**"Unable to resolve module"**
```bash
npm install
expo start -c
```

**"Invariant Violation: Module AppRegistry is not registered"**
```bash
rm -rf node_modules
npm install
expo start -c
```

**Mapbox not displaying**
- Check Mapbox token
- Verify internet connection
- Check map permissions

**Location not updating**
- Check location permissions
- Ensure location services enabled
- Verify API is receiving updates

### Getting Help

1. Check this guide
2. Review code comments
3. Search GitHub issues
4. Ask in team chat
5. Contact senior developers

## Contributing

1. Follow code style guide
2. Write clear commit messages
3. Test thoroughly before PR
4. Document new features
5. Update this guide if needed

## Maintenance

### Regular Tasks

- Update dependencies monthly
- Review and fix deprecation warnings
- Monitor crash reports
- Update documentation
- Refactor old code

### Updating Dependencies

```bash
npm outdated  # Check for updates
npm update    # Update minor versions
npm install <package>@latest  # Major updates
```

## Contact

For questions or support, contact the development team.

---

Happy coding! 🚀
