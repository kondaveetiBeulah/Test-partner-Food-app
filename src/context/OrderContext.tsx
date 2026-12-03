import React, { createContext, useContext, useEffect, useState } from 'react';
import { FoodOrder, OrderStatus } from '../types';
import {
  subscribeToRestaurantOrders,
  updateOrderStatus,
} from '../services/orderService';
import { useRestaurant } from './RestaurantContext';

interface OrderContextType {
  orders: FoodOrder[];
  isLoading: boolean;
  activeOrderCount: number;
  newOrderCount: number;
  acceptOrder: (orderId: string, prepTimeMins?: number) => Promise<void>;
  startPreparing: (orderId: string) => Promise<void>;
  markReadyForPickup: (orderId: string) => Promise<void>;
  dispatchOrder: (orderId: string) => Promise<void>;
  markDelivered: (orderId: string) => Promise<void>;
  cancelOrder: (orderId: string, reason: string) => Promise<void>;
}

const OrderContext = createContext<OrderContextType>({
  orders: [],
  isLoading: true,
  activeOrderCount: 0,
  newOrderCount: 0,
  acceptOrder: async () => {},
  startPreparing: async () => {},
  markReadyForPickup: async () => {},
  dispatchOrder: async () => {},
  markDelivered: async () => {},
  cancelOrder: async () => {},
});

export const OrderProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { restaurantId } = useRestaurant();
  const [orders, setOrders] = useState<FoodOrder[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    if (!restaurantId) {
      setOrders([]);
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    const unsub = subscribeToRestaurantOrders(
      restaurantId,
      (liveOrders) => {
        setOrders(liveOrders);
        setIsLoading(false);
      },
      (err) => {
        console.warn('[OrderContext] orders listener error:', err);
        setIsLoading(false);
      }
    );

    return () => unsub();
  }, [restaurantId]);

  const activeOrderCount = orders.filter(
    (o) => o.status !== 'delivered' && o.status !== 'cancelled'
  ).length;

  const newOrderCount = orders.filter((o) => o.status === 'new').length;

  const acceptOrder = async (orderId: string, prepTimeMins: number = 20) => {
    await updateOrderStatus(orderId, 'accepted', { prepTimeMinutes: prepTimeMins });
  };

  const startPreparing = async (orderId: string) => {
    await updateOrderStatus(orderId, 'preparing');
  };

  const markReadyForPickup = async (orderId: string) => {
    await updateOrderStatus(orderId, 'ready_for_pickup');
  };

  const dispatchOrder = async (orderId: string) => {
    await updateOrderStatus(orderId, 'out_for_delivery');
  };

  const markDelivered = async (orderId: string) => {
    await updateOrderStatus(orderId, 'delivered');
  };

  const cancelOrder = async (orderId: string, reason: string) => {
    await updateOrderStatus(orderId, 'cancelled', {
      cancellationReason: reason,
      cancelledBy: 'partner',
    });
  };

  return (
    <OrderContext.Provider
      value={{
        orders,
        isLoading,
        activeOrderCount,
        newOrderCount,
        acceptOrder,
        startPreparing,
        markReadyForPickup,
        dispatchOrder,
        markDelivered,
        cancelOrder,
      }}
    >
      {children}
    </OrderContext.Provider>
  );
};

export function useOrders() {
  return useContext(OrderContext);
}

