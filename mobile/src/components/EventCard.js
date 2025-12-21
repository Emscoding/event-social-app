import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { COLORS } from '../utils/constants';
import { formatDate, formatTime, formatDistanceMeters } from '../utils/formatters';

export const EventCard = ({ event, onPress }) => {
  const imageUrl = event.imageUrl || event.image?.url || 'https://via.placeholder.com/400x200';
  
  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <Image
        source={{ uri: imageUrl }}
        style={styles.image}
        resizeMode="cover"
      />
      
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {event.name || event.title}
        </Text>
        
        <View style={styles.infoRow}>
          <Text style={styles.icon}>📅</Text>
          <Text style={styles.infoText}>
            {formatDate(event.start || event.startDate)}
          </Text>
        </View>
        
        <View style={styles.infoRow}>
          <Text style={styles.icon}>🕐</Text>
          <Text style={styles.infoText}>
            {formatTime(event.start || event.startDate)}
          </Text>
        </View>
        
        {event.distance !== undefined && (
          <View style={styles.infoRow}>
            <Text style={styles.icon}>📍</Text>
            <Text style={styles.infoText}>
              {formatDistanceMeters(event.distance)} away
            </Text>
          </View>
        )}
        
        {event.attendees !== undefined && (
          <View style={styles.infoRow}>
            <Text style={styles.icon}>👥</Text>
            <Text style={styles.infoText}>
              {event.attendees} attending
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginVertical: 8,
    overflow: 'hidden',
    elevation: 3,
    shadowColor: COLORS.black,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  image: {
    width: '100%',
    height: 180,
    backgroundColor: COLORS.light,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 12,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  icon: {
    fontSize: 14,
    marginRight: 8,
  },
  infoText: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
});
