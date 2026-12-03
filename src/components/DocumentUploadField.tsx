import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  Alert,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
import { FileText, CheckCircle2, Trash2, Upload } from 'lucide-react-native';
import { Colors, BorderRadius, Spacing } from '../constants/theme';
import { uploadFileToStorage } from '../services/storageService';

interface DocumentUploadFieldProps {
  label: string;
  required?: boolean;
  docUrl?: string;
  docNumber?: string;
  storageFolder?: string;
  onDocumentUploaded: (url: string) => void;
  onDocumentRemoved?: () => void;
}

export const DocumentUploadField: React.FC<DocumentUploadFieldProps> = ({
  label,
  required = false,
  docUrl,
  docNumber,
  storageFolder = 'restaurants/documents',
  onDocumentUploaded,
  onDocumentRemoved,
}) => {
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const pickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'image/*'],
        copyToCacheDirectory: true,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const file = result.assets[0];
        setIsUploading(true);
        setError(null);

        const uploaded = await uploadFileToStorage(
          file.uri,
          storageFolder,
          'doc'
        );
        onDocumentUploaded(uploaded.url);
      }
    } catch (err: any) {
      console.error('[DocumentUploadField] Error:', err);
      setError(err?.message || 'Failed to upload document');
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

      {docUrl ? (
        <View style={styles.uploadedCard}>
          <View style={styles.fileIconBox}>
            <FileText size={20} color={Colors.primary} />
          </View>
          <View style={styles.fileDetails}>
            <View style={styles.titleRow}>
              <Text style={styles.fileNameText} numberOfLines={1}>
                {docNumber ? `${label} (${docNumber})` : 'Document Uploaded'}
              </Text>
              <CheckCircle2 size={16} color={Colors.success} />
            </View>
            <Text style={styles.fileStatusText}>Stored securely in Firebase</Text>
          </View>
          {onDocumentRemoved && (
            <TouchableOpacity
              style={styles.deleteBtn}
              onPress={onDocumentRemoved}
              disabled={isUploading}
            >
              <Trash2 size={16} color={Colors.error} />
            </TouchableOpacity>
          )}
        </View>
      ) : (
        <TouchableOpacity
          activeOpacity={0.7}
          style={[styles.uploadBox, isUploading && styles.uploadBoxActive]}
          onPress={pickDocument}
          disabled={isUploading}
        >
          {isUploading ? (
            <View style={styles.inlineRow}>
              <ActivityIndicator size="small" color={Colors.primary} />
              <Text style={styles.uploadingText}>Uploading document...</Text>
            </View>
          ) : (
            <View style={styles.inlineRow}>
              <Upload size={18} color={Colors.primary} />
              <Text style={styles.uploadBtnText}>Upload Certificate (PDF / Image)</Text>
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
  uploadedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.primaryLight,
    borderWidth: 1,
    borderColor: Colors.primaryMuted,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
  },
  fileIconBox: {
    width: 38,
    height: 38,
    borderRadius: BorderRadius.sm,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: Spacing.md,
  },
  fileDetails: {
    flex: 1,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  fileNameText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textPrimary,
    flex: 1,
  },
  fileStatusText: {
    fontSize: 11,
    color: Colors.primaryDark,
    marginTop: 2,
  },
  deleteBtn: {
    padding: Spacing.sm,
    marginLeft: Spacing.sm,
  },
  uploadBox: {
    borderWidth: 1.2,
    borderStyle: 'dashed',
    borderColor: Colors.border,
    borderRadius: BorderRadius.md,
    backgroundColor: '#F8FAFC',
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  uploadBoxActive: {
    borderColor: Colors.primary,
    backgroundColor: Colors.primaryLight,
  },
  inlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  uploadBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.primary,
  },
  uploadingText: {
    fontSize: 13,
    color: Colors.primaryDark,
    fontWeight: '600',
  },
  errorText: {
    fontSize: 12,
    color: Colors.error,
    marginTop: 4,
  },
});

