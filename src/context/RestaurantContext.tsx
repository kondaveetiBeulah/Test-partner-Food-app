import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  ApplicationStatus,
  RestaurantData,
} from '../types';
import {
  INITIAL_DEFAULT_RESTAURANT,
  getRestaurantById,
  getRestaurantByOwnerUid,
  saveOnboardingStep,
  submitRestaurantApplication,
  subscribeToRestaurant,
  toggleRestaurantOpenStatus,
  updateRestaurantApprovalStatus,
} from '../services/restaurantService';
import { useAuth } from './AuthContext';
import { seedInitialMenuIfEmpty } from '../services/menuService';
import { seedInitialOrdersIfEmpty } from '../services/orderService';

interface RestaurantContextType {
  restaurant: RestaurantData | null;
  restaurantId: string | null;
  isLoading: boolean;
  isSaving: boolean;
  saveStep: (stepNumber: number, stepData: Partial<RestaurantData>) => Promise<void>;
  submitApplication: () => Promise<void>;
  toggleOpen: (open: boolean) => Promise<void>;
  setTestStatus: (status: ApplicationStatus, notes?: string) => Promise<void>;
  resetOnboardingForTesting: () => Promise<void>;
}

const RestaurantContext = createContext<RestaurantContextType>({
  restaurant: null,
  restaurantId: null,
  isLoading: true,
  isSaving: false,
  saveStep: async () => {},
  submitApplication: async () => {},
  toggleOpen: async () => {},
  setTestStatus: async () => {},
  resetOnboardingForTesting: async () => {},
});

const REST_ID_KEY = '@onebuddy_active_restaurant_id';

export const RestaurantProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, uid, isLoading: isAuthLoading } = useAuth();
  const [restaurant, setRestaurant] = useState<RestaurantData | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  // Initialize or fetch restaurant when authenticated user changes
  useEffect(() => {
    let unsubscribeSnap: (() => void) | undefined;
    let isMounted = true;

    async function loadRestaurant() {
      if (isAuthLoading) {
        return;
      }

      if (!uid) {
        // User signed out — clear any previous restaurant state
        if (isMounted) {
          setRestaurant(null);
          setRestaurantId(null);
          setIsLoading(false);
        }
        return;
      }

      setIsLoading(true);
      try {
        // Look up by authenticated ownerUid first, then by deterministic doc id
        let existing = await getRestaurantByOwnerUid(uid);
        const deterministicId = `rest_${uid}`;
        if (!existing) {
          existing = await getRestaurantById(deterministicId);
        }

        const activeId = existing ? existing.id : deterministicId;

        if (!existing) {
          // Initialize a draft document for this newly registered partner
          await saveOnboardingStep(activeId, uid, 2, {
            ...INITIAL_DEFAULT_RESTAURANT,
            ownerUid: uid,
            id: activeId,
            email: user?.email || '',
            ownerEmail: user?.email || '',
            ownerName: user?.displayName || '',
          });
        }

        if (isMounted) {
          setRestaurantId(activeId);
          await AsyncStorage.setItem(REST_ID_KEY, activeId);

          // Realtime listener for restaurant document
          unsubscribeSnap = subscribeToRestaurant(
            activeId,
            async (updated) => {
              if (isMounted) {
                if (updated) {
                  setRestaurant(updated);
                }
                setIsLoading(false);

                // If approved, ensure demo menu and orders exist for the partner
                if (updated && updated.onboardingStatus === 'approved') {
                  seedInitialMenuIfEmpty(updated.id);
                  seedInitialOrdersIfEmpty(updated.id, updated.restaurantName);
                }
              }
            },
            (err) => {
              console.warn('[RestaurantContext] subscribe error:', err);
              if (isMounted) setIsLoading(false);
            }
          );
        }
      } catch (err) {
        console.error('[RestaurantContext] loadRestaurant error:', err);
        if (isMounted) setIsLoading(false);
      }
    }

    loadRestaurant();

    return () => {
      isMounted = false;
      if (unsubscribeSnap) unsubscribeSnap();
    };
  }, [uid, isAuthLoading]);

  const saveStep = async (stepNumber: number, stepData: Partial<RestaurantData>) => {
    if (!uid) {
      throw new Error('You must be signed in to save onboarding progress.');
    }
    setIsSaving(true);
    try {
      const activeId = restaurantId || `rest_${uid}`;
      await saveOnboardingStep(activeId, uid, stepNumber, stepData);
      setRestaurantId(activeId);
      await AsyncStorage.setItem(REST_ID_KEY, activeId);
      // Optimistically update local restaurant state
      setRestaurant((prev) => ({
        ...(prev || (INITIAL_DEFAULT_RESTAURANT as any)),
        ...stepData,
        id: activeId,
        ownerUid: uid,
        currentStep: Math.max(stepNumber, stepData.currentStep || stepNumber),
      }));
    } catch (err) {
      console.error('[RestaurantContext] saveStep failed:', err);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  const submitApplication = async () => {
    if (!restaurantId) return;
    setIsSaving(true);
    try {
      await submitRestaurantApplication(restaurantId);
    } catch (err) {
      console.error('[RestaurantContext] submitApplication failed:', err);
      throw err;
    } finally {
      setIsSaving(false);
    }
  };

  const toggleOpen = async (open: boolean) => {
    if (!restaurantId) return;
    try {
      await toggleRestaurantOpenStatus(restaurantId, open);
    } catch (err) {
      console.error('[RestaurantContext] toggleOpen failed:', err);
      throw err;
    }
  };

  const setTestStatus = async (status: ApplicationStatus, notes?: string) => {
    if (!restaurantId) return;
    try {
      await updateRestaurantApprovalStatus(restaurantId, status, notes);
    } catch (err) {
      console.error('[RestaurantContext] setTestStatus failed:', err);
      throw err;
    }
  };

  const resetOnboardingForTesting = async () => {
    if (!restaurantId || !uid) return;
    try {
      await saveOnboardingStep(restaurantId, uid, 2, {
        currentStep: 2,
        onboardingStatus: 'draft',
      });
    } catch (err) {
      console.error('[RestaurantContext] resetOnboarding failed:', err);
    }
  };

  return (
    <RestaurantContext.Provider
      value={{
        restaurant,
        restaurantId,
        isLoading,
        isSaving,
        saveStep,
        submitApplication,
        toggleOpen,
        setTestStatus,
        resetOnboardingForTesting,
      }}
    >
      {children}
    </RestaurantContext.Provider>
  );
};

export function useRestaurant() {
  return useContext(RestaurantContext);
}

