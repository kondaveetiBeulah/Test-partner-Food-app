import React, { useEffect, useRef } from 'react';
import { View, Animated, StyleSheet, ViewStyle } from 'react-native';
import { BorderRadius } from '../constants/theme';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  width = '100%',
  height = 20,
  borderRadius = BorderRadius.sm,
  style,
}) => {
  const opacity = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.8,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.3,
          duration: 800,
          useNativeDriver: true,
        }),
      ])
    );
    pulse.start();
    return () => pulse.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        styles.skeleton,
        {
          width: width as any,
          height,
          borderRadius,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const DashboardSkeleton: React.FC = () => {
  return (
    <View style={styles.dashboardContainer}>
      <View style={styles.row}>
        <Skeleton width="48%" height={85} borderRadius={12} />
        <Skeleton width="48%" height={85} borderRadius={12} />
      </View>
      <View style={[styles.row, { marginTop: 12 }]}>
        <Skeleton width="48%" height={85} borderRadius={12} />
        <Skeleton width="48%" height={85} borderRadius={12} />
      </View>
      <View style={{ marginTop: 20 }}>
        <Skeleton width="60%" height={24} borderRadius={6} />
        <Skeleton width="100%" height={120} borderRadius={12} style={{ marginTop: 12 }} />
        <Skeleton width="100%" height={120} borderRadius={12} style={{ marginTop: 12 }} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  skeleton: {
    backgroundColor: '#E2E8F0',
  },
  dashboardContainer: {
    padding: 16,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});

