export default {
  expo: {
    name: "Event Social",
    slug: "event-social-mobile",
    version: "1.0.0",
    orientation: "portrait",
    icon: "./assets/icon.png",
    userInterfaceStyle: "automatic",
    splash: {
      image: "./assets/splash.png",
      resizeMode: "contain",
      backgroundColor: "#ffffff"
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: "com.emscoding.eventsocial"
    },
    android: {
      package: "com.emscoding.eventsocial",
      adaptiveIcon: {
        foregroundImage: "./assets/adaptive-icon.png",
        backgroundColor: "#ffffff"
      }
    },
    plugins: [
      "expo-location",
      [
        "@rnmapbox/maps",
        {
          RNMapboxMapsDownloadToken: "pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg"
        }
      ]
    ],
    extra: {
      apiUrl: process.env.API_URL || 'http://localhost:3000',
      mapboxToken: 'pk.eyJ1IjoiZW1yaWNrayIsImEiOiJjbWpmNGloNHMwbzI2M2Rva2Z1bGlyaDB2In0.C_iBnkx_d5LwTLcnuC1UJg',
    }
  }
};
