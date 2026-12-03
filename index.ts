// Disable Expo Router RN navigation warning in SDK 56+
if (typeof process !== 'undefined' && process.env) {
  process.env.EXPO_ROUTER_DISABLE_RN_NAVIGATION_CHECK = '1';
}

import { registerRootComponent } from 'expo';
import App from './App';

registerRootComponent(App);
