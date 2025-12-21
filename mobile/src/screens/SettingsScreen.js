import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  StyleSheet,
  Alert,
} from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { LoadingSpinner } from '../components/LoadingSpinner';
import { get, put } from '../services/api';
import { ENDPOINTS, COLORS } from '../utils/constants';

export const SettingsScreen = () => {
  const { user, updateUser } = useAuth();
  const [settings, setSettings] = useState({
    visibility: true,
    messaging: true,
    invisibleMode: false,
    locationSharing: true,
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      const response = await get(ENDPOINTS.USERS.SETTINGS);
      if (response.settings) {
        setSettings(response.settings);
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateSetting = async (key, value) => {
    try {
      setIsSaving(true);
      
      const newSettings = {
        ...settings,
        [key]: value,
      };
      
      setSettings(newSettings);

      await put(ENDPOINTS.USERS.SETTINGS, { settings: newSettings });
      
    } catch (error) {
      // Revert on error
      setSettings(settings);
      Alert.alert('Error', error.message || 'Failed to update settings');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return <LoadingSpinner text="Loading settings..." />;
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Privacy</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Profile Visibility</Text>
            <Text style={styles.settingDescription}>
              Allow others to see your profile
            </Text>
          </View>
          <Switch
            value={settings.visibility}
            onValueChange={(value) => updateSetting('visibility', value)}
            disabled={isSaving}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Messaging</Text>
            <Text style={styles.settingDescription}>
              Allow others to send you messages
            </Text>
          </View>
          <Switch
            value={settings.messaging}
            onValueChange={(value) => updateSetting('messaging', value)}
            disabled={isSaving}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>

        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Invisible Mode</Text>
            <Text style={styles.settingDescription}>
              Hide your presence from others
            </Text>
          </View>
          <Switch
            value={settings.invisibleMode}
            onValueChange={(value) => updateSetting('invisibleMode', value)}
            disabled={isSaving}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Location</Text>
        
        <View style={styles.settingItem}>
          <View style={styles.settingInfo}>
            <Text style={styles.settingLabel}>Location Sharing</Text>
            <Text style={styles.settingDescription}>
              Share your location with others at events
            </Text>
          </View>
          <Switch
            value={settings.locationSharing}
            onValueChange={(value) => updateSetting('locationSharing', value)}
            disabled={isSaving}
            trackColor={{ false: COLORS.border, true: COLORS.primary }}
            thumbColor={COLORS.white}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Version</Text>
          <Text style={styles.infoValue}>1.0.0</Text>
        </View>

        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>Age Requirement</Text>
          <Text style={styles.infoValue}>18+</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.privacyNote}>
          ℹ️ Your privacy is important to us. Location data is fuzzed for privacy and only shared when you're checked into an event.
        </Text>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundSecondary,
  },
  section: {
    backgroundColor: COLORS.white,
    marginTop: 16,
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  settingInfo: {
    flex: 1,
    marginRight: 16,
  },
  settingLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: 4,
  },
  settingDescription: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  infoLabel: {
    fontSize: 16,
    color: COLORS.text,
  },
  infoValue: {
    fontSize: 16,
    color: COLORS.textSecondary,
  },
  privacyNote: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
});
