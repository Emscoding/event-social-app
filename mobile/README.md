# Event Social Mobile App

A React Native mobile app for event-based social networking with real-time location tracking and messaging.

## Features

- 🎉 **Event Discovery** - Browse and discover nearby events
- 📍 **Real-time Location** - Live map showing other attendees
- 💬 **Messaging** - Chat with people at the same event
- 🔒 **Privacy Controls** - Manage visibility and messaging settings
- 🗺️ **Mapbox Integration** - Beautiful, interactive maps
- ⚡ **Real-time Updates** - Socket.IO for live location and messages

## Tech Stack

- **React Native** with Expo SDK 50
- **React Navigation** for routing
- **Mapbox GL** for maps
- **Socket.IO Client** for real-time features
- **Axios** for API calls
- **AsyncStorage** for local data persistence
- **date-fns** for date formatting

## Prerequisites

- Node.js 16+ and npm/yarn
- Expo CLI (`npm install -g expo-cli`)
- iOS Simulator (Mac) or Android Emulator
- Backend API running (see backend documentation)

## Installation

1. **Navigate to mobile directory:**
   ```bash
   cd mobile
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment:**
   
   The app uses `app.config.js` for configuration. Update the API URL:
   
   ```javascript
   export default {
     expo: {
       extra: {
         apiUrl: 'http://your-api-url:3000', // Change this
         mapboxToken: 'pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg',
       },
     },
   };
   ```

4. **Start the development server:**
   ```bash
   npm start
   ```

5. **Run on a platform:**
   - **iOS:** Press `i` in the terminal or run `npm run ios`
   - **Android:** Press `a` in the terminal or run `npm run android`
   - **Web:** Press `w` in the terminal or run `npm run web`

## Project Structure

```
mobile/
├── App.js                  # Entry point
├── app.json               # Expo configuration
├── app.config.js          # Environment configuration
├── babel.config.js        # Babel configuration
├── package.json           # Dependencies
├── src/
│   ├── navigation/        # Navigation setup
│   │   └── AppNavigator.js
│   ├── screens/          # Screen components
│   │   ├── AuthScreen.js
│   │   ├── EventsScreen.js
│   │   ├── EventDetailsScreen.js
│   │   ├── EventMapScreen.js
│   │   ├── ConversationsScreen.js
│   │   ├── ChatScreen.js
│   │   ├── ProfileScreen.js
│   │   └── SettingsScreen.js
│   ├── components/       # Reusable components
│   │   ├── EventCard.js
│   │   ├── UserMarker.js
│   │   ├── MessageBubble.js
│   │   ├── LocationPermission.js
│   │   └── LoadingSpinner.js
│   ├── services/         # API and service layers
│   │   ├── api.js
│   │   ├── auth.js
│   │   ├── socket.js
│   │   ├── location.js
│   │   └── storage.js
│   ├── hooks/            # Custom React hooks
│   │   ├── useAuth.js
│   │   ├── useLocation.js
│   │   └── useSocket.js
│   ├── context/          # React context
│   │   └── AuthContext.js
│   ├── utils/            # Utility functions
│   │   ├── constants.js
│   │   ├── formatters.js
│   │   └── permissions.js
│   └── assets/           # Images and icons
└── README.md
```

## Key Features

### Authentication
- Login/Register with email and password
- JWT token management
- Auto-login on app launch
- Persistent auth state

### Event Discovery
- Location-based event search
- Pull-to-refresh
- Distance calculation
- Event details view
- Check-in with distance validation

### Real-time Map
- Mapbox GL integration
- Live user location markers
- Event location marker
- Custom map controls
- Smooth marker animations
- Real-time updates via WebSocket

### Messaging
- Event-locked conversations
- Real-time message delivery
- Typing indicators
- Message timestamps
- Distance validation

### Profile Management
- Edit profile information
- Update bio and interests
- Privacy settings
- Logout

### Privacy & Settings
- Profile visibility toggle
- Messaging control
- Invisible mode
- Location sharing control
- Fuzzed location for privacy

## Location Permissions

The app requires location permissions to function:

- **iOS:** Permissions are requested automatically
- **Android:** Permissions are requested automatically

The app handles permission denials gracefully and provides clear explanations.

## API Integration

The app connects to a backend API. Configure the URL in `app.config.js`:

- **Development:** `http://localhost:3000`
- **Production:** Your production API URL

All API requests include JWT authentication via Authorization header.

## WebSocket Events

The app uses Socket.IO for real-time features:

**Emitted Events:**
- `joinEvent` - Join event room
- `leaveEvent` - Leave event room
- `locationUpdate` - Send location update

**Listened Events:**
- `userJoined` - User checked into event
- `userLeft` - User left event
- `userMoved` - User location updated
- `newMessage` - New chat message

## Troubleshooting

### Mapbox not working
- Verify the Mapbox token in `app.config.js`
- Check that `@rnmapbox/maps` is installed correctly
- Run `npx expo prebuild` if needed

### API connection issues
- Ensure backend is running
- Check API URL in `app.config.js`
- For iOS simulator, use `http://localhost:3000`
- For Android emulator, use `http://10.0.2.2:3000`

### Location not working
- Check location permissions
- Ensure device has location services enabled
- For simulator/emulator, set a test location

## Building for Production

### iOS

1. Configure app in `app.json`
2. Run: `expo build:ios`
3. Follow Expo's build instructions
4. Submit to App Store

### Android

1. Configure app in `app.json`
2. Run: `expo build:android`
3. Follow Expo's build instructions
4. Submit to Google Play

## Development Tips

- Use Expo DevTools for debugging
- Enable Fast Refresh for quick iteration
- Use React DevTools for component inspection
- Check console logs for errors
- Test on both iOS and Android

## Support

For issues or questions:
- Check the documentation
- Review the code comments
- Contact the development team

## License

Proprietary - All rights reserved
