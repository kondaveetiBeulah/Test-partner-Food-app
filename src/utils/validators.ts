/**
 * ONE BUDDY Validation & Formatting Helpers
 */

export function isValidEmail(email: string): boolean {
  if (!email) return false;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

export function isValidIndianPhone(phone: string): boolean {
  if (!phone) return false;
  const cleaned = phone.replace(/\D/g, '');
  // Handles 10 digits or 12 digits (+91)
  if (cleaned.length === 10) return /^[6-9]\d{9}$/.test(cleaned);
  if (cleaned.length === 12 && cleaned.startsWith('91')) return /^[6-9]\d{9}$/.test(cleaned.substring(2));
  return false;
}

export function isValidPincode(pincode: string): boolean {
  if (!pincode) return false;
  const cleaned = pincode.replace(/\D/g, '');
  return /^[1-9][0-9]{5}$/.test(cleaned);
}

export function isValidFSSAI(fssai: string): boolean {
  if (!fssai) return false;
  const cleaned = fssai.replace(/\D/g, '');
  return cleaned.length === 14;
}

export function isValidPAN(pan: string): boolean {
  if (!pan) return false;
  const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/;
  return panRegex.test(pan.trim().toUpperCase());
}

export function isValidGST(gst: string): boolean {
  if (!gst) return true; // GST may be optional for small eateries
  const gstRegex = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
  return gstRegex.test(gst.trim().toUpperCase());
}

export function isValidIFSC(ifsc: string): boolean {
  if (!ifsc) return false;
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  return ifscRegex.test(ifsc.trim().toUpperCase());
}

export function isValidAccountNumber(accountNumber: string): boolean {
  if (!accountNumber) return false;
  const cleaned = accountNumber.replace(/\D/g, '');
  return cleaned.length >= 9 && cleaned.length <= 18;
}

export function formatCurrencyINR(amount: number | undefined | null): string {
  if (typeof amount !== 'number' || isNaN(amount)) return '₹0';
  return '₹' + amount.toLocaleString('en-IN');
}

export function formatTimestamp(timestamp: any): string {
  if (!timestamp) return '';
  try {
    let date: Date;
    if (typeof timestamp.toDate === 'function') {
      date = timestamp.toDate();
    } else if (typeof timestamp === 'number') {
      date = new Date(timestamp);
    } else if (typeof timestamp === 'string') {
      date = new Date(timestamp);
    } else {
      date = new Date();
    }
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: true });
  } catch {
    return '';
  }
}

export function formatDateString(timestamp: any): string {
  if (!timestamp) return '';
  try {
    let date: Date;
    if (typeof timestamp.toDate === 'function') {
      date = timestamp.toDate();
    } else if (typeof timestamp === 'number') {
      date = new Date(timestamp);
    } else if (typeof timestamp === 'string') {
      date = new Date(timestamp);
    } else {
      date = new Date();
    }
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch {
    return '';
  }
}

