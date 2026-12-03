import {
  collection,
  deleteDoc,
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
import { FoodMenuItem } from '../types';

export const MENU_COLLECTION = 'foodItems';

export const DEFAULT_MENU_CATEGORIES = [
  'All',
  'Biryani',
  'Starters',
  'Main Course',
  'Breads & Rice',
  'Desserts',
  'Beverages',
];

/**
 * Subscribes to real-time menu items for a restaurant.
 */
export function subscribeToMenuItems(
  restaurantId: string,
  onUpdate: (items: FoodMenuItem[]) => void,
  onError?: (err: Error) => void
): () => void {
  if (!restaurantId) {
    onUpdate([]);
    return () => {};
  }

  const q = query(
    collection(db, MENU_COLLECTION),
    where('restaurantId', '==', restaurantId)
  );

  return onSnapshot(
    q,
    (snapshot) => {
      const items: FoodMenuItem[] = [];
      snapshot.forEach((d) => {
        items.push({ id: d.id, ...(d.data() as any) } as FoodMenuItem);
      });
      // Sort by category and sortOrder
      items.sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      onUpdate(items);
    },
    (err) => {
      console.warn('[MenuService] Menu listener error:', err);
      if (onError) onError(err);
    }
  );
}

/**
 * Adds a new food menu item.
 */
export async function addFoodMenuItem(
  item: Omit<FoodMenuItem, 'id' | 'createdAt' | 'updatedAt'>
): Promise<string> {
  const docRef = doc(collection(db, MENU_COLLECTION));
  await setDoc(
    docRef,
    sanitizeFirestorePayload({
      ...item,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    })
  );
  return docRef.id;
}

/**
 * Updates an existing food menu item.
 */
export async function updateFoodMenuItem(
  itemId: string,
  updates: Partial<FoodMenuItem>
): Promise<void> {
  if (!itemId) return;
  const docRef = doc(db, MENU_COLLECTION, itemId);
  await updateDoc(
    docRef,
    sanitizeFirestorePayload({
      ...updates,
      updatedAt: serverTimestamp(),
    })
  );
}

/**
 * Toggles availability of a food item instantly.
 */
export async function toggleItemAvailability(
  itemId: string,
  isAvailable: boolean
): Promise<void> {
  if (!itemId) return;
  const docRef = doc(db, MENU_COLLECTION, itemId);
  await updateDoc(
    docRef,
    sanitizeFirestorePayload({
      isAvailable,
      updatedAt: serverTimestamp(),
    })
  );
}

/**
 * Deletes a food item.
 */
export async function deleteFoodMenuItem(itemId: string): Promise<void> {
  if (!itemId) return;
  const docRef = doc(db, MENU_COLLECTION, itemId);
  await deleteDoc(docRef);
}

/**
 * Seeds initial menu items for newly onboarded restaurant.
 */
export async function seedInitialMenuIfEmpty(restaurantId: string): Promise<void> {
  if (!restaurantId) return;

  try {
    const q = query(
      collection(db, MENU_COLLECTION),
      where('restaurantId', '==', restaurantId)
    );
    const snap = await getDocs(q);
    if (snap.size > 0) return;

    const initialItems: Array<Omit<FoodMenuItem, 'id'>> = [
      {
        restaurantId,
        name: 'Hyderabadi Chicken Dum Biryani',
        description: 'Authentic dum biryani slow cooked with fragrant basmati rice, tender chicken, and secret spices.',
        category: 'Biryani',
        price: 320,
        discountPrice: 299,
        dietary: 'non_veg',
        imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800',
        isAvailable: true,
        prepTimeMins: 20,
        spicyLevel: 2,
        bestseller: true,
        sortOrder: 1,
      },
      {
        restaurantId,
        name: 'Paneer Butter Masala',
        description: 'Rich and creamy cottage cheese curry cooked in tomato gravy and finished with butter and cream.',
        category: 'Main Course',
        price: 240,
        dietary: 'veg',
        imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=800',
        isAvailable: true,
        prepTimeMins: 15,
        spicyLevel: 1,
        bestseller: true,
        sortOrder: 2,
      },
      {
        restaurantId,
        name: 'Butter Garlic Naan',
        description: 'Soft tandoori leavened flatbread brushed with crushed garlic and melted dairy butter.',
        category: 'Breads & Rice',
        price: 55,
        dietary: 'veg',
        imageUrl: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=800',
        isAvailable: true,
        prepTimeMins: 10,
        spicyLevel: 0,
        sortOrder: 3,
      },
      {
        restaurantId,
        name: 'Crispy Veg Spring Rolls',
        description: 'Golden fried wrappers stuffed with finely shredded cabbage, carrots, bell peppers and scallions.',
        category: 'Starters',
        price: 180,
        dietary: 'veg',
        imageUrl: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=800',
        isAvailable: true,
        prepTimeMins: 12,
        spicyLevel: 1,
        sortOrder: 4,
      },
      {
        restaurantId,
        name: 'Royal Gulab Jamun (2 Pcs)',
        description: 'Warm soft milk solids dumplings immersed in aromatic cardamom and saffron sugar syrup.',
        category: 'Desserts',
        price: 90,
        dietary: 'veg',
        imageUrl: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=800',
        isAvailable: true,
        prepTimeMins: 5,
        spicyLevel: 0,
        sortOrder: 5,
      },
    ];

    for (const item of initialItems) {
      const docRef = doc(collection(db, MENU_COLLECTION));
      await setDoc(
        docRef,
        sanitizeFirestorePayload({
          ...item,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    }
  } catch (err) {
    console.warn('[MenuService] seedInitialMenuIfEmpty notice:', err);
  }
}

