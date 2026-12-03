import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Store, Utensils, MapPin } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';

export const Step7RestaurantImagesScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [storefrontText, setStorefrontText] = useState(
    (restaurant as any)?.storefrontDescription ||
    (restaurant?.photographs?.storefrontImages?.[0] ? 'Storefront signage confirmed' : '')
  );
  const [kitchenText, setKitchenText] = useState(
    (restaurant as any)?.kitchenDescription ||
    (restaurant?.photographs?.kitchenImages?.[0] ? 'Commercial kitchen setup' : '')
  );
  const [ambienceText, setAmbienceText] = useState(
    (restaurant as any)?.ambienceDescription ||
    (restaurant?.photographs?.restaurantImages?.[0] ? 'Dining & counter pickup ready' : '')
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    if (!storefrontText.trim()) {
      err.storefront = 'Please describe your storefront / entrance signage';
    }
    if (!kitchenText.trim()) {
      err.kitchen = 'Please describe your kitchen setup & hygiene standards';
    }
    if (!ambienceText.trim()) {
      err.ambience = 'Please describe your dining area or order pickup counter';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    try {
      await saveStep(7, {
        photographs: {
          restaurantImages: [ambienceText.trim()],
          kitchenImages: [kitchenText.trim()],
          storefrontImages: [storefrontText.trim()],
        },
        // Store text descriptions directly
        ...({
          storefrontDescription: storefrontText.trim(),
          kitchenDescription: kitchenText.trim(),
          ambienceDescription: ambienceText.trim(),
        } as any),
        currentStep: 8,
      });

      navigation.navigate('Step8BankDetails');
    } catch (e: any) {
      console.error('[Step7] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save outlet descriptions to database. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={7} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Outlet & Kitchen Information</Text>
          <Text style={styles.sectionSub}>
            Provide physical store entrance details, kitchen setup, and pickup counter information for rider dispatch.
          </Text>

          {/* STOREFRONT DESCRIPTION */}
          <Card variant="outlined" style={styles.fieldCard}>
            <View style={styles.cardHeaderRow}>
              <Store size={20} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>1. Storefront & Signage Board *</Text>
                <Text style={styles.cardSubtitle}>
                  Main entrance text, building landmarks, and name board details
                </Text>
              </View>
            </View>

            <Input
              label=""
              placeholder="e.g. Royal Mehfil - Main Road Entrance, 1st Floor, Beside HDFC Bank ATM"
              value={storefrontText}
              onChangeText={(t) => {
                setStorefrontText(t);
                if (errors.storefront) setErrors({ ...errors, storefront: '' });
              }}
              multiline
              numberOfLines={2}
              style={{ height: 60 }}
              error={errors.storefront}
            />
          </Card>

          {/* KITCHEN SETUP */}
          <Card variant="outlined" style={styles.fieldCard}>
            <View style={styles.cardHeaderRow}>
              <Utensils size={20} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>2. Kitchen & Food Prep Setup *</Text>
                <Text style={styles.cardSubtitle}>
                  Commercial burners, tandoor, prep counter & refrigeration capacity
                </Text>
              </View>
            </View>

            <Input
              label=""
              placeholder="e.g. 4 commercial burners, 1 charcoal tandoor, stainless steel prep counters, deep freezer"
              value={kitchenText}
              onChangeText={(t) => {
                setKitchenText(t);
                if (errors.kitchen) setErrors({ ...errors, kitchen: '' });
              }}
              multiline
              numberOfLines={2}
              style={{ height: 60 }}
              error={errors.kitchen}
            />
          </Card>

          {/* AMBIENCE & PICKUP STATION */}
          <Card variant="outlined" style={styles.fieldCard}>
            <View style={styles.cardHeaderRow}>
              <MapPin size={20} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>3. Counter & Dining Pickup Details *</Text>
                <Text style={styles.cardSubtitle}>
                  Dedicated rider handover station, waiting area, or seating capacity
                </Text>
              </View>
            </View>

            <Input
              label=""
              placeholder="e.g. Ground floor express order parcel handover desk with dedicated delivery executive counter"
              value={ambienceText}
              onChangeText={(t) => {
                setAmbienceText(t);
                if (errors.ambience) setErrors({ ...errors, ambience: '' });
              }}
              multiline
              numberOfLines={2}
              style={{ height: 60 }}
              error={errors.ambience}
            />
          </Card>

          <View style={styles.btnRow}>
            <Button
              title="Back"
              variant="outline"
              onPress={() => navigation.goBack()}
              style={{ flex: 1 }}
            />
            <Button
              title="Save & Continue"
              variant="primary"
              onPress={handleNext}
              loading={isSaving}
              style={{ flex: 2 }}
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  sectionHeader: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  sectionSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 18,
  },
  fieldCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: '#FFFFFF',
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.xs,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  cardSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
    marginBottom: 4,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});
