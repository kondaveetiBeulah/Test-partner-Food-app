import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { EarningsOverview, FoodOrder, PayoutInfo, TransactionRecord } from '../types';
import { ORDERS_COLLECTION } from './orderService';

/**
 * Calculates earnings metrics from delivered/paid food orders.
 */
export function calculateEarningsFromOrders(
  orders: FoodOrder[],
  bankDetails?: { accountHolderName: string; bankName: string; accountNumber: string; ifscCode: string }
): {
  overview: EarningsOverview;
  transactions: TransactionRecord[];
  payoutInfo: PayoutInfo;
} {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const sevenDaysAgo = startOfToday - 7 * 24 * 60 * 60 * 1000;
  const thirtyDaysAgo = startOfToday - 30 * 24 * 60 * 60 * 1000;

  let totalEarnings = 0;
  let dailyEarnings = 0;
  let weeklyEarnings = 0;
  let monthlyEarnings = 0;
  let todayOrdersCount = 0;
  let pendingOrdersCount = 0;
  let completedOrdersCount = 0;

  const transactions: TransactionRecord[] = [];

  orders.forEach((o) => {
    const orderTime = new Date(o.orderPlacedAt || o.createdAt || 0).getTime();
    const isCompleted = o.status === 'delivered';
    const isPending = o.status === 'new' || o.status === 'accepted' || o.status === 'preparing' || o.status === 'ready_for_pickup' || o.status === 'out_for_delivery';

    if (orderTime >= startOfToday) {
      todayOrdersCount += 1;
    }

    if (isPending) {
      pendingOrdersCount += 1;
    }

    if (isCompleted) {
      completedOrdersCount += 1;
      const net = o.netPayout > 0 ? o.netPayout : Math.round(o.totalAmount * 0.85);
      totalEarnings += net;

      if (orderTime >= startOfToday) {
        dailyEarnings += net;
      }
      if (orderTime >= sevenDaysAgo) {
        weeklyEarnings += net;
      }
      if (orderTime >= thirtyDaysAgo) {
        monthlyEarnings += net;
      }

      transactions.push({
        id: `tx_${o.id}`,
        orderId: o.id,
        orderCode: o.orderCode || o.id.slice(-6).toUpperCase(),
        date: new Date(orderTime).toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
        }),
        grossAmount: o.totalAmount,
        commission: o.restaurantCommission || Math.round(o.totalAmount * 0.1),
        taxDeduction: o.tax || Math.round(o.totalAmount * 0.05),
        netEarning: net,
        payoutStatus: 'settled',
        timestamp: orderTime,
      });
    }
  });

  // Mask account number
  const rawAcct = bankDetails?.accountNumber || '987654321098';
  const maskedAcct =
    rawAcct.length > 4 ? `•••• •••• ${rawAcct.slice(-4)}` : '•••• 4821';

  const nextPayout = new Date();
  nextPayout.setDate(nextPayout.getDate() + ((2 - nextPayout.getDay() + 7) % 7 || 7)); // Next Tuesday

  return {
    overview: {
      totalEarnings,
      dailyEarnings,
      weeklyEarnings,
      monthlyEarnings,
      todayOrdersCount,
      pendingOrdersCount,
      completedOrdersCount,
    },
    transactions,
    payoutInfo: {
      accountHolder: bankDetails?.accountHolderName || 'Authorized Partner',
      bankName: bankDetails?.bankName || 'HDFC Bank',
      accountNumberMasked: maskedAcct,
      ifscCode: bankDetails?.ifscCode || 'HDFC0001842',
      settlementCycle: 'Weekly (Every Tuesday)',
      nextPayoutDate: nextPayout.toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      }),
      pendingPayoutAmount: dailyEarnings + Math.round(weeklyEarnings * 0.4),
    },
  };
}

/**
 * Loads historical earnings directly from Firestore if needed
 */
export async function fetchRestaurantEarnings(restaurantId: string): Promise<FoodOrder[]> {
  if (!restaurantId) return [];
  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where('restaurantId', '==', restaurantId)
    );
    const snap = await getDocs(q);
    const orders: FoodOrder[] = [];
    snap.forEach((d) => {
      orders.push({ id: d.id, ...(d.data() as any) } as FoodOrder);
    });
    return orders;
  } catch (err) {
    console.error('[EarningsService] fetchRestaurantEarnings error:', err);
    return [];
  }
}

