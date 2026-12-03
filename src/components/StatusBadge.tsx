import React from 'react';
import { View, Text, StyleSheet, ViewStyle } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../constants/theme';
import { ApplicationStatus, OrderStatus, ItemDietary } from '../types';

interface StatusBadgeProps {
  type: 'application' | 'order' | 'dietary';
  status: ApplicationStatus | OrderStatus | ItemDietary | string;
  style?: ViewStyle;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ type, status, style }) => {
  if (type === 'dietary') {
    const isVeg = status === 'veg';
    const isEgg = status === 'egg';
    const borderColor = isVeg ? Colors.vegGreen : isEgg ? Colors.eggYellow : Colors.nonVegRed;
    return (
      <View style={[styles.dietaryBox, { borderColor }, style]}>
        <View style={[styles.dietaryCircle, { backgroundColor: borderColor }]} />
      </View>
    );
  }

  const getConfig = () => {
    switch (status) {
      // Application Statuses
      case 'approved':
        return { label: 'APPROVED', bg: Colors.successLight, text: Colors.success };
      case 'under_review':
        return { label: 'UNDER REVIEW', bg: Colors.warningLight, text: '#B45309' };
      case 'submitted':
        return { label: 'SUBMITTED', bg: Colors.infoLight, text: '#1D4ED8' };
      case 'needs_changes':
        return { label: 'NEEDS CHANGES', bg: '#FFEDD5', text: '#C2410C' };
      case 'rejected':
        return { label: 'REJECTED', bg: Colors.errorLight, text: Colors.error };
      case 'draft':
        return { label: 'DRAFT', bg: '#F1F5F9', text: Colors.textSecondary };

      // Order Statuses
      case 'new':
        return { label: 'NEW ORDER', bg: Colors.infoLight, text: '#1D4ED8' };
      case 'accepted':
        return { label: 'ACCEPTED', bg: '#E0E7FF', text: '#4338CA' };
      case 'preparing':
        return { label: 'PREPARING', bg: Colors.warningLight, text: '#B45309' };
      case 'ready_for_pickup':
        return { label: 'READY FOR PICKUP', bg: '#F3E8FF', text: '#7E22CE' };
      case 'out_for_delivery':
        return { label: 'OUT FOR DELIVERY', bg: '#FEF9C3', text: '#A16207' };
      case 'delivered':
        return { label: 'DELIVERED', bg: Colors.successLight, text: Colors.success };
      case 'cancelled':
        return { label: 'CANCELLED', bg: Colors.errorLight, text: Colors.error };

      default:
        return { label: String(status).toUpperCase(), bg: '#F1F5F9', text: Colors.textSecondary };
    }
  };

  const { label, bg, text } = getConfig();

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      <Text style={[styles.badgeText, { color: text }]}>{label}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 3,
    borderRadius: BorderRadius.sm,
    alignSelf: 'flex-start',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  dietaryBox: {
    width: 16,
    height: 16,
    borderWidth: 1.5,
    borderRadius: 3,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  dietaryCircle: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
});

