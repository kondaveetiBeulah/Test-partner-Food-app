import {
  collection,
  doc,
  getDoc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, sanitizeFirestorePayload } from './firebase';
import { ApplicationStatus, RestaurantData } from '../types';

export const RESTAURANTS_COLLECTION = 'restaurants';

export const INITIAL_DEFAULT_RESTAURANT: Omit<RestaurantData, 'id' | 'ownerUid'> = {
  restaurantName: '',
  logoUrl: '',
  description: '',
  foodCategories: [],
  phone: '',
  email: '',
  ownerName: '',
  ownerMobile: '',
  ownerEmail: '',
  completeAddress: '',
  city: '',
  state: '',
  pincode: '',
  location: {
    latitude: 17.385044,
    longitude: 78.486671,
    formattedAddress: '',
  },
  businessType: 'casual_dining',
  dietaryType: 'mixed',
  costForTwo: 350,
  avgPreparationTimeMins: 25,
  operatingHours: {
    monday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:00 PM' },
    tuesday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:00 PM' },
    wednesday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:00 PM' },
    thursday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:00 PM' },
    friday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:00 PM' },
    saturday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:30 PM' },
    sunday: { isOpen: true, openTime: '10:00 AM', closeTime: '11:30 PM' },
  },
  legalDocuments: {
    fssaiNumber: '',
    fssaiExpiryDate: '',
    panNumber: '',
  },
  photographs: {
    restaurantImages: [],
    kitchenImages: [],
    storefrontImages: [],
  },
  bankDetails: {
    accountHolderName: '',
    accountNumber: '',
    ifscCode: '',
    bankName: '',
  },
  currentStep: 2,
  onboardingStatus: 'draft',
  isOpen: true,
  acceptingOrders: true,
  rating: 4.5,
  ratingCount: 12,
};

export async function getRestaurantById(id: string): Promise<RestaurantData | null> {
  if (!id) return null;
  try {
    const snap = await getDoc(doc(db, RESTAURANTS_COLLECTION, id));
    if (snap.exists()) {
      return { id: snap.id, ...(snap.data() as any) } as RestaurantData;
    }
    return null;
  } catch (error) {
    console.error('[RestaurantService] getRestaurantById error:', error);
    return null;
  }
}

/**
 * Retrieves the restaurant document for the given partner UID.
 */
export async function getRestaurantByOwnerUid(ownerUid: string): Promise<RestaurantData | null> {
  if (!ownerUid) return null;
  try {
    const q = query(collection(db, RESTAURANTS_COLLECTION), where('ownerUid', '==', ownerUid));
    const snapshot = await getDocs(q);
    if (!snapshot.empty) {
      const d = snapshot.docs[0];
      return { id: d.id, ...(d.data() as any) } as RestaurantData;
    }
    return null;
  } catch (error) {
    console.error('[RestaurantService] getRestaurantByOwnerUid error:', error);
    return null;
  }
}

/**
 * Subscribes to real-time restaurant document updates.
 */
export function subscribeToRestaurant(
  restaurantId: string,
  onUpdate: (data: RestaurantData | null) => void,
  onError?: (err: Error) => void
): () => void {
  if (!restaurantId) {
    onUpdate(null);
    return () => {};
  }

  const docRef = doc(db, RESTAURANTS_COLLECTION, restaurantId);
  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        onUpdate({ id: snap.id, ...(snap.data() as any) } as RestaurantData);
      } else {
        onUpdate(null);
      }
    },
    (err) => {
      console.warn('[RestaurantService] Realtime listener error:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Saves or updates onboarding step data in Firestore.
 */
export async function saveOnboardingStep(
  restaurantId: string | null,
  ownerUid: string,
  stepNumber: number,
  stepData: Partial<RestaurantData>
): Promise<string> {
  try {
    const targetId = restaurantId || `rest_${ownerUid}`;
    const docRef = doc(db, RESTAURANTS_COLLECTION, targetId);

    const payload: Partial<RestaurantData> & Record<string, any> = {
      ...stepData,
      ownerUid,
      currentStep: Math.max(stepNumber, (stepData.currentStep || stepNumber)),
      updatedAt: serverTimestamp(),
    };

    if (!restaurantId) {
      payload.createdAt = serverTimestamp();
      payload.onboardingStatus = payload.onboardingStatus || 'draft';
    }

    await setDoc(docRef, sanitizeFirestorePayload(payload), { merge: true });
    return targetId;
  } catch (error: any) {
    console.error('[RestaurantService] saveOnboardingStep error:', error);
    throw new Error(`Failed to save step: ${error?.message || error}`);
  }
}

/**
 * Submits the application for admin review.
 */
export async function submitRestaurantApplication(
  restaurantId: string
): Promise<void> {
  if (!restaurantId) throw new Error('Restaurant ID is required to submit application');
  try {
    const docRef = doc(db, RESTAURANTS_COLLECTION, restaurantId);
    await updateDoc(
      docRef,
      sanitizeFirestorePayload({
        onboardingStatus: 'under_review' as ApplicationStatus,
        submittedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error: any) {
    console.error('[RestaurantService] submitRestaurantApplication error:', error);
    throw new Error(`Failed to submit application: ${error?.message || error}`);
  }
}

/**
 * Toggles Open/Closed status of the restaurant.
 */
export async function toggleRestaurantOpenStatus(
  restaurantId: string,
  isOpen: boolean
): Promise<void> {
  if (!restaurantId) return;
  try {
    const docRef = doc(db, RESTAURANTS_COLLECTION, restaurantId);
    await updateDoc(
      docRef,
      sanitizeFirestorePayload({
        isOpen,
        acceptingOrders: isOpen,
        updatedAt: serverTimestamp(),
      })
    );
  } catch (error: any) {
    console.error('[RestaurantService] toggleRestaurantOpenStatus error:', error);
    throw error;
  }
}

/**
 * Helper to update approval status directly (for testing or verification flow)
 */
export async function updateRestaurantApprovalStatus(
  restaurantId: string,
  status: ApplicationStatus,
  statusNotes?: string
): Promise<void> {
  if (!restaurantId) return;
  const docRef = doc(db, RESTAURANTS_COLLECTION, restaurantId);
  await updateDoc(
    docRef,
    sanitizeFirestorePayload({
      onboardingStatus: status,
      statusNotes: statusNotes || null,
      updatedAt: serverTimestamp(),
    })
  );
}

