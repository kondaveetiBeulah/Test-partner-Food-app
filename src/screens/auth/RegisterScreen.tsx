import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Mail, Lock, User, Eye, EyeOff, ArrowLeft, UtensilsCrossed } from 'lucide-react-native';
import { Colors, Spacing, BorderRadius } from '../../constants/theme';
import { Input } from '../../components/Input';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/validators';

export const RegisterScreen: React.FC = () => {
  const navigation = useNavigation<any>();
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = (): boolean => {
    const err: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      err.fullName = 'Please enter your full name';
    }
    if (!email.trim() || !isValidEmail(email)) {
      err.email = 'Please enter a valid email address';
    }
    if (!password || password.length < 6) {
      err.password = 'Password must be at least 6 characters';
    }
    if (confirmPassword !== password) {
      err.confirmPassword = 'Passwords do not match';
    }
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const handleRegister = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      await register(email, password, fullName);
      // RootNavigator automatically navigates to Step2RestaurantInfo
    } catch (err: any) {
      Alert.alert(
        'Registration Failed',
        err?.message || 'Unable to create account. Please try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => navigation.goBack()}
          >
            <ArrowLeft size={20} color={Colors.textPrimary} />
            <Text style={styles.backText}>Back to Sign In</Text>
          </TouchableOpacity>

          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <UtensilsCrossed size={22} color="#FFFFFF" />
            </View>
            <View>
              <Text style={styles.brandName}>ONE BUDDY</Text>
              <Text style={styles.brandTag}>PARTNER REGISTRATION</Text>
            </View>
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>Create Partner Account</Text>
            <Text style={styles.subtitle}>
              One-time registration. Once registered, you can log in anytime to complete your onboarding or access your dashboard.
            </Text>
          </View>

          <Input
            label="Owner / Partner Full Name"
            required
            placeholder="e.g. Vikramaditya Rao"
            value={fullName}
            onChangeText={(t) => {
              setFullName(t);
              if (errors.fullName) setErrors({ ...errors, fullName: '' });
            }}
            leftIcon={<User size={18} color={Colors.textMuted} />}
            error={errors.fullName}
          />

          <Input
            label="Business Email"
            required
            placeholder="partner@restaurant.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            value={email}
            onChangeText={(t) => {
              setEmail(t);
              if (errors.email) setErrors({ ...errors, email: '' });
            }}
            leftIcon={<Mail size={18} color={Colors.textMuted} />}
            error={errors.email}
          />

          <Input
            label="Create Password"
            required
            placeholder="Minimum 6 characters"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={password}
            onChangeText={(t) => {
              setPassword(t);
              if (errors.password) setErrors({ ...errors, password: '' });
            }}
            leftIcon={<Lock size={18} color={Colors.textMuted} />}
            rightIcon={
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                {showPassword ? (
                  <EyeOff size={18} color={Colors.textMuted} />
                ) : (
                  <Eye size={18} color={Colors.textMuted} />
                )}
              </TouchableOpacity>
            }
            error={errors.password}
          />

          <Input
            label="Confirm Password"
            required
            placeholder="Re-enter your password"
            secureTextEntry={!showPassword}
            autoCapitalize="none"
            value={confirmPassword}
            onChangeText={(t) => {
              setConfirmPassword(t);
              if (errors.confirmPassword) setErrors({ ...errors, confirmPassword: '' });
            }}
            leftIcon={<Lock size={18} color={Colors.textMuted} />}
            error={errors.confirmPassword}
          />

          <Button
            title="Register & Start Onboarding"
            size="lg"
            loading={isSubmitting}
            onPress={handleRegister}
            style={styles.submitBtn}
          />

          <View style={styles.footerRow}>
            <Text style={styles.footerText}>Already registered? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    padding: Spacing.xl,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: Spacing.lg,
  },
  backText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    marginBottom: Spacing.xl,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: BorderRadius.md,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  brandName: {
    fontSize: 18,
    fontWeight: '800',
    color: Colors.textPrimary,
    letterSpacing: 0.8,
  },
  brandTag: {
    fontSize: 10,
    fontWeight: '700',
    color: Colors.primary,
    letterSpacing: 1.2,
  },
  titleBlock: {
    marginBottom: Spacing.xl,
  },
  title: {
    fontSize: 23,
    fontWeight: '700',
    color: Colors.textPrimary,
    marginBottom: 6,
  },
  subtitle: {
    fontSize: 13,
    color: Colors.textSecondary,
    lineHeight: 19,
  },
  submitBtn: {
    marginTop: Spacing.md,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: Spacing.xl,
    marginBottom: Spacing.xl,
  },
  footerText: {
    fontSize: 13,
    color: Colors.textSecondary,
  },
  footerLink: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.primary,
  },
});
