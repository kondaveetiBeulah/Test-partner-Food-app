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
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import {
  Bell,
  User,
  ShoppingBag,
  TrendingUp,
  CheckCircle2,
  Clock,
  ArrowRight,
  UtensilsCrossed,
  DollarSign,
  Phone,
  Bike,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography, Shadows } from '../../constants/theme';
import { Card } from '../../components/Card';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';
import { DashboardSkeleton } from '../../components/SkeletonLoader';
import { EmptyState } from '../../components/EmptyState';
import { useRestaurant } from '../../context/RestaurantContext';
import { useOrders } from '../../context/OrderContext';
import { formatCurrencyINR, formatTimestamp } from '../../utils/validators';

export const DashboardScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { restaurant, toggleOpen } = useRestaurant();
  const {
    orders,
    isLoading: isOrdersLoading,
    activeOrderCount,
    newOrderCount,
    acceptOrder,
    startPreparing,
    markReadyForPickup,
  } = useOrders();

  const [notificationModalVisible, setNotificationModalVisible] = useState(false);

  const isOpen = restaurant?.isOpen ?? true;

  const handleToggleOpen = async (val: boolean) => {
    try {
      await toggleOpen(val);
    } catch (err: any) {
      Alert.alert('Status Update Failed', err?.message || 'Could not update open status');
    }
  };

  // Metrics calculations
  const todayOrders = orders.filter((o) => {
    const today = new Date().toDateString();
    const orderDate = new Date(o.orderPlacedAt || o.createdAt || 0).toDateString();
    return orderDate === today;
  });

  const completedOrders = orders.filter((o) => o.status === 'delivered');
  const pendingOrders = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  );

  const totalEarnings = completedOrders.reduce(
    (acc, o) => acc + (o.netPayout > 0 ? o.netPayout : Math.round(o.totalAmount * 0.85)),
    0
  );

  const recentPendingOrders = pendingOrders.slice(0, 3);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ========================================================
          TOP SECTION:
          - Restaurant name and logo
          - Approval status
          - Open / Closed toggle
          - Notification icon
          - Profile icon
          ======================================================== */}
      <View style={styles.topSection}>
        <View style={styles.restaurantMetaRow}>
          {restaurant?.logoUrl ? (
            <Image
              source={{ uri: restaurant.logoUrl }}
              style={styles.restaurantLogo}
            />
          ) : (
            <View style={styles.restaurantLogoFallback}>
              <Text style={styles.logoInitial}>
                {restaurant?.restaurantName?.charAt(0) || 'R'}
              </Text>
            </View>
          )}

          <View style={styles.restaurantDetails}>
            <Text style={styles.restaurantName} numberOfLines={1}>
              {restaurant?.restaurantName || 'ONE BUDDY Kitchen'}
            </Text>
            <View style={styles.badgeRow}>
              <StatusBadge type="application" status={restaurant?.onboardingStatus || 'approved'} />
              <View style={[styles.statusDot, { backgroundColor: isOpen ? Colors.success : Colors.error }]} />
              <Text style={styles.onlineStatusText}>
                {isOpen ? 'Accepting Orders' : 'Store Paused'}
              </Text>
            </View>
          </View>

          <View style={styles.headerIconsRow}>
            {/* Notification Icon */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() =>
                Alert.alert(
                  'Partner Notifications',
                  newOrderCount > 0
                    ? `You have ${newOrderCount} new incoming orders waiting for acceptance.`
                    : 'All clear! No urgent pending alerts.'
                )
              }
            >
              <Bell size={20} color={Colors.textPrimary} />
              {newOrderCount > 0 && (
                <View style={styles.notificationBadge}>
                  <Text style={styles.notificationCount}>{newOrderCount}</Text>
                </View>
              )}
            </TouchableOpacity>

            {/* Profile Icon */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => navigation.navigate('AccountTab')}
            >
              <User size={20} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>
        </View>

        {/* Store Open / Closed Toggle Bar */}
        <View style={[styles.toggleBanner, !isOpen && styles.toggleBannerClosed]}>
          <View style={styles.toggleTextCol}>
            <Text style={styles.toggleTitle}>
              Store Online Status: {isOpen ? 'OPEN' : 'CLOSED'}
            </Text>
            <Text style={styles.toggleSub}>
              {isOpen
                ? 'Your kitchen is visible on ONE BUDDY customer app'
                : 'Customer ordering paused temporarily'}
            </Text>
          </View>
          <Switch
            value={isOpen}
            onValueChange={handleToggleOpen}
            trackColor={{ false: '#94A3B8', true: Colors.primaryLight }}
            thumbColor={isOpen ? Colors.primary : '#FFFFFF'}
          />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* ========================================================
            DASHBOARD OVERVIEW:
            - Today's orders
            - Total earnings
            - Completed orders
            - Pending orders
            ======================================================== */}
        <Text style={styles.sectionHeading}>Business Overview</Text>

        {isOrdersLoading ? (
          <DashboardSkeleton />
        ) : (
          <View style={styles.metricsGrid}>
            {/* Metric 1: Today's Orders */}
            <View style={styles.metricCard}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#DBEAFE' }]}>
                <ShoppingBag size={20} color="#2563EB" />
              </View>
              <Text style={styles.metricValue}>{todayOrders.length}</Text>
              <Text style={styles.metricLabel}>Today's Orders</Text>
            </View>

            {/* Metric 2: Total Earnings */}
            <View style={styles.metricCard}>
              <View style={[styles.metricIconWrap, { backgroundColor: Colors.primaryLight }]}>
                <TrendingUp size={20} color={Colors.primary} />
              </View>
              <Text style={styles.metricValue}>{formatCurrencyINR(totalEarnings)}</Text>
              <Text style={styles.metricLabel}>Total Net Earnings</Text>
            </View>

            {/* Metric 3: Pending Orders */}
            <View style={styles.metricCard}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#FEF3C7' }]}>
                <Clock size={20} color="#D97706" />
              </View>
              <Text style={[styles.metricValue, { color: '#B45309' }]}>
                {pendingOrders.length}
              </Text>
              <Text style={styles.metricLabel}>Active / Pending</Text>
            </View>

            {/* Metric 4: Completed Orders */}
            <View style={styles.metricCard}>
              <View style={[styles.metricIconWrap, { backgroundColor: '#DCFCE7' }]}>
                <CheckCircle2 size={20} color={Colors.success} />
              </View>
              <Text style={styles.metricValue}>{completedOrders.length}</Text>
              <Text style={styles.metricLabel}>Completed</Text>
            </View>
          </View>
        )}

        {/* QUICK NAVIGATION SHORTCUTS */}
        <View style={styles.shortcutsRow}>
          <TouchableOpacity
            style={styles.shortcutBtn}
            onPress={() => navigation.navigate('OrdersTab')}
          >
            <ShoppingBag size={18} color={Colors.primary} />
            <Text style={styles.shortcutText}>Live Orders ({activeOrderCount})</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.shortcutBtn}
            onPress={() => navigation.navigate('MenuTab')}
          >
            <UtensilsCrossed size={18} color={Colors.primary} />
            <Text style={styles.shortcutText}>Manage Menu</Text>
          </TouchableOpacity>
        </View>

        {/* ========================================================
            LIVE ORDERS MANAGEMENT PREVIEW
            ======================================================== */}
        <View style={styles.liveOrdersHeader}>
          <Text style={styles.sectionHeading}>Live Orders Queue</Text>
          <TouchableOpacity onPress={() => navigation.navigate('OrdersTab')}>
            <Text style={styles.viewAllText}>View All ({orders.length}) →</Text>
          </TouchableOpacity>
        </View>

        {recentPendingOrders.length === 0 ? (
          <Card variant="flat" style={styles.emptyOrdersCard}>
            <EmptyState
              icon={<ShoppingBag size={32} color={Colors.primary} />}
              title="No Pending Orders"
              description="Your kitchen queue is clear. New incoming customer orders will appear here in real-time."
              actionTitle="View Full Order History"
              onActionPress={() => navigation.navigate('OrdersTab')}
            />
          </Card>
        ) : (
          recentPendingOrders.map((order) => {
            return (
              <Card key={order.id} variant="elevated" style={styles.orderCard}>
                <View style={styles.orderCardTop}>
                  <View>
                    <Text style={styles.orderCode}>{order.orderCode}</Text>
                    <Text style={styles.orderTime}>
                      Placed {formatTimestamp(order.orderPlacedAt)}
                    </Text>
                  </View>
                  <StatusBadge type="order" status={order.status} />
                </View>

                {/* Items Summary */}
                <View style={styles.orderItemsList}>
                  {order.items.map((item, idx) => (
                    <View key={idx} style={styles.itemRow}>
                      <StatusBadge type="dietary" status={item.dietary} />
                      <Text style={styles.itemName}>
                        {item.quantity}x {item.name}
                      </Text>
                      <Text style={styles.itemPrice}>₹{item.totalPrice}</Text>
                    </View>
                  ))}
                </View>

                {/* Delivery Partner Assigned info if any */}
                {order.deliveryPartner && (
                  <View style={styles.riderBox}>
                    <Bike size={16} color={Colors.primary} />
                    <Text style={styles.riderText}>
                      Rider: {order.deliveryPartner.name} ({order.deliveryPartner.vehicleNumber || 'Bike'})
                    </Text>
                  </View>
                )}

                {/* Footer and Quick Actions */}
                <View style={styles.orderCardFooter}>
                  <View>
                    <Text style={styles.totalLabel}>Total Payout</Text>
                    <Text style={styles.totalPrice}>
                      {formatCurrencyINR(order.netPayout || order.totalAmount)}
                    </Text>
                  </View>

                  <View style={styles.orderActions}>
                    {order.status === 'new' && (
                      <Button
                        title="Accept Order"
                        size="sm"
                        onPress={() => acceptOrder(order.id, 20)}
                      />
                    )}
                    {order.status === 'accepted' && (
                      <Button
                        title="Start Preparing"
                        size="sm"
                        variant="secondary"
                        onPress={() => startPreparing(order.id)}
                      />
                    )}
                    {order.status === 'preparing' && (
                      <Button
                        title="Mark Ready for Pickup"
                        size="sm"
                        onPress={() => markReadyForPickup(order.id)}
                      />
                    )}
                    {order.status === 'ready_for_pickup' && (
                      <View style={styles.waitingRiderPill}>
                        <Text style={styles.waitingRiderText}>Awaiting Rider Pickup</Text>
                      </View>
                    )}
                  </View>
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
  topSection: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.sm,
  },
  restaurantMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  restaurantLogo: {
    width: 44,
    height: 44,
    borderRadius: 22,
    marginRight: Spacing.md,
  },
  restaurantLogoFallback: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  logoInitial: {
    fontSize: 20,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  restaurantDetails: {
    flex: 1,
  },
  restaurantName: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 3,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
    marginLeft: 4,
  },
  onlineStatusText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  headerIconsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  iconButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  notificationBadge: {
    position: 'absolute',
    top: 4,
    right: 4,
    backgroundColor: Colors.error,
    borderRadius: 8,
    minWidth: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  notificationCount: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '700',
  },
  toggleBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    borderRadius: BorderRadius.md,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    marginTop: Spacing.sm,
  },
  toggleBannerClosed: {
    backgroundColor: '#FEF2F2',
    borderColor: '#FECACA',
  },
  toggleTextCol: {
    flex: 1,
  },
  toggleTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  toggleSub: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  scrollContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: Spacing.sm,
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  metricCard: {
    flex: 1,
    minWidth: '47%',
    backgroundColor: '#FFFFFF',
    borderRadius: BorderRadius.lg,
    padding: Spacing.md,
    borderWidth: 1,
    borderColor: '#F1F5F9',
    ...Shadows.card,
  },
  metricIconWrap: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  metricLabel: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  shortcutsRow: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginBottom: Spacing.lg,
  },
  shortcutBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.primaryLight,
    paddingVertical: 12,
    borderRadius: BorderRadius.md,
  },
  shortcutText: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  liveOrdersHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  viewAllText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  emptyOrdersCard: {
    padding: Spacing.md,
  },
  orderCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  orderCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    paddingBottom: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  orderCode: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  orderTime: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  orderItemsList: {
    gap: 4,
    marginBottom: Spacing.sm,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  itemName: {
    fontSize: 13,
    color: Colors.textPrimary,
    flex: 1,
  },
  itemPrice: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  riderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F0FDF4',
    padding: 6,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.sm,
  },
  riderText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  orderCardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: '#F8FAFC',
    paddingTop: Spacing.sm,
  },
  totalLabel: {
    fontSize: 10,
    color: Colors.textMuted,
  },
  totalPrice: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  orderActions: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  waitingRiderPill: {
    backgroundColor: '#F3E8FF',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: BorderRadius.sm,
  },
  waitingRiderText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#7E22CE',
  },
});

