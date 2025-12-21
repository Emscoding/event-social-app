import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import AppNavigator from './src/navigation/AppNavigator';
import Mapbox from '@rnmapbox/maps';
import Constants from 'expo-constants';

// Configure Mapbox
Mapbox.setAccessToken(Constants.expoConfig.extra.mapboxToken);

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </AuthProvider>
  );
}
