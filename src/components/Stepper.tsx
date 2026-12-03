import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Colors, BorderRadius, Spacing } from '../constants/theme';

export interface StepItem {
  step: number;
  title: string;
}

export const ONBOARDING_STEPS: StepItem[] = [
  { step: 2, title: 'Restaurant Info' },
  { step: 3, title: 'Owner Info' },
  { step: 4, title: 'Address & Map' },
  { step: 5, title: 'Business & Hours' },
  { step: 6, title: 'Legal Compliance' },
  { step: 7, title: 'Outlet & Setup' },
  { step: 8, title: 'Bank Details' },
  { step: 9, title: 'Review & Submit' },
];

interface StepperProps {
  currentStep: number;
}

export const Stepper: React.FC<StepperProps> = ({ currentStep }) => {
  const currentStepItem =
    ONBOARDING_STEPS.find((s) => s.step === currentStep) || ONBOARDING_STEPS[0];

  // Progress from Step 2 (0%) to Step 9 (100%)
  const totalOnboardingSteps = 8; // Step 2 to Step 9
  const completedSteps = Math.max(0, currentStep - 2);
  const progressPercent = Math.min(100, Math.round((completedSteps / (totalOnboardingSteps - 1)) * 100));

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.stepCounterText}>
            STEP {currentStep} OF 9
          </Text>
          <Text style={styles.stepTitleText}>{currentStepItem.title}</Text>
        </View>
        <View style={styles.badgeContainer}>
          <Text style={styles.percentText}>{progressPercent}% Done</Text>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarTrack}>
        <View style={[styles.progressBarFill, { width: `${Math.max(8, progressPercent)}%` }]} />
      </View>

      {/* Step Pills */}
      <View style={styles.pillsRow}>
        {ONBOARDING_STEPS.map((s) => {
          const isCompleted = s.step < currentStep;
          const isCurrent = s.step === currentStep;

          return (
            <View
              key={s.step}
              style={[
                styles.stepPill,
                isCompleted && styles.stepPillCompleted,
                isCurrent && styles.stepPillCurrent,
              ]}
            >
              <Text
                style={[
                  styles.stepPillText,
                  (isCompleted || isCurrent) && styles.stepPillTextActive,
                ]}
              >
                {s.step}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  stepCounterText: {
    fontSize: 11,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 0.8,
  },
  stepTitleText: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginTop: 2,
  },
  badgeContainer: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 4,
    borderRadius: BorderRadius.full,
  },
  percentText: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.primaryDark,
  },
  progressBarTrack: {
    height: 6,
    backgroundColor: '#E2E8F0',
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.md,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: Colors.primary,
    borderRadius: BorderRadius.full,
  },
  pillsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepPill: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  stepPillCompleted: {
    backgroundColor: Colors.primaryDark,
    borderColor: Colors.primaryDark,
  },
  stepPillCurrent: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  stepPillText: {
    fontSize: 11,
    fontWeight: '600',
    color: Colors.textMuted,
  },
  stepPillTextActive: {
    color: '#FFFFFF',
  },
});

