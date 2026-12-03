import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Camera, Image as ImageIcon, Trash2, Plus } from 'lucide-react-native';
import { Colors, BorderRadius, Spacing } from '../constants/theme';
import { uploadFileToStorage } from '../services/storageService';

interface ImagePickerFieldProps {
  label: string;
  required?: boolean;
  helperText?: string;
  value?: string;
  storageFolder?: string;
  onImageUploaded: (url: string) => void;
  onImageRemoved?: () => void;
}

export const ImagePickerField: React.FC<ImagePickerFieldProps> = ({
  label,
  required = false,
  helperText,
  value,
  storageFolder = 'restaurants/images',
  onImageUploaded,
  onImageRemoved,
}) => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pickImage = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        Alert.alert('Permission Denied', 'Camera roll permissions are required to select photos.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const localUri = result.assets[0].uri;
        setIsUploading(true);
        setError(null);

        const uploaded = await uploadFileToStorage(
          localUri,
          storageFolder,
          'img'
        );
        onImageUploaded(uploaded.url);
      }
    } catch (err: any) {
      console.error('[ImagePickerField] Error:', err);
      setError(err?.message || 'Failed to upload photo');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        {required && <Text style={styles.requiredAsterisk}> *</Text>}
      </View>
      {helperText && <Text style={styles.helperText}>{helperText}</Text>}

      {value ? (
        <View style={styles.previewContainer}>
          <Image source={{ uri: value }} style={styles.imagePreview} resizeMode="cover" />
          <View style={styles.actionOverlay}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={pickImage}
              disabled={isUploading}
            >
              <Camera size={16} color="#FFFFFF" />
              <Text style={styles.actionBtnText}>Change</Text>
            </TouchableOpacity>

            {onImageRemoved && (
              <TouchableOpacity
                style={[styles.actionBtn, styles.deleteBtn]}
                onPress={onImageRemoved}
                disabled={isUploading}
              >
                <Trash2 size={16} color="#FFFFFF" />
                <Text style={styles.actionBtnText}>Remove</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.dropZone, isUploading && styles.dropZoneActive]}
          onPress={pickImage}
          disabled={isUploading}
        >
          {isUploading ? (
            <View style={styles.centerContent}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.uploadingText}>Uploading to Storage...</Text>
            </View>
          ) : (
            <View style={styles.centerContent}>
              <View style={styles.iconCircle}>
                <ImageIcon size={24} color={Colors.primary} />
              </View>
              <Text style={styles.dropZoneTitle}>Upload Photograph</Text>
              <Text style={styles.dropZoneSubtitle}>JPEG, PNG or WEBP (Max 5MB)</Text>
            </View>
          )}
        </TouchableOpacity>
      )}

      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: Spacing.md,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  requiredAsterisk: {
    fontSize: 13,
    color: Colors.error,
    fontWeight: '700',
  },
  helperText: {
    fontSize: 12,
    color: Colors.textMuted,
    marginBottom: Spacing.xs + 2,
  },
  dropZone: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: '#F8FAFC',
    paddingVertical: Spacing.xl,
    paddingHorizontal: Spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropZoneActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  centerContent: {
    alignItems: 'center',
  },
  iconCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: Colors.primaryLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: Spacing.xs,
  },
  dropZoneTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.textPrimary,
  },
  dropZoneSubtitle: {
    fontSize: 11,
    color: Colors.textMuted,
    marginTop: 2,
  },
  uploadingText: {
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: '600',
    marginTop: Spacing.sm,
  },
  previewContainer: {
    position: 'relative',
    height: 180,
    borderRadius: BorderRadius.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
  },
  actionOverlay: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.75)',
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: Spacing.sm,
    gap: Spacing.sm,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
    paddingHorizontal: Spacing.sm + 2,
    paddingVertical: 5,
    borderRadius: BorderRadius.sm,
    gap: 4,
  },
  deleteBtn: {
    backgroundColor: 'rgba(239, 68, 68, 0.8)',
  },
  actionBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
  },
});

