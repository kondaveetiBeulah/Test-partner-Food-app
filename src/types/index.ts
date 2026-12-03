/**
 * ONE BUDDY Food Partner - Comprehensive TypeScript Definitions
 */

export type ApplicationStatus =
  | 'draft'
  | 'submitted'
  | 'under_review'
  | 'needs_changes'
  | 'approved'
  | 'rejected';

export type BusinessType =
  | 'cloud_kitchen'
  | 'fine_dining'
  | 'casual_dining'
  | 'quick_service_restaurant'
  | 'cafe'
  | 'bakery_confectionery'
  | 'sweet_shop'
  | 'food_truck';

export type FoodCategory =
  | 'North Indian'
  | 'South Indian'
  | 'Biryani'
  | 'Chinese'
  | 'Continental'
  | 'Italian'
  | 'Fast Food'
  | 'Mughlai'
  | 'Desserts & Sweets'
  | 'Beverages & Juices'
  | 'Healthy Food & Salads'
  | 'Bakery'
  | 'Street Food';

export type DietaryType = 'pure_veg' | 'non_veg' | 'mixed';
export type ItemDietary = 'veg' | 'non_veg' | 'egg';

export interface DayTiming {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export type OperatingHours = {
  [day in 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday']: DayTiming;
};

export interface RestaurantLocation {
  latitude: number;
  longitude: number;
  formattedAddress: string;
}

export interface BankDetails {
  accountHolderName: string;
  accountNumber: string;
  ifscCode: string;
  bankName: string;
  branchName?: string;
  isVerified?: boolean;
}

export interface LegalDocuments {
  fssaiNumber: string;
  fssaiExpiryDate: string;
  fssaiDocUrl?: string;
  fssaiDocPath?: string;
  gstNumber?: string;
  gstDocUrl?: string;
  gstDocPath?: string;
  panNumber: string;
  panDocUrl?: string;
  panDocPath?: string;
}

export interface RestaurantPhotographs {
  restaurantImages: string[];
  kitchenImages: string[];
  storefrontImages: string[];
}

export interface RestaurantData {
  id: string;
  ownerUid: string;
  // Step 2: Restaurant Info
  restaurantName: string;
  logoUrl?: string;
  description: string;
  foodCategories: string[];
  phone: string;
  email: string;
  // Step 3: Owner Info
  ownerName: string;
  ownerMobile: string;
  ownerEmail: string;
  // Step 4: Restaurant Address
  completeAddress: string;
  city: string;
  state: string;
  pincode: string;
  location?: RestaurantLocation;
  // Step 5: Business Info
  businessType: BusinessType;
  dietaryType: DietaryType;
  costForTwo: number;
  avgPreparationTimeMins: number;
  operatingHours: OperatingHours;
  // Step 6: Legal Documents
  legalDocuments: LegalDocuments;
  // Step 7: Photographs
  photographs: RestaurantPhotographs;
  // Step 8: Bank Details
  bankDetails: BankDetails;
  // Progress & Review
  currentStep: number; // 2 to 9
  onboardingStatus: ApplicationStatus;
  statusNotes?: string;
  isOpen: boolean;
  acceptingOrders: boolean;
  rating?: number;
  ratingCount?: number;
  createdAt?: any;
  updatedAt?: any;
}

// Order Management
export type OrderStatus =
  | 'new'
  | 'accepted'
  | 'preparing'
  | 'ready_for_pickup'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled';

export interface OrderItemCustomization {
  groupName: string;
  optionName: string;
  priceDelta: number;
}

export interface FoodOrderItem {
  itemId: string;
  name: string;
  dietary: ItemDietary;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  customizations?: OrderItemCustomization[];
  specialInstructions?: string;
}

export interface CustomerDetails {
  uid?: string;
  name: string;
  phone: string;
  deliveryAddress: string;
}

export interface DeliveryPartnerInfo {
  id?: string;
  name: string;
  phone: string;
  vehicleNumber?: string;
  assignedAt?: string;
  estimatedArrivalMins?: number;
}

export interface FoodOrder {
  id: string;
  orderCode: string;
  restaurantId: string;
  restaurantName: string;
  customer: CustomerDetails;
  items: FoodOrderItem[];
  subtotal: number;
  itemCount: number;
  tax: number;
  deliveryFee: number;
  restaurantCommission: number;
  netPayout: number;
  totalAmount: number;
  paymentStatus: 'PAID_ONLINE' | 'CASH_ON_DELIVERY' | 'PENDING';
  paymentMethod: string;
  status: OrderStatus;
  cancellationReason?: string;
  cancelledBy?: 'partner' | 'customer' | 'admin';
  deliveryPartner?: DeliveryPartnerInfo;
  prepTimeMinutes?: number;
  orderPlacedAt: any;
  acceptedAt?: any;
  preparedAt?: any;
  pickupAt?: any;
  deliveredAt?: any;
  cancelledAt?: any;
  createdAt: any;
  updatedAt: any;
}

// Menu Management
export interface FoodMenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  discountPrice?: number | null;
  dietary: ItemDietary;
  imageUrl?: string;
  isAvailable: boolean;
  prepTimeMins: number;
  spicyLevel?: 0 | 1 | 2 | 3;
  bestseller?: boolean;
  sortOrder?: number;
  createdAt?: any;
  updatedAt?: any;
}

// Earnings & Payouts
export interface EarningsOverview {
  totalEarnings: number;
  dailyEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  todayOrdersCount: number;
  pendingOrdersCount: number;
  completedOrdersCount: number;
}

export interface TransactionRecord {
  id: string;
  orderId: string;
  orderCode: string;
  date: string;
  grossAmount: number;
  commission: number;
  taxDeduction: number;
  netEarning: number;
  payoutStatus: 'credited_to_wallet' | 'settled' | 'pending';
  timestamp: any;
}

export interface PayoutInfo {
  accountHolder: string;
  bankName: string;
  accountNumberMasked: string;
  ifscCode: string;
  settlementCycle: string;
  nextPayoutDate: string;
  pendingPayoutAmount: number;
}

