import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Edit3,
  CheckCircle,
  Building,
  User,
  MapPin,
  Clock,
  ShieldCheck,
  Store,
  CreditCard,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';

export const Step9ReviewSubmitScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, submitApplication, isSaving } = useRestaurant();

  const [declarationChecked, setDeclarationChecked] = useState(true);

  const handleSubmit = async () => {
    if (!declarationChecked) {
      Alert.alert(
        'Declaration Required',
        'Please confirm that all submitted details and documents are authentic.'
      );
      return;
    }

    try {
      await submitApplication();
      // Navigate to Verification Status Screen
      navigation.reset({
        index: 0,
        routes: [{ name: 'VerificationStatus' }],
      });
    } catch (err: any) {
      Alert.alert('Submission Error', err?.message || 'Failed to submit application');
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={9} />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionHeader}>Review Your Application</Text>
        <Text style={styles.sectionSub}>
          Please verify all details before submitting. You can click "Edit" on any section to make updates.
        </Text>

        {/* 1. RESTAURANT INFORMATION */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <Building size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Restaurant Information</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step2RestaurantInfo')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Name:</Text>
            <Text style={styles.fieldValue}>{restaurant?.restaurantName || 'Not provided'}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Cuisines:</Text>
            <Text style={styles.fieldValue}>
              {restaurant?.foodCategories?.join(', ') || 'None selected'}
            </Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Phone / Email:</Text>
            <Text style={styles.fieldValue}>
              {restaurant?.phone} | {restaurant?.email}
            </Text>
          </View>
        </Card>

        {/* 2. OWNER INFORMATION */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <User size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Owner Information</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step3OwnerInfo')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Owner Name:</Text>
            <Text style={styles.fieldValue}>{restaurant?.ownerName || 'Not provided'}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Mobile:</Text>
            <Text style={styles.fieldValue}>{restaurant?.ownerMobile || 'Not provided'}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Email:</Text>
            <Text style={styles.fieldValue}>{restaurant?.ownerEmail || 'Not provided'}</Text>
          </View>
        </Card>

        {/* 3. ADDRESS */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <MapPin size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Restaurant Address</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step4RestaurantAddress')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.addressText}>
            {restaurant?.completeAddress}, {restaurant?.city}, {restaurant?.state} - {restaurant?.pincode}
          </Text>
          <Text style={styles.coordsText}>
            GPS Coordinates: {restaurant?.location?.latitude?.toFixed(4)}, {restaurant?.location?.longitude?.toFixed(4)}
          </Text>
        </Card>

        {/* 4. BUSINESS & HOURS */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <Clock size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Business & Timings</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step5BusinessInfo')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Business Model:</Text>
            <Text style={styles.fieldValue}>{restaurant?.businessType?.replace('_', ' ').toUpperCase()}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Cost for Two / Prep:</Text>
            <Text style={styles.fieldValue}>
              ₹{restaurant?.costForTwo} | ~{restaurant?.avgPreparationTimeMins} mins
            </Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Daily Timings:</Text>
            <Text style={styles.fieldValue}>
              {restaurant?.operatingHours?.monday?.openTime} - {restaurant?.operatingHours?.monday?.closeTime}
            </Text>
          </View>
        </Card>

        {/* 5. LEGAL DOCUMENTS */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <ShieldCheck size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Legal Documents</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step6LegalDocuments')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>FSSAI License:</Text>
            <Text style={styles.fieldValue}>
              {restaurant?.legalDocuments?.fssaiNumber} (Verified)
            </Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>PAN Number:</Text>
            <Text style={styles.fieldValue}>{restaurant?.legalDocuments?.panNumber}</Text>
          </View>
          {restaurant?.legalDocuments?.gstNumber && (
            <View style={styles.fieldRow}>
              <Text style={styles.fieldLabel}>GSTIN:</Text>
              <Text style={styles.fieldValue}>{restaurant.legalDocuments.gstNumber}</Text>
            </View>
          )}
        </Card>

        {/* 6. OUTLET & KITCHEN SETUP */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <Store size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Outlet & Kitchen Details</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step7RestaurantImages')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Storefront:</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>
              {(restaurant as any)?.storefrontDescription || restaurant?.photographs?.storefrontImages?.[0] || 'Provided'}
            </Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Kitchen Setup:</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>
              {(restaurant as any)?.kitchenDescription || restaurant?.photographs?.kitchenImages?.[0] || 'Provided'}
            </Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Pickup Counter:</Text>
            <Text style={styles.fieldValue} numberOfLines={1}>
              {(restaurant as any)?.ambienceDescription || restaurant?.photographs?.restaurantImages?.[0] || 'Provided'}
            </Text>
          </View>
        </Card>

        {/* 7. BANK DETAILS */}
        <Card variant="outlined" style={styles.reviewCard}>
          <View style={styles.cardHeader}>
            <View style={styles.headerTitleRow}>
              <CreditCard size={18} color={Colors.primary} />
              <Text style={styles.cardHeaderTitle}>Bank Details</Text>
            </View>
            <TouchableOpacity
              style={styles.editBtn}
              onPress={() => navigation.navigate('Step8BankDetails')}
            >
              <Edit3 size={14} color={Colors.primary} />
              <Text style={styles.editText}>Edit</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Account Holder:</Text>
            <Text style={styles.fieldValue}>{restaurant?.bankDetails?.accountHolderName}</Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Bank / IFSC:</Text>
            <Text style={styles.fieldValue}>
              {restaurant?.bankDetails?.bankName} ({restaurant?.bankDetails?.ifscCode})
            </Text>
          </View>
          <View style={styles.fieldRow}>
            <Text style={styles.fieldLabel}>Account Number:</Text>
            <Text style={styles.fieldValue}>
              •••• {restaurant?.bankDetails?.accountNumber?.slice(-4)}
            </Text>
          </View>
        </Card>

        {/* Declaration Checkbox */}
        <TouchableOpacity
          style={styles.declarationRow}
          onPress={() => setDeclarationChecked(!declarationChecked)}
          activeOpacity={0.8}
        >
          <View style={[styles.checkbox, declarationChecked && styles.checkboxActive]}>
            {declarationChecked && <Text style={styles.checkIcon}>✓</Text>}
          </View>
          <Text style={styles.declarationText}>
            I hereby declare that all submitted information and documents are true, genuine and valid under applicable laws.
          </Text>
        </TouchableOpacity>

        <View style={styles.actionSection}>
          <Button
            title="Submit Partner Application"
            size="lg"
            variant="primary"
            onPress={handleSubmit}
            loading={isSaving}
          />
        </View>
      </ScrollView>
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
  reviewCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
    backgroundColor: '#FFFFFF',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  headerTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  cardHeaderTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
  },
  editText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  fieldRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  fieldLabel: {
    fontSize: 12,
    color: Colors.textMuted,
    flex: 1,
  },
  fieldValue: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
    flex: 2,
    textAlign: 'right',
  },
  addressText: {
    fontSize: 13,
    color: Colors.textPrimary,
    lineHeight: 18,
    fontWeight: '500',
  },
  coordsText: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 4,
  },
  thumbnailsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.xs,
  },
  reviewThumb: {
    width: 70,
    height: 70,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#F1F5F9',
  },
  declarationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.sm,
    marginTop: Spacing.md,
    marginBottom: Spacing.lg,
    paddingHorizontal: Spacing.xs,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 4,
    borderWidth: 1.5,
    borderColor: Colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkboxActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  checkIcon: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
  declarationText: {
    fontSize: 12,
    color: Colors.textSecondary,
    flex: 1,
    lineHeight: 17,
  },
  actionSection: {
    marginTop: Spacing.sm,
    marginBottom: Spacing.xxl,
  },
});

