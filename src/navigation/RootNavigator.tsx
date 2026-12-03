import React from 'react';
import { View, ActivityIndicator, StyleSheet, Text } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { Step2RestaurantInfoScreen } from '../screens/onboarding/Step2RestaurantInfoScreen';
import { Step3OwnerInfoScreen } from '../screens/onboarding/Step3OwnerInfoScreen';
import { Step4RestaurantAddressScreen } from '../screens/onboarding/Step4RestaurantAddressScreen';
import { Step5BusinessInfoScreen } from '../screens/onboarding/Step5BusinessInfoScreen';
import { Step6LegalDocumentsScreen } from '../screens/onboarding/Step6LegalDocumentsScreen';
import { Step7RestaurantImagesScreen } from '../screens/onboarding/Step7RestaurantImagesScreen';
import { Step8BankDetailsScreen } from '../screens/onboarding/Step8BankDetailsScreen';
import { Step9ReviewSubmitScreen } from '../screens/onboarding/Step9ReviewSubmitScreen';
import { VerificationStatusScreen } from '../screens/onboarding/VerificationStatusScreen';
import { TabNavigator } from './TabNavigator';
import { useAuth } from '../context/AuthContext';
import { useRestaurant } from '../context/RestaurantContext';
import { Colors } from '../constants/theme';

const Stack = createNativeStackNavigator();

export const RootNavigator: React.FC = () => {
  const { user, isLoading: isAuthLoading } = useAuth();
  const { restaurant, isLoading: isRestaurantLoading } = useRestaurant();

  if (isAuthLoading || (user && isRestaurantLoading)) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={Colors.primary} />
        <Text style={styles.loadingText}>Loading ONE BUDDY Food Partner...</Text>
      </View>
    );
  }

  // 1. Unauthenticated users must Sign In or Register first
  if (!user) {
    return (
      <Stack.Navigator
        key="auth-stack"
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Register" component={RegisterScreen} />
      </Stack.Navigator>
    );
  }

  // 2. Authenticated users route based on onboarding & verification status
  const status = restaurant?.onboardingStatus || 'draft';
  let initialRoute = 'Step2RestaurantInfo';

  if (status === 'approved') {
    // Verified partners enter the dashboard directly
    initialRoute = 'MainTabs';
  } else if (
    status === 'submitted' ||
    status === 'under_review' ||
    status === 'needs_changes' ||
    status === 'rejected'
  ) {
    initialRoute = 'VerificationStatus';
  } else if (restaurant?.currentStep && restaurant.currentStep > 2) {
    // Resume incomplete onboarding directly at the saved step
    switch (restaurant.currentStep) {
      case 3:
        initialRoute = 'Step3OwnerInfo';
        break;
      case 4:
        initialRoute = 'Step4RestaurantAddress';
        break;
      case 5:
        initialRoute = 'Step5BusinessInfo';
        break;
      case 6:
        initialRoute = 'Step6LegalDocuments';
        break;
      case 7:
        initialRoute = 'Step7RestaurantImages';
        break;
      case 8:
        initialRoute = 'Step8BankDetails';
        break;
      case 9:
        initialRoute = 'Step9ReviewSubmit';
        break;
      default:
        initialRoute = 'Step2RestaurantInfo';
    }
  }

  return (
    <Stack.Navigator
      key={`partner-stack-${user.uid}`}
      initialRouteName={initialRoute}
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
      }}
    >
      {/* Onboarding Steps 2 to 9 */}
      <Stack.Screen
        name="Step2RestaurantInfo"
        component={Step2RestaurantInfoScreen}
      />
      <Stack.Screen name="Step3OwnerInfo" component={Step3OwnerInfoScreen} />
      <Stack.Screen
        name="Step4RestaurantAddress"
        component={Step4RestaurantAddressScreen}
      />
      <Stack.Screen
        name="Step5BusinessInfo"
        component={Step5BusinessInfoScreen}
      />
      <Stack.Screen
        name="Step6LegalDocuments"
        component={Step6LegalDocumentsScreen}
      />
      <Stack.Screen
        name="Step7RestaurantImages"
        component={Step7RestaurantImagesScreen}
      />
      <Stack.Screen
        name="Step8BankDetails"
        component={Step8BankDetailsScreen}
      />
      <Stack.Screen
        name="Step9ReviewSubmit"
        component={Step9ReviewSubmitScreen}
      />

      {/* Verification Status Screen */}
      <Stack.Screen
        name="VerificationStatus"
        component={VerificationStatusScreen}
      />

      {/* Main Food Partner Dashboard (Only accessed when approved) */}
      <Stack.Screen name="MainTabs" component={TabNavigator} />
    </Stack.Navigator>
  );
};

const styles = StyleSheet.create({
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    fontSize: 14,
    color: Colors.textSecondary,
    fontWeight: '600',
  },
});
