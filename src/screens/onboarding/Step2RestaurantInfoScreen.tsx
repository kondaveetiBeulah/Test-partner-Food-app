import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Colors, Spacing, Typography, BorderRadius } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useRestaurant } from '../../context/RestaurantContext';
import { isValidEmail, isValidIndianPhone } from '../../utils/validators';

const CATEGORIES_LIST = [
  'Biryani',
  'North Indian',
  'South Indian',
  'Chinese',
  'Fast Food',
  'Continental',
  'Italian',
  'Mughlai',
  'Desserts & Sweets',
  'Beverages & Juices',
  'Bakery',
  'Street Food',
];

export const Step2RestaurantInfoScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [restaurantName, setRestaurantName] = useState(restaurant?.restaurantName || '');
  const [logoUrl, setLogoUrl] = useState(restaurant?.logoUrl || '');
  const [description, setDescription] = useState(restaurant?.description || '');
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    restaurant?.foodCategories && restaurant.foodCategories.length > 0
      ? restaurant.foodCategories
      : ['Biryani', 'North Indian']
  );
  const [phone, setPhone] = useState(restaurant?.phone || '');
  const [email, setEmail] = useState(restaurant?.email || '');

  const [errors, setErrors] = useState<Record<string, string>>({});

  const toggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      if (selectedCategories.length === 1) return; // Keep at least one
      setSelectedCategories(selectedCategories.filter((c) => c !== cat));
    } else {
      setSelectedCategories([...selectedCategories, cat]);
    }
  };

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    if (!restaurantName.trim() || restaurantName.trim().length < 2) {
      err.restaurantName = 'Please enter a valid restaurant name (at least 2 characters)';
    }
    if (!description.trim() || description.trim().length < 10) {
      err.description = 'Please provide a brief description (at least 10 characters)';
    }
    if (selectedCategories.length === 0) {
      err.categories = 'Please select at least one food category';
    }
    if (!phone.trim() || !isValidIndianPhone(phone)) {
      err.phone = 'Please enter a valid 10-digit mobile number';
    }
    if (!email.trim() || !isValidEmail(email)) {
      err.email = 'Please enter a valid business email address';
    }

    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    try {
      await saveStep(2, {
        restaurantName: restaurantName.trim(),
        logoUrl,
        description: description.trim(),
        foodCategories: selectedCategories,
        phone: phone.trim(),
        email: email.trim().toLowerCase(),
        currentStep: 3,
      });

      navigation.navigate('Step3OwnerInfo');
    } catch (e: any) {
      console.error('[Step2] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save restaurant profile to database. Please check connection and try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={2} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Restaurant Profile</Text>
          <Text style={styles.sectionSub}>
            Provide your restaurant name, description, and primary food categories.
          </Text>

          {/* Restaurant Name */}
          <Input
            label="Restaurant Name"
            required
            placeholder="e.g. Royal Mehfil Restaurant"
            value={restaurantName}
            onChangeText={(t) => {
              setRestaurantName(t);
              if (errors.restaurantName) setErrors({ ...errors, restaurantName: '' });
            }}
            error={errors.restaurantName}
          />

          {/* Description */}
          <Input
            label="Restaurant Description"
            required
            placeholder="e.g. Famous for authentic Hyderabadi dum biryani, kebabs, and rich North Indian curries."
            value={description}
            onChangeText={(t) => {
              setDescription(t);
              if (errors.description) setErrors({ ...errors, description: '' });
            }}
            multiline
            numberOfLines={3}
            style={{ height: 80, textAlignVertical: 'top' }}
            error={errors.description}
          />

          {/* Food Categories */}
          <View style={styles.categoriesContainer}>
            <View style={styles.labelRow}>
              <Text style={styles.inputLabel}>Food Categories / Cuisines</Text>
              <Text style={styles.requiredAsterisk}> *</Text>
            </View>
            <Text style={styles.helperText}>Select all categories that apply to your menu</Text>

            <View style={styles.pillsWrap}>
              {CATEGORIES_LIST.map((cat) => {
                const isSelected = selectedCategories.includes(cat);
                return (
                  <TouchableOpacity
                    key={cat}
                    activeOpacity={0.7}
                    onPress={() => toggleCategory(cat)}
                    style={[
                      styles.categoryPill,
                      isSelected && styles.categoryPillSelected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.categoryPillText,
                        isSelected && styles.categoryPillTextSelected,
                      ]}
                    >
                      {cat} {isSelected ? '✓' : '+'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            {errors.categories ? (
              <Text style={styles.errorText}>{errors.categories}</Text>
            ) : null}
          </View>

          {/* Contact Details */}
          <Text style={[styles.sectionHeader, { marginTop: Spacing.lg }]}>
            Restaurant Contact Details
          </Text>

          <Input
            label="Restaurant Phone Number"
            required
            placeholder="10-digit mobile number"
            keyboardType="phone-pad"
            maxLength={10}
            value={phone}
            onChangeText={(t) => {
              setPhone(t);
              if (errors.phone) setErrors({ ...errors, phone: '' });
            }}
            error={errors.phone}
          />

          <Input
            label="Restaurant Official Email"
            required
            placeholder="orders@yourrestaurant.com"
            keyboardType="email-address"
            autoCapitalize="none"
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            error={errors.email}
          />

          <View style={styles.actionRow}>
            <Button
              title="Save & Continue to Step 3"
              onPress={handleNext}
              loading={isSaving}
              size="lg"
              style={styles.nextBtn}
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
  categoriesContainer: {
    marginBottom: Spacing.lg,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  requiredAsterisk: {
    fontSize: 13,
    color: Colors.error,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: Spacing.sm,
  },
  pillsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryPill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: BorderRadius.full,
    backgroundColor: '#F1F5F9',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  categoryPillSelected: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  categoryPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  categoryPillTextSelected: {
    color: Colors.primaryDark,
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
  },
  actionRow: {
    marginTop: Spacing.xl,
  },
  nextBtn: {
    width: '100%',
  },
});

