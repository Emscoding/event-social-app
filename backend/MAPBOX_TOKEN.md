# Mapbox Access Token

For integrating maps in the frontend/mobile apps, use this Mapbox token:

```
pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg
```

## Usage

### Web (JavaScript)
```javascript
mapboxgl.accessToken = 'pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg';
const map = new mapboxgl.Map({
  container: 'map',
  style: 'mapbox://styles/mapbox/streets-v12',
  center: [-74.5, 40],
  zoom: 9
});
```

### React Native
```javascript
import MapboxGL from "@rnmapbox/maps";

MapboxGL.setAccessToken('pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg');
```

### iOS (Swift)
```swift
MGLAccountManager.accessToken = "pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg"
```

### Android (Java/Kotlin)
```kotlin
Mapbox.getInstance(context, "pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg")
```

## Features Available

With this token, you can use:
- **Street Maps**: Display base maps with streets and locations
- **Satellite Imagery**: Show satellite/aerial views
- **Markers**: Place custom markers for users and events
- **Clustering**: Group nearby markers
- **Navigation**: Show directions between points
- **Geocoding**: Convert addresses to coordinates
- **Real-time Updates**: Update user locations dynamically

## Map Styles

Popular styles for this app:
- `mapbox://styles/mapbox/streets-v12` - Standard street map
- `mapbox://styles/mapbox/outdoors-v12` - For outdoor events
- `mapbox://styles/mapbox/light-v11` - Light theme
- `mapbox://styles/mapbox/dark-v11` - Dark theme
- `mapbox://styles/mapbox/satellite-streets-v12` - Hybrid view

## Example: Showing Event Attendees

```javascript
// Add markers for checked-in users
users.forEach(user => {
  new mapboxgl.Marker({ color: '#FF0000' })
    .setLngLat([user.longitude, user.latitude])
    .setPopup(new mapboxgl.Popup().setHTML(`<h3>${user.displayName}</h3>`))
    .addTo(map);
});

// Add marker for event location
new mapboxgl.Marker({ color: '#0000FF' })
  .setLngLat([event.longitude, event.latitude])
  .setPopup(new mapboxgl.Popup().setHTML(`<h3>${event.name}</h3>`))
  .addTo(map);
```

## Important Notes

1. **Rate Limits**: Free tier includes 50,000 map loads per month
2. **Attribution**: Always include Mapbox attribution on the map
3. **Privacy**: This token is public and safe to use in client-side code
4. **Usage Monitoring**: Monitor usage at https://account.mapbox.com/

## Alternative: Google Maps

If you prefer Google Maps instead, you'll need to:
1. Get a Google Maps API key
2. Enable Maps SDK for your platform
3. Set up billing (includes free tier)

## Documentation

- Mapbox GL JS: https://docs.mapbox.com/mapbox-gl-js/
- Mapbox Mobile: https://docs.mapbox.com/ios/ or https://docs.mapbox.com/android/
- React Native Mapbox: https://github.com/rnmapbox/maps

---

**Token**: `pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg`

**Account**: emrick

Ready to use immediately! 🗺️
