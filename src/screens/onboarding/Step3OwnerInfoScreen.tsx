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
import { Colors, Spacing, Typography } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';
import { isValidEmail, isValidIndianPhone } from '../../utils/validators';

export const Step3OwnerInfoScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [ownerName, setOwnerName] = useState(restaurant?.ownerName || '');
  const [ownerMobile, setOwnerMobile] = useState(restaurant?.ownerMobile || '');
  const [ownerEmail, setOwnerEmail] = useState(restaurant?.ownerEmail || '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    if (!ownerName.trim() || ownerName.trim().length < 3) {
      err.ownerName = 'Please enter full owner name (at least 3 characters)';
    }
    if (!ownerMobile.trim() || !isValidIndianPhone(ownerMobile)) {
      err.ownerMobile = 'Please enter a valid 10-digit mobile number';
    }
    if (!ownerEmail.trim() || !isValidEmail(ownerEmail)) {
      err.ownerEmail = 'Please enter a valid personal or business email address';
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    try {
      await saveStep(3, {
        ownerName: ownerName.trim(),
        ownerMobile: ownerMobile.trim(),
        ownerEmail: ownerEmail.trim().toLowerCase(),
        currentStep: 4,
      });

      navigation.navigate('Step4RestaurantAddress');
    } catch (e: any) {
      console.error('[Step3] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save owner details to database. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={3} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Authorized Owner Information</Text>
          <Text style={styles.sectionSub}>
            Provide primary proprietor or managing director contact details for communications, legal verification, and payouts.
          </Text>

          <Card variant="flat" style={styles.infoCard}>
            <Text style={styles.infoCardText}>
              ℹ️ These details will be used for legal agreements, official compliance, and payout receipts.
            </Text>
          </Card>

          <Input
            label="Owner / Managing Director Full Name"
            required
            placeholder="e.g. Vikramaditya Rao"
            value={ownerName}
            onChangeText={(t) => {
              setOwnerName(t);
              if (errors.ownerName) setErrors({ ...errors, ownerName: '' });
            }}
            error={errors.ownerName}
          />

          <Input
            label="Owner Mobile Number"
            required
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
            maxLength={10}
            value={ownerMobile}
            onChangeText={(t) => {
              setOwnerMobile(t);
              if (errors.ownerMobile) setErrors({ ...errors, ownerMobile: '' });
            }}
            error={errors.ownerMobile}
            helperText="Direct line for critical order escalation"
          />

          <Input
            label="Owner Email Address"
            required
            placeholder="owner@restaurant.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={ownerEmail}
            onChangeText={(t) => {
              setOwnerEmail(t);
              if (errors.ownerEmail) setErrors({ ...errors, ownerEmail: '' });
            }}
            error={errors.ownerEmail}
            helperText="Monthly financial statements and tax invoices will be sent here"
          />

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
  infoCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: Spacing.lg,
  },
  infoCardText: {
    fontSize: 12,
    color: Colors.textSecondary,
    lineHeight: 17,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});

