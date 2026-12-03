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
import { MapPin, Navigation, Crosshair } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Stepper } from '../../components/Stepper';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { useRestaurant } from '../../context/RestaurantContext';
import { isValidPincode } from '../../utils/validators';

export const Step4RestaurantAddressScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, saveStep, isSaving } = useRestaurant();

  const [completeAddress, setCompleteAddress] = useState(restaurant?.completeAddress || '');
  const [city, setCity] = useState(restaurant?.city || 'Hyderabad');
  const [state, setState] = useState(restaurant?.state || 'Telangana');
  const [pincode, setPincode] = useState(restaurant?.pincode || '');
  
  // Map Location coordinates
  const [lat, setLat] = useState<number>(restaurant?.location?.latitude || 17.4435);
  const [lng, setLng] = useState<number>(restaurant?.location?.longitude || 78.3772);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const presetLocations = [
    { name: 'Madhapur / Hitec City', lat: 17.4435, lng: 78.3772 },
    { name: 'Kondapur / Gachibowli', lat: 17.4622, lng: 78.3568 },
    { name: 'Jubilee Hills / Banjara Hills', lat: 17.4319, lng: 78.4073 },
    { name: 'Secunderabad', lat: 17.4399, lng: 78.4983 },
  ];

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    if (!completeAddress.trim() || completeAddress.trim().length < 8) {
      err.completeAddress = 'Please enter complete shop/building number and street address';
    }
    if (!city.trim()) {
      err.city = 'Please enter city name';
    }
    if (!state.trim()) {
      err.state = 'Please enter state name';
    }
    if (!pincode.trim() || !isValidPincode(pincode)) {
      err.pincode = 'Please enter a valid 6-digit Indian PIN code';
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleNext = async () => {
    if (!validate()) return;

    try {
      await saveStep(4, {
        completeAddress: completeAddress.trim(),
        city: city.trim(),
        state: state.trim(),
        pincode: pincode.trim(),
        location: {
          latitude: lat,
          longitude: lng,
          formattedAddress: `${completeAddress.trim()}, ${city.trim()}, ${state.trim()} - ${pincode.trim()}`,
        },
        currentStep: 5,
      });

      navigation.navigate('Step5BusinessInfo');
    } catch (e: any) {
      console.error('[Step4] Save failed:', e);
      Alert.alert(
        'Save Error',
        e?.message || 'Could not save address to database. Please try again.'
      );
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <Stepper currentStep={4} />

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.sectionHeader}>Restaurant Outlet Location</Text>
          <Text style={styles.sectionSub}>
            Exact physical location ensures delivery partners can pick up orders promptly without routing confusion.
          </Text>

          <Input
            label="Shop / Building No. & Street Address"
            required
            placeholder="e.g. Ground Floor, Plot 42, Silicon Valley Road"
            value={completeAddress}
            onChangeText={(t) => {
              setCompleteAddress(t);
              if (errors.completeAddress) setErrors({ ...errors, completeAddress: '' });
            }}
            multiline
            numberOfLines={2}
            style={{ height: 60 }}
            error={errors.completeAddress}
          />

          <View style={styles.row}>
            <View style={{ flex: 1, marginRight: Spacing.sm }}>
              <Input
                label="City"
                required
                placeholder="e.g. Hyderabad"
                value={city}
                onChangeText={(t) => {
                  setCity(t);
                  if (errors.city) setErrors({ ...errors, city: '' });
                }}
                error={errors.city}
              />
            </View>
            <View style={{ flex: 1, marginLeft: Spacing.sm }}>
              <Input
                label="State"
                required
                placeholder="e.g. Telangana"
                value={state}
                onChangeText={(t) => {
                  setState(t);
                  if (errors.state) setErrors({ ...errors, state: '' });
                }}
                error={errors.state}
              />
            </View>
          </View>

          <Input
            label="PIN Code"
            required
            placeholder="6-digit PIN code"
            keyboardType="number-pad"
            maxLength={6}
            value={pincode}
            onChangeText={(t) => {
              setPincode(t);
              if (errors.pincode) setErrors({ ...errors, pincode: '' });
            }}
            error={errors.pincode}
          />

          {/* Map Location Coordinates Card */}
          <View style={styles.mapSectionHeader}>
            <MapPin size={18} color={Colors.primary} />
            <Text style={styles.mapLabel}>Map GPS Coordinates</Text>
          </View>

          <Card variant="outlined" style={styles.mapCard}>
            <View style={styles.gpsRow}>
              <View style={styles.gpsBox}>
                <Text style={styles.gpsLabel}>LATITUDE</Text>
                <Text style={styles.gpsValue}>{lat.toFixed(5)}</Text>
              </View>
              <View style={styles.gpsBox}>
                <Text style={styles.gpsLabel}>LONGITUDE</Text>
                <Text style={styles.gpsValue}>{lng.toFixed(5)}</Text>
              </View>
            </View>

            <Text style={styles.presetsTitle}>Quick Location Presets:</Text>
            <View style={styles.presetsWrap}>
              {presetLocations.map((loc) => {
                const isActive = Math.abs(lat - loc.lat) < 0.001 && Math.abs(lng - loc.lng) < 0.001;
                return (
                  <TouchableOpacity
                    key={loc.name}
                    style={[styles.presetChip, isActive && styles.presetChipActive]}
                    onPress={() => {
                      setLat(loc.lat);
                      setLng(loc.lng);
                    }}
                  >
                    <Crosshair size={12} color={isActive ? '#FFFFFF' : Colors.primary} />
                    <Text style={[styles.presetText, isActive && styles.presetTextActive]}>
                      {loc.name}
                    </Text>
                  </TouchableOpacity>
                );
              })}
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
  row: {
    flexDirection: 'row',
  },
  mapSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: Spacing.sm,
    marginBottom: Spacing.xs + 2,
  },
  mapLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  mapCard: {
    backgroundColor: '#F8FAFC',
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  gpsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.md,
  },
  gpsBox: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    alignItems: 'center',
  },
  gpsLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  gpsValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
    marginTop: 2,
  },
  presetsTitle: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
  },
  presetsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  presetChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: Colors.border,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: BorderRadius.full,
  },
  presetChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  presetText: {
    fontSize: 11,
    color: Colors.textSecondary,
    fontWeight: '500',
  },
  presetTextActive: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  btnRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.xl,
  },
});

