import {
  collection,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, sanitizeFirestorePayload } from './firebase';
import { FoodOrder, OrderStatus } from '../types';

export const ORDERS_COLLECTION = 'foodOrders';

/**
 * Subscribes to real-time orders for a restaurant.
 */
export function subscribeToRestaurantOrders(
  restaurantId: string,
  onUpdate: (orders: FoodOrder[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!restaurantId) {
    onUpdate([]);
    return () => {};
  }

  const q = query(
    collection(db, ORDERS_COLLECTION),
    where('restaurantId', '==', restaurantId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const orders: FoodOrder[] = [];
      snapshot.forEach((d) => {
        const data = d.data();
        orders.push({ id: d.id, ...(data as any) } as FoodOrder);
      });

      // Sort by newest first
      orders.sort((a, b) => {
        const timeA = new Date(a.orderPlacedAt || a.createdAt || 0).getTime();
        const timeB = new Date(b.orderPlacedAt || b.createdAt || 0).getTime();
        return timeB - timeA;
      });

      onUpdate(orders);
    },
    (err) => {
      console.warn('[OrderService] Orders listener error:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Updates order status with timestamp tracking.
 */
export async function updateOrderStatus(
  orderId: string,
  newStatus: OrderStatus,
  options?: {
    cancellationReason?: string;
    cancelledBy?: 'partner' | 'customer' | 'admin';
    prepTimeMinutes?: number;
  }
): Promise<void> {
  if (!orderId) return;

  const docRef = doc(db, ORDERS_COLLECTION, orderId);
  const updates: Record<string, any> = {
    status: newStatus,
    updatedAt: serverTimestamp(),
  };

  if (newStatus === 'accepted') {
    updates.acceptedAt = serverTimestamp();
    if (options?.prepTimeMinutes) {
      updates.prepTimeMinutes = options.prepTimeMinutes;
    }
  } else if (newStatus === 'preparing') {
    updates.preparingAt = serverTimestamp();
  } else if (newStatus === 'ready_for_pickup') {
    updates.readyAt = serverTimestamp();
  } else if (newStatus === 'out_for_delivery') {
    updates.pickupAt = serverTimestamp();
  } else if (newStatus === 'delivered') {
    updates.deliveredAt = serverTimestamp();
  } else if (newStatus === 'cancelled') {
    updates.cancelledAt = serverTimestamp();
    updates.cancellationReason = options?.cancellationReason || 'Cancelled by restaurant';
    updates.cancelledBy = options?.cancelledBy || 'partner';
  }

  await updateDoc(docRef, sanitizeFirestorePayload(updates));
}

/**
 * Creates seed orders for the restaurant so the user can test the dashboard order management immediately.
 */
export async function seedInitialOrdersIfEmpty(
  restaurantId: string,
  restaurantName: string
): Promise<void> {
  if (!restaurantId) return;

  try {
    const q = query(
      collection(db, ORDERS_COLLECTION),
      where('restaurantId', '==', restaurantId)
    );
    const snap = await getDocs(q);

    if (snap.size > 0) {
      return; // Already has orders
    }

    const mockOrders: Array<Omit<FoodOrder, 'id'>> = [
      {
        orderCode: 'OB-8491',
        restaurantId,
        restaurantName: restaurantName || 'ONE BUDDY Kitchen',
        customer: {
          name: 'Rahul Sharma',
          phone: '+91 98765 43210',
          deliveryAddress: 'Flat 402, Green Towers, Hitec City, Hyderabad',
        },
        items: [
          {
            itemId: 'item_1',
            name: 'Special Chicken Biryani',
            dietary: 'non_veg',
            quantity: 2,
            unitPrice: 320,
            totalPrice: 640,
            specialInstructions: 'Make it medium spicy, include extra raita please',
          },
          {
            itemId: 'item_2',
            name: 'Mirchi Ka Salan',
            dietary: 'veg',
            quantity: 1,
            unitPrice: 60,
            totalPrice: 60,
          },
        ],
        subtotal: 700,
        itemCount: 3,
        tax: 35,
        deliveryFee: 40,
        restaurantCommission: 70,
        netPayout: 630,
        totalAmount: 775,
        paymentStatus: 'PAID_ONLINE',
        paymentMethod: 'UPI / PhonePe',
        status: 'new',
        orderPlacedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      {
        orderCode: 'OB-8488',
        restaurantId,
        restaurantName: restaurantName || 'ONE BUDDY Kitchen',
        customer: {
          name: 'Ananya Verma',
          phone: '+91 98112 34567',
          deliveryAddress: 'Villa 18, Palm Meadows, Kondapur, Hyderabad',
        },
        items: [
          {
            itemId: 'item_3',
            name: 'Paneer Butter Masala',
            dietary: 'veg',
            quantity: 1,
            unitPrice: 240,
            totalPrice: 240,
          },
          {
            itemId: 'item_4',
            name: 'Butter Naan',
            dietary: 'veg',
            quantity: 3,
            unitPrice: 45,
            totalPrice: 135,
          },
        ],
        subtotal: 375,
        itemCount: 4,
        tax: 18,
        deliveryFee: 30,
        restaurantCommission: 38,
        netPayout: 337,
        totalAmount: 423,
        paymentStatus: 'PAID_ONLINE',
        paymentMethod: 'Credit Card',
        status: 'preparing',
        prepTimeMinutes: 20,
        deliveryPartner: {
          name: 'Suresh Kumar',
          phone: '+91 97001 22334',
          vehicleNumber: 'TS 09 EQ 4821',
          estimatedArrivalMins: 10,
        },
        orderPlacedAt: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
        acceptedAt: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      {
        orderCode: 'OB-8475',
        restaurantId,
        restaurantName: restaurantName || 'ONE BUDDY Kitchen',
        customer: {
          name: 'Vikram Singh',
          phone: '+91 99887 76655',
          deliveryAddress: 'Cyber Gateway Block B, Madhapur, Hyderabad',
        },
        items: [
          {
            itemId: 'item_5',
            name: 'Crispy Veg Spring Rolls',
            dietary: 'veg',
            quantity: 2,
            unitPrice: 180,
            totalPrice: 360,
          },
        ],
        subtotal: 360,
        itemCount: 2,
        tax: 18,
        deliveryFee: 35,
        restaurantCommission: 36,
        netPayout: 324,
        totalAmount: 413,
        paymentStatus: 'PAID_ONLINE',
        paymentMethod: 'UPI / GPay',
        status: 'ready_for_pickup',
        deliveryPartner: {
          name: 'Mohammed Irfan',
          phone: '+91 96521 00987',
          vehicleNumber: 'TS 08 FA 1928',
          estimatedArrivalMins: 2,
        },
        orderPlacedAt: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
        acceptedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
        preparedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
      {
        orderCode: 'OB-8460',
        restaurantId,
        restaurantName: restaurantName || 'ONE BUDDY Kitchen',
        customer: {
          name: 'Pooja Reddy',
          phone: '+91 91234 56789',
          deliveryAddress: 'Apt 101, Lakeview Residency, Gachibowli, Hyderabad',
        },
        items: [
          {
            itemId: 'item_1',
            name: 'Special Chicken Biryani',
            dietary: 'non_veg',
            quantity: 1,
            unitPrice: 320,
            totalPrice: 320,
          },
          {
            itemId: 'item_6',
            name: 'Gulab Jamun (2 pcs)',
            dietary: 'veg',
            quantity: 1,
            unitPrice: 90,
            totalPrice: 90,
          },
        ],
        subtotal: 410,
        itemCount: 2,
        tax: 20,
        deliveryFee: 40,
        restaurantCommission: 41,
        netPayout: 369,
        totalAmount: 470,
        paymentStatus: 'PAID_ONLINE',
        paymentMethod: 'UPI',
        status: 'delivered',
        deliveryPartner: {
          name: 'K. Ramesh',
          phone: '+91 98480 22338',
          vehicleNumber: 'TS 07 JK 9012',
        },
        orderPlacedAt: new Date(Date.now() - 95 * 60 * 1000).toISOString(),
        deliveredAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      },
    ];

    for (const orderData of mockOrders) {
      const orderRef = doc(collection(db, ORDERS_COLLECTION));
      await setDoc(orderRef, sanitizeFirestorePayload(orderData));
    }
  } catch (err) {
    console.warn('[OrderService] seedInitialOrdersIfEmpty warning:', err);
  }
}

