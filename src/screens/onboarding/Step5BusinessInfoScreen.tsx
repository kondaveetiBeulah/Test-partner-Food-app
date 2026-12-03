import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Switch,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Clock, Utensils, IndianRupee } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';
import { BusinessType, DietaryType, OperatingHours } from '../../types';

const BUSINESS_TYPES: Array<{ id: BusinessType; title: string; desc: string }> = [
  { id: 'cloud_kitchen', title: 'Cloud Kitchen / Delivery Only', desc: 'No dine-in, dedicated to online food delivery' },
  { id: 'casual_dining', title: 'Casual Dining', desc: 'Family restaurant offering dine-in & takeaway' },
  { id: 'quick_service_restaurant', title: 'QSR (Quick Service)', desc: 'Fast food & counter service' },
  { id: 'fine_dining', title: 'Fine Dining', desc: 'Premium multi-cuisine restaurant' },
  { id: 'cafe', title: 'Cafe & Bistro', desc: 'Beverages, bakery, light bites' },
  { id: 'bakery_confectionery', title: 'Bakery & Desserts', desc: 'Cakes, pastries & sweets' },
];

export const Step5BusinessInfoScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [businessType, setBusinessType] = useState<BusinessType>(
    restaurant?.businessType || 'casual_dining'
  );
  const [dietaryType, setDietaryType] = useState<DietaryType>(
    restaurant?.dietaryType || 'mixed'
  );
  const [costForTwo, setCostForTwo] = useState(
    restaurant?.costForTwo ? String(restaurant.costForTwo) : '350'
  );
  const [prepTime, setPrepTime] = useState(
    restaurant?.avgPreparationTimeMins ? String(restaurant.avgPreparationTimeMins) : '20'
  );

  // Timings
  const [openTime, setOpenTime] = useState('10:00 AM');
  const [closeTime, setCloseTime] = useState('11:00 PM');
  const [allDaysOpen, setAllDaysOpen] = useState(true);

  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    const parsedCost = parseInt(costForTwo, 10);
    const parsedPrep = parseInt(prepTime, 10);

    if (isNaN(parsedCost) || parsedCost < 50) {
      err.costForTwo = 'Please enter valid estimated cost for two (min ₹50)';
    }
    if (isNaN(parsedPrep) || parsedPrep < 5 || parsedPrep > 120) {
      err.prepTime = 'Please enter realistic prep time (5 to 120 mins)';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    const opHours: OperatingHours = {
      monday: { isOpen: true, openTime, closeTime },
      tuesday: { isOpen: true, openTime, closeTime },
      wednesday: { isOpen: true, openTime, closeTime },
      thursday: { isOpen: true, openTime, closeTime },
      friday: { isOpen: true, openTime, closeTime },
      saturday: { isOpen: true, openTime, closeTime },
      sunday: { isOpen: allDaysOpen, openTime, closeTime },
    };

    try {
      await saveStep(5, {
        businessType,
        dietaryType,
        costForTwo: parseInt(costForTwo, 10),
        avgPreparationTimeMins: parseInt(prepTime, 10),
        operatingHours: opHours,
        currentStep: 6,
      });

      navigation.navigate('Step6LegalDocuments');
    } catch (e: any) {
      console.error('[Step5] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save business details to database. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={5} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Business Information</Text>
          <Text style={styles.sectionSub}>
            Configure your restaurant type, food classification, and daily operating hours.
          </Text>

          {/* Business Type Selection */}
          <Text style={styles.inputLabel}>Business Type *</Text>
          <View style={styles.typesGrid}>
            {BUSINESS_TYPES.map((type) => {
              const isSelected = businessType === type.id;
              return (
                <TouchableOpacity
                  key={type.id}
                  style={[styles.typeCard, isSelected && styles.typeCardSelected]}
                  onPress={() => setBusinessType(type.id)}
                  activeOpacity={0.7}
                >
                  <View style={styles.typeHeader}>
                    <Text style={[styles.typeTitle, isSelected && styles.typeTitleSelected]}>
                      {type.title}
                    </Text>
                    {isSelected && <Text style={styles.checkMark}>✓</Text>}
                  </View>
                  <Text style={styles.typeDesc}>{type.desc}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Dietary Type Selection */}
          <Text style={[styles.inputLabel, { marginTop: Spacing.lg }]}>
            Dietary Classification *
          </Text>
          <View style={styles.dietaryRow}>
            {[
              { id: 'pure_veg', label: '100% Pure Veg', badgeColor: Colors.vegGreen },
              { id: 'mixed', label: 'Veg & Non-Veg', badgeColor: Colors.primaryDark },
              { id: 'non_veg', label: 'Non-Veg Specialist', badgeColor: Colors.nonVegRed },
            ].map((diet) => {
              const isSelected = dietaryType === diet.id;
              return (
                <TouchableOpacity
                  key={diet.id}
                  style={[
                    styles.dietChip,
                    isSelected && { borderColor: diet.badgeColor, backgroundColor: '#F0FDF4' },
                  ]}
                  onPress={() => setDietaryType(diet.id as DietaryType)}
                >
                  <View style={[styles.colorDot, { backgroundColor: diet.badgeColor }]} />
                  <Text style={[styles.dietText, isSelected && { color: diet.badgeColor, fontWeight: '700' }]}>
                    {diet.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {/* Operating Details */}
          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: Spacing.sm }}>
              <Input
                label="Cost for Two (₹)"
                required
                placeholder="e.g. 400"
                keyboardType="number-pad"
                value={costForTwo}
                onChangeText={(t) => {
                  setCostForTwo(t);
                  if (errors.costForTwo) setErrors({ ...errors, costForTwo: '' });
                }}
                error={errors.costForTwo}
              />
            </View>
            <View style={{ flex: 1, marginLeft: Spacing.sm }}>
              <Input
                label="Avg Prep Time (Mins)"
                required
                placeholder="e.g. 20"
                keyboardType="number-pad"
                value={prepTime}
                onChangeText={(t) => {
                  setPrepTime(t);
                  if (errors.prepTime) setErrors({ ...errors, prepTime: '' });
                }}
                error={errors.prepTime}
              />
            </View>
          </View>

          {/* Opening and Closing Hours */}
          <Text style={[styles.inputLabel, { marginTop: Spacing.md }]}>
            Operating Hours & Daily Schedule
          </Text>
          <Card variant="outlined" style={styles.hoursCard}>
            <View style={styles.timingInputsRow}>
              <View style={{ flex: 1, marginRight: Spacing.sm }}>
                <Input
                  label="Opening Time"
                  value={openTime}
                  onChangeText={setOpenTime}
                  placeholder="10:00 AM"
                />
              </View>
              <View style={{ flex: 1, marginLeft: Spacing.sm }}>
                <Input
                  label="Closing Time"
                  value={closeTime}
                  onChangeText={setCloseTime}
                  placeholder="11:00 PM"
                />
              </View>
            </View>

            <View style={styles.switchRow}>
              <View>
                <Text style={styles.switchTitle}>Open 7 Days a Week</Text>
                <Text style={styles.switchSubtitle}>Accept orders on Sundays & holidays</Text>
              </View>
              <Switch
                value={allDaysOpen}
                onValueChange={setAllDaysOpen}
                trackColor={{ false: '#CBD5E1', true: Colors.primaryLight }}
                thumbColor={allDaysOpen ? Colors.primary : '#F1F5F9'}
              />
            </View>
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
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  typesGrid: {
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  typeCard: {
    borderWidth: 1.2,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    backgroundColor: '#FFFFFF',
  },
  typeCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: '#F0FDF4',
  },
  typeHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  typeTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  typeTitleSelected: {
    color: Colors.primaryDark,
    fontWeight: '700',
  },
  checkMark: {
    color: Colors.primary,
    fontWeight: '700',
    fontSize: 14,
  },
  typeDesc: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  dietaryRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dietChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    gap: 6,
  },
  colorDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  dietText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
  },
  hoursCard: {
    backgroundColor: '#F8FAFC',
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  timingInputsRow: {
    flexDirection: 'row',
  },
  switchRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: Spacing.sm,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  switchTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  switchSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});

