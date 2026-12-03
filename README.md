# ONE BUDDY — Food Partner Mobile Application

A production-grade React Native & TypeScript mobile application for ONE BUDDY Food Partners (Merchants / Cloud Kitchens / Restaurants), built for Expo SDK and compatible with **Expo Go**.

---

## 🚀 Key Features

### 1. Step-by-Step Food Partner Onboarding (Starting from Step 2)
Splash screen, phone number entry, and OTP verification are already handled. The onboarding experience starts immediately at **Step 2**:

- **Step 2: Restaurant Information (`Step2RestaurantInfoScreen.tsx`)**
  - Restaurant Name with validation (minimum 2 characters).
  - Restaurant Logo picker & preview (uploaded to Firebase Storage).
  - Description of kitchen / specialty items (minimum 10 characters).
  - Multi-select food categories / cuisines (Biryani, North Indian, South Indian, Chinese, Fast Food, Continental, Desserts, etc.).
  - Official restaurant phone number (10-digit Indian mobile validation) and contact email.
- **Step 3: Owner Information (`Step3OwnerInfoScreen.tsx`)**
  - Authorized proprietor / managing director name.
  - Personal 10-digit mobile number for order escalation.
  - Owner email address for official financial statements and tax invoices.
- **Step 4: Restaurant Address (`Step4RestaurantAddressScreen.tsx`)**
  - Complete shop/building number and street address.
  - City and State selection.
  - 6-digit Indian PIN code validation.
  - Map GPS location coordinates (Latitude / Longitude) with quick location presets for delivery pickup routing.
- **Step 5: Business Information (`Step5BusinessInfoScreen.tsx`)**
  - Business type selection (Cloud Kitchen, Casual Dining, QSR, Fine Dining, Cafe, Bakery).
  - Dietary classification (100% Pure Veg, Veg & Non-Veg, Non-Veg Specialist).
  - Estimated cost for two and average preparation time.
  - Daily operating schedule and opening/closing hours.
- **Step 6: Legal Documents (`Step6LegalDocumentsScreen.tsx`)**
  - FSSAI food license number (14-digit validation) & certificate document upload.
  - Expiry date tracking.
  - Business / Proprietor PAN number (10-character alphanumeric validation) & PAN document upload.
  - GSTIN registration (15-character validation) & GST certificate upload (with toggle for exempt businesses).
- **Step 7: Restaurant Photographs (`Step7RestaurantImagesScreen.tsx`)**
  - Storefront / signage photograph for rider pickup navigation.
  - Kitchen & food preparation area photograph for food hygiene inspection.
  - Dining / ambience photograph for customer app catalog display.
- **Step 8: Bank Details (`Step8BankDetailsScreen.tsx`)**
  - Bank account holder name.
  - Account number and confirmation check (masked input support).
  - Bank IFSC code (11-character alphanumeric validation).
  - Bank name.
- **Step 9: Review & Submit (`Step9ReviewSubmitScreen.tsx`)**
  - Categorized summary cards of all submitted information.
  - Interactive **"Edit"** buttons allowing partners to jump back to any previous step.
  - Legal declaration checkbox and submission to Firebase.

---

### 2. Onboarding Functionality & Status Gating
- **Progress Tracking:** Persistent progress bar, step counter (`STEP X OF 9`), and completion percentage.
- **Incomplete Resume:** Automatically stores and resumes incomplete drafts from Firestore (`currentStep`).
- **Application Statuses:**
  - `draft`: Incomplete onboarding.
  - `submitted`: Application submitted to system queue.
  - `under_review`: Compliance desk reviewing FSSAI license & kitchen photos.
  - `needs_changes`: Reviewer requested modifications with specific feedback notes.
  - `approved`: Merchant verified and active.
  - `rejected`: Application declined.
- **Strict Dashboard Access Restriction:** Partners can **only** enter the main dashboard once their status is confirmed as `approved` by the backend.
- **Interactive Verification Status Screen (`VerificationStatusScreen.tsx`):**
  - Real-time Firestore listener that detects status updates immediately.
  - Includes a fast simulation bar for development and testing of all verification states.

---

### 3. Food Partner Dashboard
- **Top Section:**
  - Restaurant name and brand logo.
  - Live approval status badge (`APPROVED & LIVE`).
  - Instant Store Online / Closed switch (real-time Firestore update of `isOpen` and `acceptingOrders`).
  - Notification icon with live unread badge.
  - Quick Profile avatar button navigating to the Account screen.
- **Overview Metrics:**
  - Today's Orders count.
  - Total Net Earnings (₹).
  - Completed Orders.
  - Active / Pending Orders.
- **Order Management Screen (`OrdersScreen.tsx`):**
  - Filter tabs: `All`, `New`, `Accepted`, `Preparing`, `Ready`, `On Delivery`, `Delivered`, `Cancelled`.
  - Full order details: Customer name, phone, delivery address, item quantities, dietary badges, unit prices, special cooking instructions, payment mode, and assigned delivery partner info.
  - State machine actions: `Accept Order (20m)`, `Decline Order`, `Start Preparing Food`, `Mark Ready for Pickup`, `Handover to Rider`, and `Confirm Delivered`.
  - Itemized bill breakdown modal.
- **Menu Management Screen (`MenuScreen.tsx`):**
  - Add, edit, and delete food items.
  - Image upload to Firebase Storage with image picker.
  - Instant stock availability toggle (`In Stock` / `Out of Stock`).
  - Search items by title, category filter pills, and Veg / Non-Veg filter chips.
  - Customizable price, discounted price, prep time, dietary tags, and spiciness level.
- **Earnings Screen (`EarningsScreen.tsx`):**
  - Total net earnings, daily earnings, weekly earnings, and monthly earnings.
  - Verified bank account details and settlement cycle schedule.
  - Full transaction ledger showing gross amount, platform commissions, taxes, and net payout.
- **Account Screen (`AccountScreen.tsx`):**
  - Restaurant profile, owner details, operating hours, compliance licenses, and bank info.
  - Dedicated partner support desk modal with toll-free hotline and email.
  - Test / Re-run Onboarding button to restart step 2 testing.

---

## 🛠️ Project Structure

```
c:\Users\beula\OneDrive\Desktop\Test-App\
├── App.tsx                      # Root entry point with Providers & NavigationContainer
├── app.json                     # Expo configuration for Expo Go
├── package.json                 # Dependencies & scripts
├── tsconfig.json                # TypeScript configuration
├── .env                         # Firebase environment variables
└── src/
    ├── components/              # Reusable UI components (.tsx)
    │   ├── Button.tsx
    │   ├── Card.tsx
    │   ├── DocumentUploadField.tsx
    │   ├── EmptyState.tsx
    │   ├── ImagePickerField.tsx
    │   ├── Input.tsx
    │   ├── SkeletonLoader.tsx
    │   ├── StatusBadge.tsx
    │   └── Stepper.tsx
    ├── constants/               # Brand theme & tokens (.ts)
    │   └── theme.ts
    ├── context/                 # State management (.tsx)
    │   ├── AuthContext.tsx
    │   ├── OrderContext.tsx
    │   └── RestaurantContext.tsx
    ├── navigation/              # React Navigation (.tsx)
    │   ├── RootNavigator.tsx
    │   └── TabNavigator.tsx
    ├── screens/                 # All screens (.tsx)
    │   ├── onboarding/
    │   │   ├── Step2RestaurantInfoScreen.tsx
    │   │   ├── Step3OwnerInfoScreen.tsx
    │   │   ├── Step4RestaurantAddressScreen.tsx
    │   │   ├── Step5BusinessInfoScreen.tsx
    │   │   ├── Step6LegalDocumentsScreen.tsx
    │   │   ├── Step7RestaurantImagesScreen.tsx
    │   │   ├── Step8BankDetailsScreen.tsx
    │   │   ├── Step9ReviewSubmitScreen.tsx
    │   │   └── VerificationStatusScreen.tsx
    │   ├── dashboard/
    │   │   └── DashboardScreen.tsx
    │   ├── orders/
    │   │   └── OrdersScreen.tsx
    │   ├── menu/
    │   │   └── MenuScreen.tsx
    │   ├── earnings/
    │   │   └── EarningsScreen.tsx
    │   └── account/
    │       └── AccountScreen.tsx
    ├── services/                # Firebase & backend services (.ts)
    │   ├── earningsService.ts
    │   ├── firebase.ts
    │   ├── menuService.ts
    │   ├── orderService.ts
    │   ├── restaurantService.ts
    │   └── storageService.ts
    ├── types/                   # TypeScript interfaces & types (.ts)
    │   └── index.ts
    └── utils/                   # Validation & formatting helpers (.ts)
        └── validators.ts
```

---

## 💻 Commands to Install & Run

### 1. Install Dependencies
```bash
npm install
```

### 2. Start with Expo Go
```bash
npx expo start
```

### 3. Open on Android Device
- Download the **Expo Go** app from the Google Play Store on your phone.
- Scan the QR code shown in the terminal.
- Or press `a` in the terminal to open in an Android Emulator.

