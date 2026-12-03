import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { ShieldCheck, FileCheck } from 'lucide-react-native';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';
import { isValidFSSAI, isValidGST, isValidPAN } from '../../utils/validators';

export const Step6LegalDocumentsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [fssaiNumber, setFssaiNumber] = useState(
    restaurant?.legalDocuments?.fssaiNumber || ''
  );
  const [fssaiExpiryDate, setFssaiExpiryDate] = useState(
    restaurant?.legalDocuments?.fssaiExpiryDate || ''
  );

  const [hasGST, setHasGST] = useState(
    Boolean(restaurant?.legalDocuments?.gstNumber)
  );
  const [gstNumber, setGstNumber] = useState(
    restaurant?.legalDocuments?.gstNumber || ''
  );

  const [panNumber, setPanNumber] = useState(
    restaurant?.legalDocuments?.panNumber || ''
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const err: Record<string, string> = {};

    // FSSAI
    if (!fssaiNumber.trim() || !isValidFSSAI(fssaiNumber)) {
      err.fssaiNumber = 'Please enter a valid 14-digit FSSAI license number';
    }
    if (!fssaiExpiryDate.trim()) {
      err.fssaiExpiryDate = 'Please enter FSSAI certificate expiry date (MM/YYYY)';
    }

    // PAN
    if (!panNumber.trim() || !isValidPAN(panNumber)) {
      err.panNumber = 'Please enter a valid 10-character PAN (e.g. ABCDE1234F)';
    }

    // GST
    if (hasGST) {
      if (!gstNumber.trim() || !isValidGST(gstNumber)) {
        err.gstNumber = 'Please enter a valid 15-character GSTIN';
      }
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    try {
      await saveStep(6, {
        legalDocuments: {
          fssaiNumber: fssaiNumber.trim(),
          fssaiExpiryDate: fssaiExpiryDate.trim(),
          panNumber: panNumber.trim().toUpperCase(),
          gstNumber: hasGST ? gstNumber.trim().toUpperCase() : undefined,
        },
        currentStep: 7,
      });

      navigation.navigate('Step7RestaurantImages');
    } catch (e: any) {
      console.error('[Step6] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save legal documents to database. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={6} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Legal & Regulatory Compliance</Text>
          <Text style={styles.sectionSub}>
            Indian food safety regulations (FSSAI) and tax compliance details required for merchant verification.
          </Text>

          {/* FSSAI SECTION */}
          <Card variant="outlined" style={styles.sectionCard}>
            <View style={styles.cardTitleRow}>
              <ShieldCheck size={20} color={Colors.primary} />
              <Text style={styles.cardTitle}>FSSAI Food License *</Text>
            </View>

            <Input
              label="14-Digit FSSAI Registration Number"
              required
              placeholder="e.g. 13621014000182"
              keyboardType="number-pad"
              maxLength={14}
              value={fssaiNumber}
              onChangeText={(t) => {
                setFssaiNumber(t);
                if (errors.fssaiNumber) setErrors({ ...errors, fssaiNumber: '' });
              }}
              error={errors.fssaiNumber}
            />

            <Input
              label="FSSAI Expiry Date"
              required
              placeholder="MM/YYYY or DD/MM/YYYY"
              value={fssaiExpiryDate}
              onChangeText={(t) => {
                setFssaiExpiryDate(t);
                if (errors.fssaiExpiryDate) setErrors({ ...errors, fssaiExpiryDate: '' });
              }}
              error={errors.fssaiExpiryDate}
            />
          </Card>

          {/* PAN CARD SECTION */}
          <Card variant="outlined" style={styles.sectionCard}>
            <View style={styles.cardTitleRow}>
              <FileCheck size={20} color={Colors.primary} />
              <Text style={styles.cardTitle}>Business / Proprietor PAN *</Text>
            </View>

            <Input
              label="PAN Card Number"
              required
              placeholder="e.g. ABCDE1234F"
              autoCapitalize="characters"
              maxLength={10}
              value={panNumber}
              onChangeText={(t) => {
                setPanNumber(t);
                if (errors.panNumber) setErrors({ ...errors, panNumber: '' });
              }}
              error={errors.panNumber}
            />
          </Card>

          {/* GSTIN SECTION */}
          <Card variant="outlined" style={styles.sectionCard}>
            <View style={styles.gstToggleRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>GST Registration</Text>
                <Text style={styles.helperText}>
                  {hasGST
                    ? 'Registered for Goods and Services Tax'
                    : 'Check if exempt (turnover under threshold)'}
                </Text>
              </View>
              <Switch
                value={hasGST}
                onValueChange={setHasGST}
                trackColor={{ false: '#CBD5E1', true: Colors.primaryLight }}
                thumbColor={hasGST ? Colors.primary : '#F1F5F9'}
              />
            </View>

            {hasGST && (
              <View style={{ marginTop: Spacing.md }}>
                <Input
                  label="15-Digit GSTIN Number"
                  required
                  placeholder="e.g. 36AABCU9603R1ZM"
                  autoCapitalize="characters"
                  maxLength={15}
                  value={gstNumber}
                  onChangeText={(t) => {
                    setGstNumber(t);
                    if (errors.gstNumber) setErrors({ ...errors, gstNumber: '' });
                  }}
                  error={errors.gstNumber}
                />
              </View>
            )}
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
  sectionCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: '#FFFFFF',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  helperText: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  gstToggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});
