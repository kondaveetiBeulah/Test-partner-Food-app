import React from 'react';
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
  Clock,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  FileText,
  RefreshCw,
  ArrowRight,
  ShieldCheck,
  LogOut,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { ApplicationStatus } from '../../types';

export const VerificationStatusScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { signOut } = useAuth();
  const { restaurant, setTestStatus, resetOnboardingForTesting } = useRestaurant();

  const currentStatus: ApplicationStatus = restaurant?.onboardingStatus || 'under_review';

  const renderStatusDetails = () => {
    switch (currentStatus) {
      case 'approved':
        return {
          icon: <CheckCircle2 size={56} color={Colors.success} />,
          title: 'Application Approved!',
          subtitle: 'Congratulations! Your food partner registration is verified and approved by the ONE BUDDY compliance desk.',
          color: Colors.success,
          bgColor: Colors.successLight,
          showDashboardBtn: true,
        };

      case 'needs_changes':
        return {
          icon: <AlertTriangle size={56} color="#C2410C" />,
          title: 'Changes Requested',
          subtitle:
            restaurant?.statusNotes ||
            'Our verification desk reviewed your submission and requested updated legal documents or photographs before activation.',
          color: '#C2410C',
          bgColor: '#FFEDD5',
          showDashboardBtn: false,
        };

      case 'rejected':
        return {
          icon: <XCircle size={56} color={Colors.error} />,
          title: 'Application Rejected',
          subtitle:
            restaurant?.statusNotes ||
            'Your partner application could not be approved due to compliance criteria. Contact support for re-evaluation.',
          color: Colors.error,
          bgColor: Colors.errorLight,
          showDashboardBtn: false,
        };

      case 'submitted':
        return {
          icon: <FileText size={56} color="#1D4ED8" />,
          title: 'Application Submitted',
          subtitle: 'Your partner onboarding application has been registered in the system and queued for verification.',
          color: '#1D4ED8',
          bgColor: Colors.infoLight,
          showDashboardBtn: false,
        };

      case 'under_review':
      default:
        return {
          icon: <Clock size={56} color="#B45309" />,
          title: 'Under Verification',
          subtitle: 'Our partner verification team is currently verifying your FSSAI certificate, bank account and store photos.',
          color: '#B45309',
          bgColor: Colors.warningLight,
          showDashboardBtn: false,
        };
    }
  };

  const statusConfig = renderStatusDetails();

  const handleEnterDashboard = () => {
    if (currentStatus !== 'approved') {
      Alert.alert(
        'Access Restricted',
        'Partner dashboard is only accessible once your onboarding status has been approved by the backend.'
      );
      return;
    }

    navigation.reset({
      index: 0,
      routes: [{ name: 'MainTabs' }],
    });
  };

  const handleFixApplication = () => {
    navigation.navigate('Step2RestaurantInfo');
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* TOP STATUS HERO */}
        <View style={[styles.heroCard, { backgroundColor: statusConfig.bgColor }]}>
          <View style={styles.iconCircle}>{statusConfig.icon}</View>
          <Text style={[styles.heroTitle, { color: statusConfig.color }]}>
            {statusConfig.title}
          </Text>
          <Text style={styles.heroSubtitle}>{statusConfig.subtitle}</Text>
          <StatusBadge
            type="application"
            status={currentStatus}
            style={styles.heroBadge}
          />
        </View>

        {/* RESTAURANT RECAP CARD */}
        <Card variant="outlined" style={styles.infoCard}>
          <Text style={styles.cardSectionTitle}>Application Summary</Text>
          <View style={styles.row}>
            <Text style={styles.label}>Restaurant:</Text>
            <Text style={styles.value}>{restaurant?.restaurantName || 'N/A'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Owner:</Text>
            <Text style={styles.value}>{restaurant?.ownerName || 'N/A'}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>FSSAI No:</Text>
            <Text style={styles.value}>
              {restaurant?.legalDocuments?.fssaiNumber || 'Pending'}
            </Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Bank Account:</Text>
            <Text style={styles.value}>
              {restaurant?.bankDetails?.bankName} (••••{' '}
              {restaurant?.bankDetails?.accountNumber?.slice(-4) || 'N/A'})
            </Text>
          </View>
        </Card>

        {/* VERIFICATION CHECKLIST STEPS */}
        <Card variant="outlined" style={styles.checklistCard}>
          <Text style={styles.cardSectionTitle}>Verification Milestones</Text>

          <View style={styles.checkItem}>
            <CheckCircle2 size={18} color={Colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={styles.checkItemTitle}>1. Profile & Address</Text>
              <Text style={styles.checkItemSub}>Location mapped and categorized</Text>
            </View>
          </View>

          <View style={styles.checkItem}>
            <CheckCircle2 size={18} color={Colors.success} />
            <View style={{ flex: 1 }}>
              <Text style={styles.checkItemTitle}>2. Bank Details Received</Text>
              <Text style={styles.checkItemSub}>Penny-drop verification initiated</Text>
            </View>
          </View>

          <View style={styles.checkItem}>
            {currentStatus === 'approved' ? (
              <CheckCircle2 size={18} color={Colors.success} />
            ) : currentStatus === 'needs_changes' ? (
              <AlertTriangle size={18} color="#C2410C" />
            ) : (
              <Clock size={18} color="#B45309" />
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.checkItemTitle}>3. FSSAI & Food License</Text>
              <Text style={styles.checkItemSub}>
                {currentStatus === 'approved'
                  ? 'Verified with government portal'
                  : 'Validating certificate authenticity'}
              </Text>
            </View>
          </View>
        </Card>

        {/* PRIMARY ACTIONS */}
        {currentStatus === 'approved' ? (
          <Button
            title="Launch Restaurant Dashboard"
            size="lg"
            variant="primary"
            onPress={handleEnterDashboard}
            icon={<ArrowRight size={18} color="#FFFFFF" />}
            style={styles.actionBtn}
          />
        ) : currentStatus === 'needs_changes' ? (
          <Button
            title="Review & Edit Application"
            size="lg"
            variant="primary"
            onPress={handleFixApplication}
            style={styles.actionBtn}
          />
        ) : (
          <Button
            title="Dashboard Locked (Pending Approval)"
            size="lg"
            disabled
            onPress={handleEnterDashboard}
            style={styles.actionBtn}
          />
        )}

        {/* DEV TESTING PANEL (Permits switching backend states in Firestore for end-to-end testing) */}
        <Card variant="flat" style={styles.devCard}>
          <Text style={styles.devTitle}>🛠️ Fast Status Simulation (For Testing)</Text>
          <Text style={styles.devDesc}>
            Test how the real-time application responds to backend approvals or change requests in Firestore:
          </Text>

          <View style={styles.devButtonsGrid}>
            <TouchableOpacity
              style={[styles.devChip, { backgroundColor: Colors.successLight }]}
              onPress={() => setTestStatus('approved')}
            >
              <Text style={[styles.devChipText, { color: Colors.success }]}>Set Approved</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.devChip, { backgroundColor: Colors.warningLight }]}
              onPress={() => setTestStatus('under_review')}
            >
              <Text style={[styles.devChipText, { color: '#B45309' }]}>Set Under Review</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.devChip, { backgroundColor: '#FFEDD5' }]}
              onPress={() =>
                setTestStatus('needs_changes', 'Please upload a clearer FSSAI certificate.')
              }
            >
              <Text style={[styles.devChipText, { color: '#C2410C' }]}>Set Needs Changes</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.devChip, { backgroundColor: Colors.errorLight }]}
              onPress={() => setTestStatus('rejected', 'Documentation mismatch with GST records.')}
            >
              <Text style={[styles.devChipText, { color: Colors.error }]}>Set Rejected</Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => {
              resetOnboardingForTesting();
              navigation.reset({
                index: 0,
                routes: [{ name: 'Step2RestaurantInfo' }],
              });
            }}
          >
            <RefreshCw size={13} color={Colors.textMuted} />
            <Text style={styles.resetBtnText}>Restart Onboarding from Step 2</Text>
          </TouchableOpacity>
        </Card>

        <Button
          title="Sign Out"
          variant="outline"
          icon={<LogOut size={16} color={Colors.error} />}
          onPress={() => {
            Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Sign Out', style: 'destructive', onPress: () => signOut() },
            ]);
          }}
          style={{ marginTop: Spacing.lg, borderColor: Colors.errorLight }}
        />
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
  heroCard: {
    borderRadius: BorderRadius.xl,
    padding: Spacing.xl,
    alignItems: 'center',
    marginBottom: Spacing.lg,
  },
  iconCircle: {
    marginBottom: Spacing.md,
  },
  heroTitle: {
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 6,
  },
  heroSubtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: Spacing.md,
    maxWidth: 300,
  },
  heroBadge: {
    alignSelf: 'center',
  },
  infoCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardSectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  label: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  value: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  checklistCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  checkItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
  },
  checkItemTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  checkItemSub: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  actionBtn: {
    marginBottom: Spacing.xl,
  },
  devCard: {
    backgroundColor: '#F8FAFC',
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  devTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  devDesc: {
    fontSize: 11,
    color: Colors.textMuted,
    lineHeight: 15,
    marginBottom: Spacing.sm,
  },
  devButtonsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: Spacing.md,
  },
  devChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
  },
  devChipText: {
    fontSize: 11,
    fontWeight: '700',
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  resetBtnText: {
    fontSize: 11,
    color: Colors.textMuted,
    fontWeight: '500',
  },
});

