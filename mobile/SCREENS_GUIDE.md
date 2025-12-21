# Event Social Mobile App - Screens Guide

Visual guide to all screens in the application.

---

## 📱 Authentication Flow

### 1. AuthScreen (Login)
```
┌─────────────────────────────────────┐
│                                     │
│              🎉                     │
│         Event Social                │
│         Welcome back!               │
│                                     │
│  Email                              │
│  ┌───────────────────────────────┐ │
│  │ Enter your email              │ │
│  └───────────────────────────────┘ │
│                                     │
│  Password                           │
│  ┌───────────────────────────────┐ │
│  │ Enter your password           │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │        Sign In                │ │
│  └───────────────────────────────┘ │
│                                     │
│   Don't have an account? Sign Up   │
│                                     │
└─────────────────────────────────────┘
```

### 2. AuthScreen (Register)
```
┌─────────────────────────────────────┐
│                                     │
│              🎉                     │
│         Event Social                │
│      Join the community             │
│                                     │
│  Name                               │
│  ┌───────────────────────────────┐ │
│  │ Enter your name               │ │
│  └───────────────────────────────┘ │
│                                     │
│  Email                              │
│  ┌───────────────────────────────┐ │
│  │ Enter your email              │ │
│  └───────────────────────────────┘ │
│                                     │
│  Password                           │
│  ┌───────────────────────────────┐ │
│  │ Enter your password           │ │
│  └───────────────────────────────┘ │
│                                     │
│  Confirm Password                   │
│  ┌───────────────────────────────┐ │
│  │ Confirm your password         │ │
│  └───────────────────────────────┘ │
│                                     │
│  ┌───────────────────────────────┐ │
│  │      Create Account           │ │
│  └───────────────────────────────┘ │
│                                     │
│  Already have an account? Sign In  │
│                                     │
└─────────────────────────────────────┘
```

---

## 🎉 Events Tab

### 3. EventsScreen
```
┌─────────────────────────────────────┐
│ ← Nearby Events                     │
│   📍 37.7749, -122.4194            │
├─────────────────────────────────────┤
│                                     │
│ ┌─────────────────────────────────┐│
│ │ [Event Image]                   ││
│ │                                 ││
│ │ Music Festival 2024             ││
│ │ 📅 Dec 25, 2024                ││
│ │ 🕐 6:00 PM                     ││
│ │ 📍 2.5km away                  ││
│ │ 👥 150 attending               ││
│ └─────────────────────────────────┘│
│                                     │
│ ┌─────────────────────────────────┐│
│ │ [Event Image]                   ││
│ │                                 ││
│ │ Tech Meetup                     ││
│ │ 📅 Dec 26, 2024                ││
│ │ 🕐 7:30 PM                     ││
│ │ 📍 1.2km away                  ││
│ │ 👥 45 attending                ││
│ └─────────────────────────────────┘│
│                                     │
│ ┌─────────────────────────────────┐│
│ │ [Event Image]                   ││
│ │                                 ││
│ │ Food Festival                   ││
│ │ 📅 Dec 27, 2024                ││
│ │ 🕐 5:00 PM                     ││
│ │ 📍 3.8km away                  ││
│ │ 👥 230 attending               ││
│ └─────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
│   🎉      💬      👤              │
│  Events  Messages Profile          │
└─────────────────────────────────────┘
```

### 4. EventDetailsScreen
```
┌─────────────────────────────────────┐
│ ← Event Details                     │
├─────────────────────────────────────┤
│                                     │
│ ╔═══════════════════════════════╗ │
│ ║    [Event Banner Image]       ║ │
│ ║                               ║ │
│ ╚═══════════════════════════════╝ │
│                                     │
│  Music Festival 2024                │
│                                     │
│  📅 DATE                            │
│     Dec 25, 2024                    │
│                                     │
│  🕐 TIME                            │
│     6:00 PM                         │
│                                     │
│  📍 LOCATION                        │
│     Golden Gate Park                │
│     2.5km away                      │
│                                     │
│  👥 ATTENDEES                       │
│     150 people attending            │
│                                     │
│  About                              │
│  Join us for an amazing evening    │
│  of live music, food, and fun!     │
│  Multiple stages featuring local   │
│  and international artists.        │
│                                     │
│  ┌─────────────────────────────┐  │
│  │       Check In              │  │
│  └─────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
```

### 5. EventMapScreen (Real-time)
```
┌─────────────────────────────────────┐
│ ← Event Map                         │
├─────────────────────────────────────┤
│ ┌─────────────────────────────────┐│
│ │ 👥 12 people nearby       🟢    ││
│ └─────────────────────────────────┘│
│                                     │
│ ╔═══════════════════════════════╗ │
│ ║         [MAP VIEW]            ║ │
│ ║                               ║ │
│ ║   JD    🎉      AB            ║ │
│ ║         ↑                     ║ │
│ ║       Event    MK             ║ │
│ ║                               ║ │
│ ║   TC            📍            ║ │
│ ║              You (blue dot)   ║ │
│ ║         SR                    ║ │
│ ║                   KL          ║ │
│ ║                               ║ │
│ ║    PQ                         ║ │
│ ╚═══════════════════════════════╝ │
│                            ┌───┐  │
│                            │📍 │  │
│                            └───┘  │
│                            ┌───┐  │
│                            │🎉 │  │
│                            └───┘  │
│                                     │
└─────────────────────────────────────┘
```

---

## 💬 Messages Tab

### 6. ConversationsScreen
```
┌─────────────────────────────────────┐
│ ← Messages                          │
├─────────────────────────────────────┤
│                                     │
│ ┌─[JD]──────────────────────3 min─┐│
│ │ John Doe                         ││
│ │ 📍 Music Festival 2024           ││
│ │ Hey! Are you here?            [2]││
│ └──────────────────────────────────┘│
│                                     │
│ ┌─[AB]──────────────────────1 hr──┐│
│ │ Alice Brown                      ││
│ │ 📍 Tech Meetup                   ││
│ │ Great talk today!                ││
│ └──────────────────────────────────┘│
│                                     │
│ ┌─[MK]─────────────────────2 hrs──┐│
│ │ Mike Kim                         ││
│ │ 📍 Food Festival                 ││
│ │ Thanks for the recommendation!   ││
│ └──────────────────────────────────┘│
│                                     │
│ ┌─[SR]────────────────────1 day───┐│
│ │ Sarah Rodriguez                  ││
│ │ 📍 Art Exhibition                ││
│ │ See you there!                   ││
│ └──────────────────────────────────┘│
│                                     │
└─────────────────────────────────────┘
│   🎉      💬      👤              │
│  Events  Messages Profile          │
└─────────────────────────────────────┘
```

### 7. ChatScreen
```
┌─────────────────────────────────────┐
│ ← John Doe                          │
├─────────────────────────────────────┤
│                                     │
│           John Doe                  │
│      ┌─────────────────────┐       │
│      │ Hey! Are you at the │       │
│      │ festival?           │       │
│      └─────────────────────┘       │
│           3:45 PM                   │
│                                     │
│  ┌─────────────────────┐           │
│  │ Yes! Just arrived.  │           │
│  │ Where are you?      │           │
│  └─────────────────────┘           │
│        3:46 PM                      │
│                                     │
│           John Doe                  │
│      ┌─────────────────────┐       │
│      │ Near the main stage │       │
│      └─────────────────────┘       │
│           3:47 PM                   │
│                                     │
│  ┌─────────────────────┐           │
│  │ On my way!          │           │
│  └─────────────────────┘           │
│        3:48 PM                      │
│                                     │
│                                     │
│                                     │
│                                     │
├─────────────────────────────────────┤
│ ┌───────────────────────────┐ [➤] │
│ │ Type a message...         │     │
│ └───────────────────────────┘     │
└─────────────────────────────────────┘
```

---

## 👤 Profile Tab

### 8. ProfileScreen
```
┌─────────────────────────────────────┐
│ ← Profile                           │
├─────────────────────────────────────┤
│                                     │
│            ┌──────┐                 │
│            │  JD  │                 │
│            └──────┘                 │
│          John Doe                   │
│      john.doe@email.com            │
│                                     │
├─────────────────────────────────────┤
│  Profile Information         [Edit] │
│                                     │
│  Name                               │
│  John Doe                           │
│                                     │
│  Bio                                │
│  Music enthusiast and tech geek.   │
│  Love exploring new places and     │
│  meeting new people!               │
│                                     │
│  Interests                          │
│  Music, Technology, Food           │
│                                     │
├─────────────────────────────────────┤
│  ⚙️ Settings                    ›   │
├─────────────────────────────────────┤
│  ┌─────────────────────────────┐  │
│  │        Logout               │  │
│  └─────────────────────────────┘  │
│                                     │
└─────────────────────────────────────┘
│   🎉      💬      👤              │
│  Events  Messages Profile          │
└─────────────────────────────────────┘
```

### 9. SettingsScreen
```
┌─────────────────────────────────────┐
│ ← Settings                          │
├─────────────────────────────────────┤
│  Privacy                            │
│                                     │
│  Profile Visibility                 │
│  Allow others to see your profile   │
│                              [ON] ▓ │
│                                     │
│  Messaging                          │
│  Allow others to send you messages  │
│                              [ON] ▓ │
│                                     │
│  Invisible Mode                     │
│  Hide your presence from others     │
│                             [OFF] ░ │
│                                     │
├─────────────────────────────────────┤
│  Location                           │
│                                     │
│  Location Sharing                   │
│  Share your location at events      │
│                              [ON] ▓ │
│                                     │
├─────────────────────────────────────┤
│  About                              │
│                                     │
│  Version                  1.0.0     │
│  Age Requirement          18+       │
│                                     │
├─────────────────────────────────────┤
│  ℹ️ Your privacy is important to   │
│  us. Location data is fuzzed for   │
│  privacy and only shared when      │
│  you're checked into an event.     │
│                                     │
└─────────────────────────────────────┘
```

---

## 🎯 Special Screens

### 10. LocationPermission
```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│            ┌──────┐                 │
│            │  📍  │                 │
│            └──────┘                 │
│                                     │
│    Location Permission Required     │
│                                     │
│  We need your location to show     │
│  nearby events and connect you     │
│  with people at those events.      │
│                                     │
│  ┌─────────────────────────────┐  │
│  │     Enable Location         │  │
│  └─────────────────────────────┘  │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

### 11. LoadingSpinner
```
┌─────────────────────────────────────┐
│                                     │
│                                     │
│                                     │
│                                     │
│              ⟳ ⟲                   │
│                                     │
│          Loading events...          │
│                                     │
│                                     │
│                                     │
│                                     │
└─────────────────────────────────────┘
```

---

## 🎨 Design Elements

### Color Scheme
```
Primary:    #6366f1 (Indigo)    ▓▓▓▓▓
Secondary:  #8b5cf6 (Purple)    ▓▓▓▓▓
Success:    #10b981 (Green)     ▓▓▓▓▓
Danger:     #ef4444 (Red)       ▓▓▓▓▓
Warning:    #f59e0b (Orange)    ▓▓▓▓▓
Info:       #3b82f6 (Blue)      ▓▓▓▓▓
```

### Typography
```
Headers:    Bold, 24-32px
Body:       Regular, 16px
Secondary:  Regular, 14px
Captions:   Regular, 12px
```

### Spacing
```
XS:  4px   ▓
S:   8px   ▓▓
M:   16px  ▓▓▓▓
L:   24px  ▓▓▓▓▓▓
XL:  32px  ▓▓▓▓▓▓▓▓
```

---

## 📱 Navigation Flow

```
App Launch
    ↓
Is Authenticated?
    ├── No → AuthScreen
    │           ↓
    │        Login/Register
    │           ↓
    └── Yes → MainTabs
                ↓
        ┌───────┴───────┐
        ↓       ↓       ↓
    Events  Messages  Profile
        ↓       ↓       ↓
    Details  Chat   Settings
        ↓
    EventMap
```

---

## ✅ User Experience Flow

### Complete Event Check-in Flow
```
1. EventsScreen
   → User sees nearby events
   
2. Tap Event Card
   → Navigate to EventDetailsScreen
   
3. View Event Details
   → User reads about the event
   
4. Tap "Check In" Button
   → App validates distance
   → Shows success message
   
5. Navigate to EventMapScreen
   → Real-time map loads
   → User sees other attendees
   → Location sharing starts
   
6. Tap on another user marker
   → View user profile preview
   → Option to send message
   
7. Send Message
   → Navigate to ChatScreen
   → Real-time messaging
```

---

This comprehensive guide shows the complete user interface and experience of the Event Social mobile app!
