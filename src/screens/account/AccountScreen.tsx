import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  Image,
  TouchableOpacity,
  Switch,
  Alert,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Building,
  User,
  MapPin,
  Clock,
  ShieldCheck,
  CreditCard,
  PhoneCall,
  LogOut,
  ChevronRight,
  RefreshCw,
  HelpCircle,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { StatusBadge } from '../../components/StatusBadge';
import { useRestaurant } from '../../context/RestaurantContext';
import { useAuth } from '../../context/AuthContext';

export const AccountScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, toggleOpen, resetOnboardingForTesting } = useRestaurant();
  const { signOut } = useAuth();

  const [supportModalVisible, setSupportModalVisible] = useState(false);
  const isOpen = restaurant?.isOpen ?? true;

  const handleToggle = async (val: boolean) => {
    try {
      await toggleOpen(val);
    } catch (err: any) {
      Alert.alert('Error', err?.message || 'Could not update open status');
    }
  };

  const handleRestartOnboarding = () => {
    Alert.alert(
      'Restart Onboarding',
      'This will switch status back to draft and reopen Onboarding Step 2 for testing.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Restart',
          onPress: async () => {
            await resetOnboardingForTesting();
            navigation.reset({
              index: 0,
              routes: [{ name: 'Step2RestaurantInfo' }],
            });
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header Profile Box */}
        <View style={styles.profileHeader}>
          {restaurant?.logoUrl ? (
            <Image source={{ uri: restaurant.logoUrl }} style={styles.avatarImg} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarInitial}>
                {restaurant?.restaurantName?.charAt(0) || 'R'}
              </Text>
            </View>
          )}

          <View style={{ flex: 1 }}>
            <Text style={styles.restaurantName}>
              {restaurant?.restaurantName || 'ONE BUDDY Kitchen'}
            </Text>
            <Text style={styles.ownerText}>
              Owner: {restaurant?.ownerName || 'Partner'}
            </Text>
            <View style={styles.badgeRow}>
              <StatusBadge
                type="application"
                status={restaurant?.onboardingStatus || 'approved'}
              />
            </View>
          </View>
        </View>

        {/* STORE STATUS TOGGLE */}
        <Card variant="outlined" style={styles.toggleCard}>
          <View style={{ flex: 1 }}>
            <Text style={styles.toggleTitle}>
              Restaurant Status: {isOpen ? 'Online & Open' : 'Offline / Closed'}
            </Text>
            <Text style={styles.toggleSub}>
              {isOpen
                ? 'Your kitchen is actively visible to customers'
                : 'Customer ordering paused temporarily'}
            </Text>
          </View>
          <Switch
            value={isOpen}
            onValueChange={handleToggle}
            trackColor={{ false: '#94A3B8', true: Colors.primaryLight }}
            thumbColor={isOpen ? Colors.primary : '#FFFFFF'}
          />
        </Card>

        {/* RESTAURANT INFO */}
        <Text style={styles.sectionTitle}>Restaurant Details</Text>
        <Card variant="outlined" style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <Building size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>Cuisines & Category</Text>
              <Text style={styles.detailValue}>
                {restaurant?.foodCategories?.join(', ') || 'Multi-Cuisine'}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <MapPin size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>Outlet Address</Text>
              <Text style={styles.detailValue}>
                {restaurant?.completeAddress}, {restaurant?.city}, {restaurant?.state} - {restaurant?.pincode}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <Clock size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>Operating Hours</Text>
              <Text style={styles.detailValue}>
                {restaurant?.operatingHours?.monday?.openTime || '10:00 AM'} -{' '}
                {restaurant?.operatingHours?.monday?.closeTime || '11:00 PM'} (All Days)
              </Text>
            </View>
          </View>
        </Card>

        {/* LEGAL & BANK SUMMARY */}
        <Text style={styles.sectionTitle}>Compliance & Banking</Text>
        <Card variant="outlined" style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <ShieldCheck size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>FSSAI Registration</Text>
              <Text style={styles.detailValue}>
                {restaurant?.legalDocuments?.fssaiNumber || 'Verified License'}
              </Text>
            </View>
          </View>

          <View style={styles.detailRow}>
            <View style={styles.iconBox}>
              <CreditCard size={16} color={Colors.primary} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.detailLabel}>Settlement Bank Account</Text>
              <Text style={styles.detailValue}>
                {restaurant?.bankDetails?.bankName} (••••{' '}
                {restaurant?.bankDetails?.accountNumber?.slice(-4) || '4821'})
              </Text>
            </View>
          </View>
        </Card>

        {/* SUPPORT & ACTIONS */}
        <Text style={styles.sectionTitle}>Support & Tools</Text>
        <Card variant="outlined" style={styles.detailsCard}>
          <TouchableOpacity
            style={styles.actionItem}
            onPress={() => setSupportModalVisible(true)}
          >
            <View style={styles.iconBox}>
              <HelpCircle size={16} color={Colors.primary} />
            </View>
            <Text style={styles.actionItemText}>Partner Help Desk & Support</Text>
            <ChevronRight size={16} color={Colors.textMuted} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionItem}
            onPress={handleRestartOnboarding}
          >
            <View style={[styles.iconBox, { backgroundColor: '#FEF3C7' }]}>
              <RefreshCw size={16} color="#B45309" />
            </View>
            <Text style={styles.actionItemText}>Test / Re-run Onboarding (Step 2)</Text>
            <ChevronRight size={16} color={Colors.textMuted} />
          </TouchableOpacity>
        </Card>

        {/* LOGOUT */}
        <Button
          title="Sign Out"
          variant="outline"
          icon={<LogOut size={16} color={Colors.error} />}
          textStyle={{ color: Colors.error }}
          onPress={() => {
            Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Sign Out',
                style: 'destructive',
                onPress: () => signOut(),
              },
            ]);
          }}
          style={{ borderColor: Colors.errorLight, marginTop: Spacing.md }}
        />
      </ScrollView>

      {/* SUPPORT MODAL */}
      <Modal
        visible={supportModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSupportModalVisible(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <Text style={styles.modalTitle}>ONE BUDDY Partner Desk</Text>
            <Text style={styles.modalSub}>
              24/7 dedicated merchant assistance for order dispatch, app troubleshooting, and payout queries.
            </Text>

            <View style={styles.supportContactRow}>
              <PhoneCall size={20} color={Colors.primary} />
              <View>
                <Text style={styles.contactLabel}>Partner Hotline</Text>
                <Text style={styles.contactValue}>1800-ONE-BUDDY (Toll Free)</Text>
              </View>
            </View>

            <View style={[styles.supportContactRow, { marginTop: Spacing.sm }]}>
              <Building size={20} color={Colors.primary} />
              <View>
                <Text style={styles.contactLabel}>Merchant Support Email</Text>
                <Text style={styles.contactValue}>partner.support@onebuddy.in</Text>
              </View>
            </View>

            <Button
              title="Close"
              variant="primary"
              onPress={() => setSupportModalVisible(false)}
              style={{ marginTop: Spacing.xl }}
            />
          </View>
        </View>
      </Modal>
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
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: Spacing.lg,
    gap: Spacing.md,
  },
  avatarImg: {
    width: 60,
    height: 60,
    borderRadius: 30,
  },
  avatarFallback: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarInitial: {
    fontSize: 26,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  restaurantName: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  ownerText: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  badgeRow: {
    flexDirection: 'row',
    marginTop: 4,
  },
  toggleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.md,
    backgroundColor: '#F8FAFC',
    marginBottom: Spacing.lg,
  },
  toggleTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  toggleSub: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.xs,
  },
  detailsCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    backgroundColor: '#FFFFFF',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: Spacing.md,
    paddingVertical: Spacing.xs + 2,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    marginTop: 1,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
  },
  actionItemText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.xl,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  modalSub: {
    fontSize: 13,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
    lineHeight: 18,
  },
  supportContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    backgroundColor: '#F8FAFC',
    padding: Spacing.md,
    borderRadius: BorderRadius.md,
  },
  contactLabel: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  contactValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 2,
  },
});

