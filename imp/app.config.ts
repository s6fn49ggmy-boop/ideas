import type { ExpoConfig } from 'expo/config';
import brand from './brand.json';

// The app's name lives in brand.json so a rename is a one-line change.
const config: ExpoConfig = {
  name: brand.name,
  slug: brand.slug,
  scheme: brand.scheme,
  version: '0.1.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'dark',
  backgroundColor: '#000000',
  ios: {
    supportsTablet: false,
    bundleIdentifier: brand.bundleId,
    usesAppleSignIn: true,
    infoPlist: {
      NSPhotoLibraryUsageDescription: 'Pick a profile photo from your library.',
      NSCameraUsageDescription: 'Take a profile photo.',
    },
  },
  android: {
    package: brand.bundleId,
    adaptiveIcon: {
      backgroundColor: '#000000',
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundImage: './assets/android-icon-background.png',
      monochromeImage: './assets/android-icon-monochrome.png',
    },
    predictiveBackGestureEnabled: false,
  },
  web: { favicon: './assets/favicon.png', output: 'single' },
  plugins: [
    // The browser demo is published as one self-contained page, so no lazy route chunks.
    ['expo-router', process.env.EXPO_PUBLIC_DEMO === '1' ? { asyncRoutes: { web: false } } : {}],
    ['expo-splash-screen', { image: './assets/splash-icon.png', imageWidth: 120, backgroundColor: '#000000' }],
    'expo-font',
    'expo-image',
    'expo-web-browser',
    'expo-apple-authentication',
    ['expo-image-picker', { photosPermission: 'Pick a profile photo from your library.' }],
  ],
  experiments: { typedRoutes: true },
};

export default config;
