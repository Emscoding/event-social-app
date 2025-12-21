import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { useLocation } from '../hooks/useLocation';
import { post, get } from '../services/api';
import { ENDPOINTS, COLORS, LOCATION_CONFIG } from '../utils/constants';
import { formatDate, formatTime, formatDistanceMeters, calculateDistance } from '../utils/formatters';

export const EventDetailsScreen = ({ route }) => {
  const { event: initialEvent } = route.params;
  const [event, setEvent] = useState(initialEvent);
  const [isLoading, setIsLoading] = useState(false);
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [canCheckIn, setCanCheckIn] = useState(false);
  const navigation = useNavigation();
  const { location, getCurrentLocation } = useLocation();

  useEffect(() => {
    loadEventDetails();
    checkDistance();
  }, []);

  const loadEventDetails = async () => {
    try {
      const response = await get(ENDPOINTS.EVENTS.DETAILS(event.id || event._id));
      setEvent(response.event);
      setIsCheckedIn(response.isCheckedIn || false);
    } catch (error) {
      console.error('Error loading event details:', error);
    }
  };

  const checkDistance = async () => {
    try {
      const loc = await getCurrentLocation();
      
      if (loc && event.location) {
        const distance = calculateDistance(
          loc.latitude,
          loc.longitude,
          event.location.latitude || event.location.lat,
          event.location.longitude || event.location.lng
        );
        
        setCanCheckIn(distance <= LOCATION_CONFIG.CHECKIN_RADIUS);
      }
    } catch (error) {
      console.error('Error checking distance:', error);
    }
  };

  const handleCheckIn = async () => {
    if (!canCheckIn) {
      Alert.alert(
        'Too Far Away',
        `You must be within ${LOCATION_CONFIG.CHECKIN_RADIUS}m of the event to check in.`
      );
      return;
    }

    try {
      setIsLoading(true);
      
      const loc = await getCurrentLocation();
      
      await post(ENDPOINTS.EVENTS.CHECKIN(event.id || event._id), {
        latitude: loc.latitude,
        longitude: loc.longitude,
      });
      
      setIsCheckedIn(true);
      Alert.alert('Success', 'You have checked into the event!');
      
      // Navigate to event map
      navigation.navigate('EventMap', { event });
    } catch (error) {
      Alert.alert('Error', error.message || 'Failed to check in');
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewMap = () => {
    navigation.navigate('EventMap', { event });
  };

  if (isLoading) {
    return <LoadingSpinner text="Checking in..." />;
  }

  const imageUrl = event.imageUrl || event.image?.url || 'https://via.placeholder.com/400x300';

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />

      <View style={styles.content}>
        <Text style={styles.title}>{event.name || event.title}</Text>

        <View style={styles.section}>
          <View style={styles.infoRow}>
            <Text style={styles.icon}>📅</Text>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Date</Text>
              <Text style={styles.infoText}>
                {formatDate(event.start || event.startDate)}
              </Text>
            </View>
          </View>

          <View style={styles.infoRow}>
            <Text style={styles.icon}>🕐</Text>
            <View style={styles.infoContent}>
              <Text style={styles.infoLabel}>Time</Text>
              <Text style={styles.infoText}>
                {formatTime(event.start || event.startDate)}
              </Text>
            </View>
          </View>

          {event.location && (
            <View style={styles.infoRow}>
              <Text style={styles.icon}>📍</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoText}>
                  {event.location.name || event.location.address || 'Location unavailable'}
                </Text>
                {event.distance !== undefined && (
                  <Text style={styles.distanceText}>
                    {formatDistanceMeters(event.distance)} away
                  </Text>
                )}
              </View>
            </View>
          )}

          {event.attendees !== undefined && (
            <View style={styles.infoRow}>
              <Text style={styles.icon}>👥</Text>
              <View style={styles.infoContent}>
                <Text style={styles.infoLabel}>Attendees</Text>
                <Text style={styles.infoText}>
                  {event.attendees} people attending
                </Text>
              </View>
            </View>
          )}
        </View>

        {event.description && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>About</Text>
            <Text style={styles.description}>{event.description}</Text>
          </View>
        )}

        {!isCheckedIn ? (
          <TouchableOpacity
            style={[
              styles.button,
              !canCheckIn && styles.buttonDisabled,
            ]}
            onPress={handleCheckIn}
            disabled={!canCheckIn}
          >
            <Text style={styles.buttonText}>
              {canCheckIn ? 'Check In' : 'Too Far to Check In'}
            </Text>
          </TouchableOpacity>
        ) : (
          <View>
            <View style={styles.checkedInBadge}>
              <Text style={styles.checkedInText}>✓ Checked In</Text>
            </View>
            <TouchableOpacity
              style={styles.button}
              onPress={handleViewMap}
            >
              <Text style={styles.buttonText}>View Event Map</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  image: {
    width: '100%',
    height: 300,
    backgroundColor: COLORS.light,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 20,
  },
  section: {
    marginBottom: 24,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  icon: {
    fontSize: 20,
    marginRight: 12,
    marginTop: 2,
  },
  infoContent: {
    flex: 1,
  },
  infoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  infoText: {
    fontSize: 16,
    color: COLORS.text,
  },
  distanceText: {
    fontSize: 14,
    color: COLORS.primary,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: COLORS.textSecondary,
    lineHeight: 24,
  },
  button: {
    backgroundColor: COLORS.primary,
    padding: 16,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonDisabled: {
    backgroundColor: COLORS.textSecondary,
  },
  buttonText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
  checkedInBadge: {
    backgroundColor: COLORS.success,
    padding: 12,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
  },
  checkedInText: {
    color: COLORS.white,
    fontSize: 16,
    fontWeight: '600',
  },
});
