# Event Social Mobile App - Architecture Overview

## Application Flow

```
┌─────────────────────────────────────────────────────────────┐
│                         App.js                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │              AuthProvider (Context)                    │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │         NavigationContainer                      │  │  │
│  │  │  ┌────────────────────────────────────────┐    │  │  │
│  │  │  │        AppNavigator                     │    │  │  │
│  │  │  │  ┌──────────────────────────────────┐  │    │  │  │
│  │  │  │  │  Auth? → MainTabs : AuthScreen   │  │    │  │  │
│  │  │  │  └──────────────────────────────────┘  │    │  │  │
│  │  │  └────────────────────────────────────────┘    │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

## Navigation Structure

```
MainTabs (Bottom Tab Navigator)
├── Events Tab (Stack Navigator)
│   ├── EventsList
│   ├── EventDetails
│   └── EventMap (Real-time)
│
├── Messages Tab (Stack Navigator)
│   ├── ConversationsList
│   └── Chat
│
└── Profile Tab (Stack Navigator)
    ├── ProfileMain
    └── Settings
```

## Data Flow

### Authentication Flow
```
AuthScreen
    ↓ (login/register)
AuthService
    ↓ (API call)
Backend API
    ↓ (JWT token)
Storage Service
    ↓ (persist)
AuthContext
    ↓ (update state)
App re-renders → MainTabs
```

### Location Tracking Flow
```
EventMapScreen
    ↓ (startTracking)
useLocation Hook
    ↓ (getCurrentLocation)
Location Service
    ↓ (expo-location)
Device GPS
    ↓ (coordinates)
Socket Service
    ↓ (emit locationUpdate)
Backend WebSocket
    ↓ (broadcast)
Other Users' Devices
```

### Real-time Messaging Flow
```
ChatScreen (User A)
    ↓ (send message)
API Service
    ↓ (POST /messages/send)
Backend API
    ↓ (save & emit via socket)
Socket Service
    ↓ (on newMessage)
ChatScreen (User B)
    ↓ (update UI)
MessageBubble Component
```

## Component Hierarchy

### Screen Components
```
AuthScreen
├── TextInput (email)
├── TextInput (password)
├── TouchableOpacity (submit)
└── LoadingSpinner (conditional)

EventsScreen
├── LocationPermission (conditional)
├── LoadingSpinner (conditional)
└── FlatList
    └── EventCard (items)

EventMapScreen
├── Mapbox.MapView
│   ├── Mapbox.Camera
│   ├── Mapbox.PointAnnotation (event)
│   ├── Mapbox.PointAnnotation (user)
│   └── Mapbox.PointAnnotation[] (other users)
├── View (controls)
└── View (status bar)

ChatScreen
├── FlatList (messages)
│   └── MessageBubble (items)
└── View (input container)
    ├── TextInput
    └── TouchableOpacity (send)
```

## Service Layer Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Screens Layer                        │
│  (EventsScreen, ChatScreen, ProfileScreen, etc.)        │
└────────────────────┬────────────────────────────────────┘
                     │ uses
┌────────────────────▼────────────────────────────────────┐
│                   Hooks Layer                            │
│  (useAuth, useLocation, useSocket)                      │
└────────────────────┬────────────────────────────────────┘
                     │ uses
┌────────────────────▼────────────────────────────────────┐
│                 Services Layer                           │
│  ┌─────────────┬──────────────┬─────────────────────┐  │
│  │ API Service │ Socket Service│ Location Service   │  │
│  │             │               │                     │  │
│  │  - axios    │  - socket.io  │  - expo-location   │  │
│  │  - JWT      │  - real-time  │  - tracking        │  │
│  │  - CRUD     │  - events     │  - permissions     │  │
│  └─────────────┴──────────────┴─────────────────────┘  │
└────────────────────┬────────────────────────────────────┘
                     │ uses
┌────────────────────▼────────────────────────────────────┐
│              Storage & Utils Layer                       │
│  - AsyncStorage (tokens, user data)                     │
│  - Constants (API URLs, colors)                         │
│  - Formatters (dates, distances)                        │
│  - Permissions (location helpers)                       │
└─────────────────────────────────────────────────────────┘
```

## State Management

### Context-based State
```
AuthContext
├── user (object)
├── isLoading (boolean)
├── isAuthenticated (boolean)
├── login (function)
├── register (function)
├── logout (function)
└── updateUser (function)
```

### Local State (per screen)
```
EventsScreen
├── events[] (from API)
├── isLoading
├── isRefreshing
└── location (from useLocation)

EventMapScreen
├── users[] (from API + Socket)
├── isLoading
└── location, isTracking (from useLocation)

ChatScreen
├── messages[] (from API + Socket)
├── inputText
└── isSending
```

## API Integration

### Endpoints Structure
```
/api
├── /auth
│   ├── POST /login
│   ├── POST /register
│   ├── POST /refresh
│   └── GET /profile
│
├── /events
│   ├── GET /nearby (with lat/lng)
│   ├── GET /:id
│   ├── POST /:id/checkin
│   └── POST /:id/checkout
│
├── /users
│   ├── GET /:id
│   ├── PUT /profile
│   ├── GET /settings
│   └── PUT /settings
│
├── /messages
│   ├── GET /conversations
│   ├── GET /:conversationId
│   └── POST /send
│
└── /location
    ├── POST /update
    └── GET /event/:eventId/users
```

### WebSocket Events
```
Client → Server
├── joinEvent (eventId)
├── leaveEvent (eventId)
└── locationUpdate (eventId, lat, lng)

Server → Client
├── userJoined (user)
├── userLeft (userId)
├── userMoved (userId, location)
└── newMessage (message)
```

## Security Architecture

### Authentication
```
1. User logs in → receives JWT token
2. Token stored in AsyncStorage
3. API interceptor adds token to all requests
4. Backend validates token
5. 401 response → auto-logout
```

### Privacy Features
```
Location Fuzzing
├── Real location: (37.7749, -122.4194)
└── Fuzzed location: (37.7751, -122.4192)
    (random offset within 50m radius)

Privacy Settings
├── visibility (show profile)
├── messaging (allow messages)
├── invisibleMode (hide presence)
└── locationSharing (share location)
```

## Performance Optimizations

### List Rendering
- FlatList with `keyExtractor`
- `windowSize` optimization
- Pull-to-refresh
- Pagination support structure

### Real-time Updates
- Debounced location updates (15 seconds)
- Socket.IO automatic reconnection
- Efficient marker updates (map only changed positions)

### State Updates
- React.memo for expensive components
- useCallback for event handlers
- Batch state updates where possible

## Error Handling

```
Try-Catch Flow
├── Network Error
│   └── Show: "Check your internet connection"
│
├── 401 Unauthorized
│   └── Auto-logout → Navigate to AuthScreen
│
├── 400 Validation Error
│   └── Show: specific error message
│
└── Generic Error
    └── Show: "Something went wrong"
```

## File Size Analysis

```
Configuration:     ~2 KB
Utils:            ~10 KB
Services:         ~15 KB
Context/Hooks:    ~10 KB
Components:       ~12 KB
Screens:          ~40 KB
Navigation:        ~5 KB
Documentation:    ~20 KB
──────────────────────
Total:           ~114 KB
```

## Development Workflow

```
1. Start Dev Server
   └── npm start

2. Run on Platform
   ├── iOS: npm run ios
   └── Android: npm run android

3. Make Changes
   └── Hot reload updates automatically

4. Test Features
   ├── Authentication
   ├── Event Discovery
   ├── Real-time Map
   ├── Messaging
   └── Profile

5. Build Production
   ├── iOS: expo build:ios
   └── Android: expo build:android
```

## Deployment Checklist

- [ ] Update version in app.json
- [ ] Set production API URL
- [ ] Add app icons (1024x1024)
- [ ] Add splash screen
- [ ] Test on physical devices
- [ ] Review privacy policies
- [ ] Test all features
- [ ] Build release versions
- [ ] Submit to app stores

---

This architecture provides a scalable, maintainable, and production-ready mobile application.
