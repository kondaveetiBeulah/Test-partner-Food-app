import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  Modal,
  Alert,
  FlatList,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  ShoppingBag,
  Clock,
  User,
  Phone,
  MapPin,
  Bike,
  CheckCircle,
  XCircle,
  AlertCircle,
  ChevronRight,
  Filter,
} from 'lucide-react-native';
import { Colors, Spacing, BorderRadius, Typography } from '../../constants/theme';
import { StatusBadge } from '../../components/StatusBadge';
import { Button } from '../../components/Button';
import { Card } from '../../components/Card';
import { EmptyState } from '../../components/EmptyState';
import { useOrders } from '../../context/OrderContext';
import { FoodOrder, OrderStatus } from '../../types';
import { formatCurrencyINR, formatTimestamp, formatDateString } from '../../utils/validators';

const TABS: Array<{ id: string; label: string }> = [
  { id: 'all', label: 'All Orders' },
  { id: 'new', label: 'New' },
  { id: 'accepted', label: 'Accepted' },
  { id: 'preparing', label: 'Preparing' },
  { id: 'ready_for_pickup', label: 'Ready' },
  { id: 'out_for_delivery', label: 'On Delivery' },
  { id: 'delivered', label: 'Delivered' },
  { id: 'cancelled', label: 'Cancelled' },
];

export const OrdersScreen: React.FC = () => {
  const {
    orders,
    isLoading,
    acceptOrder,
    startPreparing,
    markReadyForPickup,
    dispatchOrder,
    markDelivered,
    cancelOrder,
  } = useOrders();

  const [activeTab, setActiveTab] = useState<string>('all');
  const [selectedOrder, setSelectedOrder] = useState<FoodOrder | null>(null);

  // Filter orders by active tab
  const filteredOrders = orders.filter((o) => {
    if (activeTab === 'all') return true;
    return o.status === activeTab;
  });

  const handleDeclinePrompt = (orderId: string) => {
    Alert.alert(
      'Decline Order',
      'Please confirm you want to decline this order.',
      [
        { text: 'Back', style: 'cancel' },
        {
          text: 'Kitchen Busy',
          onPress: () => cancelOrder(orderId, 'Kitchen is over capacity'),
          style: 'destructive',
        },
        {
          text: 'Item Out of Stock',
          onPress: () => cancelOrder(orderId, 'Ingredient / item unavailable'),
          style: 'destructive',
        },
      ]
    );
  };

  const renderOrderItem = ({ item }: { item: FoodOrder }) => {
    return (
      <Card variant="elevated" style={styles.orderCard}>
        {/* Header: Order ID + Status */}
        <View style={styles.cardHeader}>
          <View>
            <Text style={styles.orderCode}>{item.orderCode}</Text>
            <Text style={styles.orderTimestamp}>
              {formatDateString(item.orderPlacedAt)} • {formatTimestamp(item.orderPlacedAt)}
            </Text>
          </View>
          <StatusBadge type="order" status={item.status} />
        </View>

        {/* Customer Info */}
        <View style={styles.customerBox}>
          <View style={styles.inlineRow}>
            <User size={14} color={Colors.textSecondary} />
            <Text style={styles.customerName}>{item.customer.name}</Text>
          </View>
          <View style={styles.inlineRow}>
            <Phone size={14} color={Colors.textSecondary} />
            <Text style={styles.customerPhone}>{item.customer.phone}</Text>
          </View>
          <View style={styles.inlineRow}>
            <MapPin size={14} color={Colors.textSecondary} />
            <Text style={styles.customerAddress} numberOfLines={1}>
              {item.customer.deliveryAddress}
            </Text>
          </View>
        </View>

        {/* Ordered Food Items */}
        <View style={styles.itemsContainer}>
          {item.items.map((food, idx) => (
            <View key={idx} style={styles.foodRow}>
              <StatusBadge type="dietary" status={food.dietary} />
              <Text style={styles.foodName}>
                {food.quantity}x {food.name}
              </Text>
              <Text style={styles.foodPrice}>₹{food.totalPrice}</Text>
            </View>
          ))}
          {item.items.some((i) => i.specialInstructions) && (
            <View style={styles.specialInstructionsBox}>
              <Text style={styles.instructionsText}>
                Note: {item.items.find((i) => i.specialInstructions)?.specialInstructions}
              </Text>
            </View>
          )}
        </View>

        {/* Delivery Partner Info */}
        {item.deliveryPartner && (
          <View style={styles.riderBox}>
            <Bike size={16} color={Colors.primary} />
            <View style={{ flex: 1 }}>
              <Text style={styles.riderTitle}>
                Delivery Partner: {item.deliveryPartner.name}
              </Text>
              <Text style={styles.riderSub}>
                {item.deliveryPartner.phone} • {item.deliveryPartner.vehicleNumber || 'Bike'}
              </Text>
            </View>
          </View>
        )}

        {/* Total & Payment Status */}
        <View style={styles.financialsRow}>
          <View>
            <Text style={styles.paymentMethod}>
              {item.paymentStatus === 'PAID_ONLINE' ? 'PAID ONLINE' : 'CASH ON DELIVERY'}
            </Text>
            <Text style={styles.totalAmount}>
              Payout: {formatCurrencyINR(item.netPayout || item.totalAmount)}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.detailsBtn}
            onPress={() => setSelectedOrder(item)}
          >
            <Text style={styles.detailsBtnText}>View Bill</Text>
            <ChevronRight size={14} color={Colors.primary} />
          </TouchableOpacity>
        </View>

        {/* Action Buttons depending on status */}
        <View style={styles.actionButtonsRow}>
          {item.status === 'new' && (
            <>
              <Button
                title="Decline"
                variant="outline"
                size="sm"
                onPress={() => handleDeclinePrompt(item.id)}
                style={{ flex: 1 }}
              />
              <Button
                title="Accept Order"
                variant="primary"
                size="sm"
                onPress={() => acceptOrder(item.id, 20)}
                style={{ flex: 2 }}
              />
            </>
          )}

          {item.status === 'accepted' && (
            <Button
              title="Start Preparing Food"
              variant="primary"
              size="sm"
              onPress={() => startPreparing(item.id)}
              style={{ flex: 1 }}
            />
          )}

          {item.status === 'preparing' && (
            <Button
              title="Mark Ready for Pickup"
              variant="primary"
              size="sm"
              onPress={() => markReadyForPickup(item.id)}
              style={{ flex: 1 }}
            />
          )}

          {item.status === 'ready_for_pickup' && (
            <Button
              title="Handover to Rider"
              variant="secondary"
              size="sm"
              onPress={() => dispatchOrder(item.id)}
              style={{ flex: 1 }}
            />
          )}

          {item.status === 'out_for_delivery' && (
            <Button
              title="Confirm Delivered"
              variant="primary"
              size="sm"
              onPress={() => markDelivered(item.id)}
              style={{ flex: 1 }}
            />
          )}

          {item.status === 'delivered' && (
            <View style={styles.completedPill}>
              <CheckCircle size={14} color={Colors.success} />
              <Text style={styles.completedPillText}>Order Completed</Text>
            </View>
          )}

          {item.status === 'cancelled' && (
            <View style={styles.cancelledPill}>
              <XCircle size={14} color={Colors.error} />
              <Text style={styles.cancelledPillText}>
                Cancelled: {item.cancellationReason || 'Declined'}
              </Text>
            </View>
          )}
        </View>
      </Card>
    );
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* Header */}
      <View style={styles.screenHeader}>
        <Text style={styles.screenTitle}>Order Management</Text>
        <Text style={styles.screenSubtitle}>
          Real-time order dispatch, cooking queue & delivery tracking
        </Text>
      </View>

      {/* Horizontal Status Filter Tabs */}
      <View style={styles.tabsWrapper}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.tabsContainer}
        >
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            const tabCount =
              tab.id === 'all'
                ? orders.length
                : orders.filter((o) => o.status === tab.id).length;

            return (
              <TouchableOpacity
                key={tab.id}
                onPress={() => setActiveTab(tab.id)}
                style={[styles.tabButton, isActive && styles.tabButtonActive]}
              >
                <Text style={[styles.tabText, isActive && styles.tabTextActive]}>
                  {tab.label} {tabCount > 0 ? `(${tabCount})` : ''}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Order List */}
      <FlatList
        data={filteredOrders}
        keyExtractor={(item) => item.id}
        renderItem={renderOrderItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <EmptyState
            icon={<ShoppingBag size={36} color={Colors.primary} />}
            title="No Orders Found"
            description={
              activeTab === 'all'
                ? 'No customer orders have been placed yet.'
                : `There are currently no orders in "${activeTab.replace('_', ' ')}" status.`
            }
          />
        }
      />

      {/* ORDER DETAILS & BILL BREAKDOWN MODAL */}
      <Modal
        visible={!!selectedOrder}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedOrder(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalOrderCode}>{selectedOrder?.orderCode}</Text>
                <Text style={styles.modalTimestamp}>
                  Placed at {formatTimestamp(selectedOrder?.orderPlacedAt)}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.closeModalBtn}
                onPress={() => setSelectedOrder(null)}
              >
                <Text style={styles.closeModalText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView contentContainerStyle={styles.modalScroll}>
              {/* Customer */}
              <Text style={styles.modalSectionTitle}>Customer Details</Text>
              <Text style={styles.modalText}>{selectedOrder?.customer.name}</Text>
              <Text style={styles.modalSubText}>{selectedOrder?.customer.phone}</Text>
              <Text style={styles.modalSubText}>{selectedOrder?.customer.deliveryAddress}</Text>

              {/* Items List */}
              <Text style={[styles.modalSectionTitle, { marginTop: Spacing.md }]}>
                Items Ordered ({selectedOrder?.items.length})
              </Text>
              {selectedOrder?.items.map((it, idx) => (
                <View key={idx} style={styles.modalItemRow}>
                  <Text style={styles.modalItemName}>
                    {it.quantity}x {it.name}
                  </Text>
                  <Text style={styles.modalItemPrice}>₹{it.totalPrice}</Text>
                </View>
              ))}

              {/* Bill Breakdown */}
              <Text style={[styles.modalSectionTitle, { marginTop: Spacing.md }]}>
                Bill Breakdown
              </Text>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Item Total</Text>
                <Text style={styles.billValue}>₹{selectedOrder?.subtotal}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Taxes & Charges</Text>
                <Text style={styles.billValue}>₹{selectedOrder?.tax}</Text>
              </View>
              <View style={styles.billRow}>
                <Text style={styles.billLabel}>Platform Commission</Text>
                <Text style={styles.billValue}>-₹{selectedOrder?.restaurantCommission}</Text>
              </View>
              <View style={[styles.billRow, styles.netPayoutRow]}>
                <Text style={styles.netPayoutLabel}>Net Restaurant Payout</Text>
                <Text style={styles.netPayoutValue}>
                  {formatCurrencyINR(selectedOrder?.netPayout)}
                </Text>
              </View>
            </ScrollView>

            <Button
              title="Close Details"
              variant="outline"
              onPress={() => setSelectedOrder(null)}
              style={{ marginTop: Spacing.md }}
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
  screenHeader: {
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.xs,
  },
  screenTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  screenSubtitle: {
    fontSize: 12,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  tabsWrapper: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingVertical: Spacing.sm,
    backgroundColor: '#FFFFFF',
  },
  tabsContainer: {
    paddingHorizontal: Spacing.lg,
    gap: 8,
  },
  tabButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: BorderRadius.full,
    backgroundColor: '#F1F5F9',
  },
  tabButtonActive: {
    backgroundColor: Colors.primary,
  },
  tabText: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  listContent: {
    padding: Spacing.lg,
    paddingBottom: Spacing.xxxl,
  },
  orderCard: {
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    borderBottomWidth: 1,
    borderBottomColor: '#F8FAFC',
    paddingBottom: Spacing.sm,
  },
  orderCode: {
    fontSize: 15,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  orderTimestamp: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 1,
  },
  customerBox: {
    paddingVertical: Spacing.sm,
    gap: 3,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  customerName: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  customerPhone: {
    fontSize: 11,
    color: Colors.textSecondary,
  },
  customerAddress: {
    fontSize: 11,
    color: Colors.textMuted,
    flex: 1,
  },
  itemsContainer: {
    backgroundColor: '#F8FAFC',
    borderRadius: BorderRadius.sm,
    padding: Spacing.sm,
    marginVertical: Spacing.xs,
    gap: 4,
  },
  foodRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  foodName: {
    fontSize: 12,
    color: Colors.textPrimary,
    flex: 1,
  },
  foodPrice: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  specialInstructionsBox: {
    marginTop: 4,
    paddingTop: 4,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  instructionsText: {
    fontSize: 11,
    color: '#B45309',
    fontStyle: 'italic',
  },
  riderBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: '#F0FDF4',
    padding: Spacing.sm,
    borderRadius: BorderRadius.sm,
    marginTop: Spacing.xs,
  },
  riderTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: Colors.primaryDark,
  },
  riderSub: {
    fontSize: 10,
    color: Colors.textSecondary,
  },
  financialsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.sm,
  },
  paymentMethod: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.textMuted,
  },
  totalAmount: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  detailsBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
    padding: 4,
  },
  detailsBtnText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  actionButtonsRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    paddingTop: Spacing.xs,
  },
  completedPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.successLight,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
  },
  completedPillText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.success,
  },
  cancelledPill: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: Colors.errorLight,
    paddingVertical: 8,
    borderRadius: BorderRadius.sm,
  },
  cancelledPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.error,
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
    padding: Spacing.lg,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
    paddingBottom: Spacing.sm,
  },
  modalOrderCode: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  modalTimestamp: {
    fontSize: 11,
    color: Colors.textMuted,
  },
  closeModalBtn: {
    padding: 6,
  },
  closeModalText: {
    fontSize: 18,
    color: Colors.textMuted,
  },
  modalScroll: {
    paddingVertical: Spacing.md,
  },
  modalSectionTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 4,
  },
  modalText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  modalSubText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginTop: 1,
  },
  modalItemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  modalItemName: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  modalItemPrice: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  billRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 3,
  },
  billLabel: {
    fontSize: 12,
    color: Colors.textMuted,
  },
  billValue: {
    fontSize: 12,
    fontWeight: '500',
    color: Colors.textPrimary,
  },
  netPayoutRow: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: Spacing.xs,
    marginTop: Spacing.xs,
  },
  netPayoutLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.textPrimary,
  },
  netPayoutValue: {
    fontSize: 14,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
});

