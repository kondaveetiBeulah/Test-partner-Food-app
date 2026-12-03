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
import { Landmark, ShieldAlert } from 'lucide-react-native';
import { Colors, Spacing, Typography } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';
import { isValidAccountNumber, isValidIFSC } from '../../utils/validators';

export const Step8BankDetailsScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [accountHolderName, setAccountHolderName] = useState(
    restaurant?.bankDetails?.accountHolderName || restaurant?.ownerName || ''
  );
  const [accountNumber, setAccountNumber] = useState(
    restaurant?.bankDetails?.accountNumber || ''
  );
  const [confirmAccountNumber, setConfirmAccountNumber] = useState(
    restaurant?.bankDetails?.accountNumber || ''
  );
  const [ifscCode, setIfscCode] = useState(
    restaurant?.bankDetails?.ifscCode || ''
  );
  const [bankName, setBankName] = useState(
    restaurant?.bankDetails?.bankName || ''
  );

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const err: Record<string, string> = {};

    if (!accountHolderName.trim() || accountHolderName.trim().length < 3) {
      err.accountHolderName = 'Please enter valid account holder name as per bank records';
    }
    if (!accountNumber.trim() || !isValidAccountNumber(accountNumber)) {
      err.accountNumber = 'Please enter a valid bank account number (9 to 18 digits)';
    }
    if (confirmAccountNumber.trim() !== accountNumber.trim()) {
      err.confirmAccountNumber = 'Account numbers do not match';
    }
    if (!ifscCode.trim() || !isValidIFSC(ifscCode)) {
      err.ifscCode = 'Please enter a valid 11-character IFSC code (e.g. HDFC0001234)';
    }
    if (!bankName.trim()) {
      err.bankName = 'Please enter bank name';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    try {
      await saveStep(8, {
        bankDetails: {
          accountHolderName: accountHolderName.trim(),
          accountNumber: accountNumber.trim(),
          ifscCode: ifscCode.trim().toUpperCase(),
          bankName: bankName.trim(),
        },
        currentStep: 9,
      });

      navigation.navigate('Step9ReviewSubmit');
    } catch (e: any) {
      console.error('[Step8] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save bank details to database. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={8} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Bank Account Details</Text>
          <Text style={styles.sectionSub}>
            Weekly partner payouts and net order settlements will be credited directly to this verified bank account.
          </Text>

          <Card variant="flat" style={styles.securityNotice}>
            <View style={styles.noticeRow}>
              <ShieldAlert size={20} color={Colors.primary} />
              <View style={{ flex: 1 }}>
                <Text style={styles.noticeTitle}>Direct Bank Settlement</Text>
                <Text style={styles.noticeBody}>
                  The name on the bank account must match the restaurant owner or company registration.
                </Text>
              </View>
            </View>
          </Card>

          <Input
            label="Account Holder Name"
            required
            placeholder="As per bank passbook or statement"
            value={accountHolderName}
            onChangeText={(t) => {
              setAccountHolderName(t);
              if (errors.accountHolderName) setErrors({ ...errors, accountHolderName: '' });
            }}
            error={errors.accountHolderName}
          />

          <Input
            label="Bank Name"
            required
            placeholder="e.g. HDFC Bank, ICICI Bank, SBI"
            value={bankName}
            onChangeText={(t) => {
              setBankName(t);
              if (errors.bankName) setErrors({ ...errors, bankName: '' });
            }}
            error={errors.bankName}
          />

          <Input
            label="Account Number"
            required
            placeholder="Enter bank account number"
            keyboardType="number-pad"
            secureTextEntry
            value={accountNumber}
            onChangeText={(t) => {
              setAccountNumber(t);
              if (errors.accountNumber) setErrors({ ...errors, accountNumber: '' });
            }}
            error={errors.accountNumber}
          />

          <Input
            label="Confirm Account Number"
            required
            placeholder="Re-enter bank account number"
            keyboardType="number-pad"
            value={confirmAccountNumber}
            onChangeText={(t) => {
              setConfirmAccountNumber(t);
              if (errors.confirmAccountNumber) setErrors({ ...errors, confirmAccountNumber: '' });
            }}
            error={errors.confirmAccountNumber}
          />

          <Input
            label="Bank IFSC Code"
            required
            placeholder="e.g. HDFC0001842"
            autoCapitalize="characters"
            maxLength={11}
            value={ifscCode}
            onChangeText={(t) => {
              setIfscCode(t);
              if (errors.ifscCode) setErrors({ ...errors, ifscCode: '' });
            }}
            error={errors.ifscCode}
            helperText="11 characters code printed on your cheque or passbook"
          />

          <View style={styles.btnRow}>
            <Button
              title="Back"
              variant="outline"
              onPress={() => navigation.goBack()}
              style={{ flex: 1 }}
            />
            <Button
              title="Save & Review Application"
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
  securityNotice: {
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    marginBottom: Spacing.lg,
    padding: Spacing.md,
  },
  noticeRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    alignItems: 'center',
  },
  noticeTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  noticeBody: {
    fontSize: 11,
    color: Colors.textSecondary,
    marginTop: 2,
    lineHeight: 16,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});

