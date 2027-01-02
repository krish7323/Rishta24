import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Button } from '../common/Button';
import { colors } from '../../theme/colors';
import { typography } from '../../theme/typography';
import { radius, shadows, spacing } from '../../theme/spacing';
import { generalApi } from '../../services/api';

export type ReportReason =
  | 'CHILD_SAFETY'
  | 'INAPPROPRIATE_CONTENT'
  | 'HARASSMENT'
  | 'FAKE_PROFILE'
  | 'FRAUD_SCAM'
  | 'ABUSIVE'
  | 'SPAM'
  | 'OTHER';

const REPORT_REASONS: { value: ReportReason; label: string }[] = [
  { value: 'CHILD_SAFETY', label: 'Child safety concern' },
  { value: 'INAPPROPRIATE_CONTENT', label: 'Inappropriate Content' },
  { value: 'HARASSMENT', label: 'Harassment / Safety Concern' },
  { value: 'FAKE_PROFILE', label: 'Fake or Underage Profile' },
  { value: 'FRAUD_SCAM', label: 'Fraud / Scam' },
  { value: 'ABUSIVE', label: 'Abusive Behaviour' },
  { value: 'SPAM', label: 'Spam' },
  { value: 'OTHER', label: 'Other' },
];

interface ReportUserModalProps {
  visible: boolean;
  reportedUserId: string;
  partnerName?: string;
  onClose: () => void;
}

export const ReportUserModal: React.FC<ReportUserModalProps> = ({
  visible,
  reportedUserId,
  partnerName = 'this member',
  onClose,
}) => {
  const [reason, setReason] = useState<ReportReason>('INAPPROPRIATE_CONTENT');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const resetAndClose = () => {
    setReason('INAPPROPRIATE_CONTENT');
    setDescription('');
    setError('');
    onClose();
  };

  const handleSubmit = async () => {
    const trimmed = description.trim();
    if (!reportedUserId) {
      setError('Unable to identify the member to report.');
      return;
    }
    if (trimmed.length < 10) {
      setError('Please describe the issue in at least 10 characters.');
      return;
    }

    try {
      setSubmitting(true);
      setError('');
      await generalApi.reportUser({
        reportedUserId,
        reason,
        description: trimmed,
      });
      resetAndClose();
      Alert.alert(
        'Report Received',
        'Thank you. Our moderation team is reviewing this report.'
      );
    } catch (err: any) {
      setError(
        err?.response?.data?.message ||
          'Could not submit the report. Please check your connection and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={resetAndClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.header}>
            <Text style={[typography.h3, { color: colors.textPrimary }]}>
              Report {partnerName}
            </Text>
            <TouchableOpacity onPress={resetAndClose} style={styles.closeBtn}>
              <Text style={{ fontSize: 18, color: colors.textSecondary }}>✕</Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[typography.caption, styles.label]}>Select Reason</Text>
            <View style={styles.reasonsWrap}>
              {REPORT_REASONS.map((item) => {
                const selected = reason === item.value;
                return (
                  <TouchableOpacity
                    key={item.value}
                    onPress={() => setReason(item.value)}
                    style={[
                      styles.reasonChip,
                      selected && styles.reasonChipSelected,
                    ]}
                    activeOpacity={0.8}
                  >
                    <Text
                      style={[
                        styles.reasonChipText,
                        selected && styles.reasonChipTextSelected,
                      ]}
                    >
                      {item.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={[typography.caption, styles.label]}>
              Details (min 10 characters)
            </Text>
            <TextInput
              style={styles.input}
              placeholder="Please describe what happened..."
              placeholderTextColor={colors.textMuted}
              value={description}
              onChangeText={(val) => {
                setDescription(val);
                if (error) setError('');
              }}
              multiline
              numberOfLines={4}
              maxLength={1000}
              textAlignVertical="top"
            />
            <Text style={styles.charCount}>
              {description.trim().length}/10 min characters
            </Text>

            {error ? (
              <View style={styles.errorBox}>
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <View style={styles.actions}>
              <Button
                title="Cancel"
                onPress={resetAndClose}
                variant="outline"
                style={{ flex: 1 }}
                disabled={submitting}
              />
              <Button
                title="Submit Report"
                onPress={handleSubmit}
                variant="danger"
                loading={submitting}
                style={{ flex: 1.4 }}
              />
            </View>
          </ScrollView>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(25, 10, 16, 0.65)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xxl,
    borderTopRightRadius: radius.xxl,
    padding: spacing.xl,
    maxHeight: '85%',
    ...shadows.elevated,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingBottom: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderLight,
    marginBottom: spacing.md,
  },
  closeBtn: {
    padding: spacing.xs,
  },
  label: {
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: spacing.xs,
    marginTop: spacing.sm,
  },
  reasonsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.xs,
    marginBottom: spacing.sm,
  },
  reasonChip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs + 2,
    borderRadius: radius.full,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  reasonChipSelected: {
    backgroundColor: colors.primaryLight,
    borderColor: colors.primary,
  },
  reasonChipText: {
    fontSize: 12,
    color: colors.textSecondary,
    fontWeight: '600',
  },
  reasonChipTextSelected: {
    color: colors.primaryDark,
    fontWeight: '700',
  },
  input: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: spacing.md,
    minHeight: 100,
    fontSize: 14,
    color: colors.textPrimary,
  },
  charCount: {
    fontSize: 11,
    color: colors.textMuted,
    textAlign: 'right',
    marginTop: 4,
  },
  errorBox: {
    backgroundColor: colors.errorLight,
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: radius.md,
    padding: spacing.sm,
    marginTop: spacing.sm,
  },
  errorText: {
    color: colors.error,
    fontSize: 12,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
  },
});
