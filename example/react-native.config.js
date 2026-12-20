module.exports = {
  dependencies: {
    // FIXME: The vector icon packages lack a `Package.swift` for Swift Package Manager.
    // On iOS, the native part only bundles fonts. The app can skip that step because
    // the icons load the fonts at runtime through `ExpoFontLoader` from `expo-font`.
    '@react-native-vector-icons/feather': {
      platforms: {
        ios: null,
      },
    },
    '@react-native-vector-icons/ionicons': {
      platforms: {
        ios: null,
      },
    },
    '@react-native-vector-icons/material-design-icons': {
      platforms: {
        ios: null,
      },
    },
  },
};
