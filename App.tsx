import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { AuthProvider } from './src/context/AuthContext';
import { RestaurantProvider } from './src/context/RestaurantContext';
import { OrderProvider } from './src/context/OrderContext';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <AuthProvider>
        <RestaurantProvider>
          <OrderProvider>
            <NavigationContainer>
              <RootNavigator />
            </NavigationContainer>
          </OrderProvider>
        </RestaurantProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
