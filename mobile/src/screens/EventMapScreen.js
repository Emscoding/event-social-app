import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Alert, TouchableOpacity } from 'react-native';
import Mapbox from '@rnmapbox/maps';
import { useLocation } from '../hooks/useLocation';
import { useSocket } from '../hooks/useSocket';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { get } from '../services/api';
import { ENDPOINTS, COLORS, UI_CONFIG } from '../utils/constants';

export const EventMapScreen = ({ route }) => {
  const { event } = route.params;
  const [users, setUsers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const mapRef = useRef(null);
  const cameraRef = useRef(null);
  
  const {
    location,
    isTracking,
    startTracking,
    stopTracking,
  } = useLocation();
  
  const {
    isConnected,
    joinEvent,
    leaveEvent,
    sendLocationUpdate,
    onUserJoined,
    onUserLeft,
    onUserMoved,
    removeListener,
  } = useSocket();

  useEffect(() => {
    initializeMap();
    
    return () => {
      cleanup();
    };
  }, []);

  useEffect(() => {
    if (isConnected) {
      setupSocketListeners();
      joinEvent(event.id || event._id);
    }
  }, [isConnected]);

  useEffect(() => {
    if (location && isConnected) {
      sendLocationUpdate(
        event.id || event._id,
        location.latitude,
        location.longitude
      );
    }
  }, [location, isConnected]);

  const initializeMap = async () => {
    try {
      // Load nearby users
      await loadNearbyUsers();
      
      // Start location tracking
      await startTracking();
      
      setIsLoading(false);
    } catch (error) {
      console.error('Error initializing map:', error);
      Alert.alert('Error', 'Failed to initialize map');
      setIsLoading(false);
    }
  };

  const loadNearbyUsers = async () => {
    try {
      const response = await get(ENDPOINTS.LOCATION.NEARBY_USERS(event.id || event._id));
      setUsers(response.users || []);
    } catch (error) {
      console.error('Error loading nearby users:', error);
    }
  };

  const setupSocketListeners = () => {
    onUserJoined((data) => {
      console.log('User joined:', data);
      setUsers((prevUsers) => [...prevUsers, data.user]);
    });

    onUserLeft((data) => {
      console.log('User left:', data);
      setUsers((prevUsers) =>
        prevUsers.filter((u) => u.id !== data.userId && u._id !== data.userId)
      );
    });

    onUserMoved((data) => {
      console.log('User moved:', data);
      setUsers((prevUsers) =>
        prevUsers.map((u) =>
          u.id === data.userId || u._id === data.userId
            ? { ...u, location: data.location }
            : u
        )
      );
    });
  };

  const cleanup = () => {
    stopTracking();
    removeListener('userJoined');
    removeListener('userLeft');
    removeListener('userMoved');
    leaveEvent(event.id || event._id);
  };

  const centerOnEvent = () => {
    if (event.location && cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: [
          event.location.longitude || event.location.lng,
          event.location.latitude || event.location.lat,
        ],
        zoomLevel: UI_CONFIG.MAP_ZOOM,
        animationDuration: 1000,
      });
    }
  };

  const centerOnUser = () => {
    if (location && cameraRef.current) {
      cameraRef.current.setCamera({
        centerCoordinate: [location.longitude, location.latitude],
        zoomLevel: UI_CONFIG.MAP_ZOOM,
        animationDuration: 1000,
      });
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading map..." />;
  }

  const eventLocation = event.location
    ? [
        event.location.longitude || event.location.lng,
        event.location.latitude || event.location.lat,
      ]
    : null;

  return (
    <View style={styles.container}>
      <Mapbox.MapView
        ref={mapRef}
        style={styles.map}
        styleURL="mapbox://styles/mapbox/streets-v12"
      >
        <Mapbox.Camera
          ref={cameraRef}
          zoomLevel={UI_CONFIG.MAP_ZOOM}
          centerCoordinate={eventLocation || [0, 0]}
          animationMode="flyTo"
          animationDuration={1000}
        />

        {/* Event location marker */}
        {eventLocation && (
          <Mapbox.PointAnnotation
            id="event-location"
            coordinate={eventLocation}
          >
            <View style={styles.eventMarker}>
              <Text style={styles.eventMarkerText}>🎉</Text>
            </View>
          </Mapbox.PointAnnotation>
        )}

        {/* User's location */}
        {location && (
          <Mapbox.PointAnnotation
            id="user-location"
            coordinate={[location.longitude, location.latitude]}
          >
            <View style={styles.userMarker}>
              <View style={styles.userMarkerDot} />
            </View>
          </Mapbox.PointAnnotation>
        )}

        {/* Other users' markers */}
        {users.map((user) => {
          if (!user.location) return null;
          
          const coordinate = [
            user.location.longitude || user.location.lng,
            user.location.latitude || user.location.lat,
          ];

          return (
            <Mapbox.PointAnnotation
              key={user.id || user._id}
              id={`user-${user.id || user._id}`}
              coordinate={coordinate}
            >
              <View style={styles.otherUserMarker}>
                <Text style={styles.otherUserInitials}>
                  {(user.name || user.username || '?').substring(0, 2).toUpperCase()}
                </Text>
              </View>
            </Mapbox.PointAnnotation>
          );
        })}
      </Mapbox.MapView>

      {/* Map controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.controlButton}
          onPress={centerOnUser}
        >
          <Text style={styles.controlButtonText}>📍</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={styles.controlButton}
          onPress={centerOnEvent}
        >
          <Text style={styles.controlButtonText}>🎉</Text>
        </TouchableOpacity>
      </View>

      {/* Status bar */}
      <View style={styles.statusBar}>
        <Text style={styles.statusText}>
          {users.length} {users.length === 1 ? 'person' : 'people'} nearby
        </Text>
        {isTracking && (
          <View style={styles.trackingIndicator}>
            <View style={styles.trackingDot} />
            <Text style={styles.trackingText}>Tracking</Text>
          </View>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  eventMarker: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.primary,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  eventMarkerText: {
    fontSize: 24,
  },
  userMarker: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  userMarkerDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: COLORS.info,
    borderWidth: 3,
    borderColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  otherUserMarker: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: COLORS.secondary,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: COLORS.white,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  otherUserInitials: {
    color: COLORS.white,
    fontSize: 10,
    fontWeight: 'bold',
  },
  controls: {
    position: 'absolute',
    right: 16,
    bottom: 100,
    gap: 12,
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  controlButtonText: {
    fontSize: 24,
  },
  statusBar: {
    position: 'absolute',
    top: 16,
    left: 16,
    right: 16,
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 3,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.text,
  },
  trackingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  trackingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: COLORS.success,
    marginRight: 6,
  },
  trackingText: {
    fontSize: 12,
    color: COLORS.success,
    fontWeight: '600',
  },
});
