import React from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  FlatList,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  TrendingUp,
  CreditCard,
  Calendar,
  ArrowUpRight,
  Landmark,
  ShieldCheck,
  DownloadCloud,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../../constants/theme';
import { Card } from '../../components/Card';
import { Button } from '../../components/Button';
import { EmptyState } from '../../components/EmptyState';
import { useOrders } from '../../context/OrderContext';
import { useRestaurant } from '../../context/RestaurantContext';
import { calculateEarningsFromOrders } from '../../services/earningsService';
import { formatCurrencyINR } from '../../utils/validators';

export const EarningsScreen: React.FC = () => {
  const { orders } = useOrders();
  const { restaurant } = useRestaurant();

  const { overview, transactions, payoutInfo } = calculateEarningsFromOrders(
    orders,
    restaurant?.bankDetails
  );

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Earnings & Settlements</Text>
          <Text style={styles.headerSub}>
            Automated net bank payouts for completed food orders
          </Text>
        </View>

        {/* PRIMARY HERO CARD: TOTAL NET EARNINGS */}
        <Card variant="flat" style={styles.heroCard}>
          <Text style={styles.heroLabel}>TOTAL NET EARNINGS</Text>
          <Text style={styles.heroValue}>
            {formatCurrencyINR(overview.totalEarnings)}
          </Text>
          <Text style={styles.heroSubText}>
            Net payout after 10% platform fee and GST deductions
          </Text>

          <View style={styles.heroDivider} />

          <View style={styles.timeframesRow}>
            <View style={styles.timeframeCol}>
              <Text style={styles.timeframeLabel}>TODAY</Text>
              <Text style={styles.timeframeValue}>
                {formatCurrencyINR(overview.dailyEarnings)}
              </Text>
            </View>

            <View style={styles.timeframeCol}>
              <Text style={styles.timeframeLabel}>THIS WEEK</Text>
              <Text style={styles.timeframeValue}>
                {formatCurrencyINR(overview.weeklyEarnings)}
              </Text>
            </View>

            <View style={styles.timeframeCol}>
              <Text style={styles.timeframeLabel}>THIS MONTH</Text>
              <Text style={styles.timeframeValue}>
                {formatCurrencyINR(overview.monthlyEarnings)}
              </Text>
            </View>
          </View>
        </Card>

        {/* PAYOUT INFORMATION CARD */}
        <Text style={styles.sectionHeading}>Payout Information</Text>
        <Card variant="outlined" style={styles.payoutCard}>
          <View style={styles.payoutHeader}>
            <View style={styles.payoutTitleRow}>
              <Landmark size={20} color={Colors.primary} />
              <View>
                <Text style={styles.bankName}>{payoutInfo.bankName}</Text>
                <Text style={styles.accountNumber}>{payoutInfo.accountNumberMasked}</Text>
              </View>
            </View>
            <View style={styles.verifiedBadge}>
              <ShieldCheck size={14} color={Colors.success} />
              <Text style={styles.verifiedText}>Verified</Text>
            </View>
          </View>

          <View style={styles.payoutDetailsGrid}>
            <View style={styles.payoutDetailItem}>
              <Text style={styles.detailLabel}>Account Holder</Text>
              <Text style={styles.detailValue}>{payoutInfo.accountHolder}</Text>
            </View>
            <View style={styles.payoutDetailItem}>
              <Text style={styles.detailLabel}>IFSC Code</Text>
              <Text style={styles.detailValue}>{payoutInfo.ifscCode}</Text>
            </View>
            <View style={styles.payoutDetailItem}>
              <Text style={styles.detailLabel}>Settlement Cycle</Text>
              <Text style={styles.detailValue}>{payoutInfo.settlementCycle}</Text>
            </View>
            <View style={styles.payoutDetailItem}>
              <Text style={styles.detailLabel}>Next Scheduled Payout</Text>
              <Text style={[styles.detailValue, { color: Colors.primaryDark }]}>
                {payoutInfo.nextPayoutDate}
              </Text>
            </View>
          </View>

          <View style={styles.pendingPayoutRow}>
            <Text style={styles.pendingLabel}>Unsettled Balance</Text>
            <Text style={styles.pendingValue}>
              {formatCurrencyINR(payoutInfo.pendingPayoutAmount)}
            </Text>
          </View>
        </Card>

        {/* TRANSACTION HISTORY */}
        <View style={styles.txHeaderRow}>
          <Text style={styles.sectionHeading}>Order Settlement History</Text>
          <Text style={styles.txCount}>{transactions.length} orders settled</Text>
        </View>

        {transactions.length === 0 ? (
          <EmptyState
            icon={<TrendingUp size={32} color={Colors.primary} />}
            title="No Settlements Yet"
            description="When customer orders are delivered, net payout credits and itemized ledger statements appear here."
          />
        ) : (
          transactions.map((tx) => {
            return (
              <Card key={tx.id} variant="elevated" style={styles.txCard}>
                <View style={styles.txTopRow}>
                  <View>
                    <Text style={styles.txOrderCode}>{tx.orderCode}</Text>
                    <Text style={styles.txDate}>{tx.date}</Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.txAmount}>+{formatCurrencyINR(tx.netEarning)}</Text>
                    <Text style={styles.txStatus}>Settled to Bank</Text>
                  </View>
                </View>

                <View style={styles.txBreakdownRow}>
                  <Text style={styles.breakdownText}>
                    Gross: ₹{tx.grossAmount} • Fee (10%): -₹{tx.commission} • Tax: -₹{tx.taxDeduction}
                  </Text>
                </View>
              </Card>
            );
          })
        )}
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
  header: {
    marginBottom: Spacing.md,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  headerSub: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  heroCard: {
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    padding: Spacing.lg,
    borderRadius: BorderRadius.xl,
    marginBottom: Spacing.lg,
  },
  heroLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primaryDark,
    letterSpacing: 0.6,
  },
  heroValue: {
    fontSize: 32,
    fontWeight: '800',
    color: Colors.primaryDark,
    marginVertical: 4,
  },
  heroSubText: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  heroDivider: {
    height: 1,
    backgroundColor: Colors.primaryMuted,
    marginVertical: Spacing.md,
  },
  timeframesRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  timeframeCol: {
    flex: 1,
  },
  timeframeLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  timeframeValue: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  payoutCard: {
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    backgroundColor: '#FFFFFF',
  },
  payoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  payoutTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  bankName: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  accountNumber: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.successLight,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
  },
  verifiedText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.success,
  },
  payoutDetailsGrid: {
    gap: 6,
    paddingVertical: 4,
  },
  payoutDetailItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  detailValue: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  pendingPayoutRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    paddingTop: Spacing.sm,
    marginTop: Spacing.sm,
  },
  pendingLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  pendingValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primary,
  },
  txHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  txCount: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  txCard: {
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  txTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  txOrderCode: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  txDate: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  txAmount: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.success,
  },
  txStatus: {
    fontSize: 10,
    color: Colors.textMuted,
    marginTop: 1,
  },
  txBreakdownRow: {
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    marginTop: Spacing.xs,
    paddingTop: Spacing.xs,
  },
  breakdownText: {
    fontSize: 11,
    color: Colors.textMuted,
  },
});

