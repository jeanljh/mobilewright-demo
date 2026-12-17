import React from 'react';
import {
  KeyboardAvoidingView,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, space } from './theme';

interface PageProps {
  title: string;
  titleTestID?: string;
  onBack?: () => void;
  backTestID?: string;
  actions?: React.ReactNode;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

export function Page({ title, titleTestID, onBack, backTestID, actions, footer, children }: PageProps) {
  const insets = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      behavior="padding"
      style={[styles.page, { paddingTop: insets.top, paddingLeft: insets.left, paddingRight: insets.right }]}>
      <View style={styles.header}>
        {onBack && <Button label="Back" kind="link" onPress={onBack} testID={backTestID} />}
        <Text style={styles.title} testID={titleTestID} accessibilityRole="header">
          {title}
        </Text>
        {actions}
      </View>
      <View style={styles.body}>{children}</View>
      {footer && <View style={styles.footer}>{footer}</View>}
      <View style={{ height: insets.bottom }} />
    </KeyboardAvoidingView>
  );
}

interface ButtonProps {
  label: string;
  onPress: () => void;
  testID?: string;
  kind?: 'primary' | 'secondary' | 'danger' | 'link';
  disabled?: boolean;
  selected?: boolean;
  accessibilityLabel?: string;
}

export function Button({
  label,
  onPress,
  testID,
  kind = 'primary',
  disabled = false,
  selected,
  accessibilityLabel,
}: ButtonProps) {
  return (
    <Pressable
      testID={testID}
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled, selected }}
      style={[
        styles.button,
        kind === 'primary' && styles.primary,
        kind === 'secondary' && styles.secondary,
        kind === 'danger' && styles.danger,
        kind === 'link' && styles.link,
        selected && styles.primary,
        disabled && styles.disabled,
      ]}>
      <Text
        style={[
          styles.buttonText,
          (kind === 'secondary' || kind === 'link') && !selected && styles.secondaryText,
        ]}>
        {label}
      </Text>
    </Pressable>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  error?: string;
  errorTestID?: string;
}

export function Field({ label, error, errorTestID, style, ...input }: FieldProps) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        style={[styles.input, error ? styles.inputError : null, style]}
        {...input}
      />
      {error ? (
        <Text style={styles.errorText} testID={errorTestID}>
          {error}
        </Text>
      ) : null}
    </View>
  );
}

export function Banner({
  tone,
  testID,
  children,
}: {
  tone: 'danger' | 'warning' | 'success';
  testID?: string;
  children: string;
}) {
  return (
    <Text
      testID={testID}
      accessibilityRole="alert"
      style={[
        styles.banner,
        tone === 'danger' && { color: colors.danger, backgroundColor: colors.dangerBackground },
        tone === 'warning' && { color: colors.warning, backgroundColor: colors.warningBackground },
        tone === 'success' && { color: colors.success, backgroundColor: colors.successBackground },
      ]}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.s,
    paddingHorizontal: space.l,
    paddingVertical: space.s,
  },
  title: { flex: 1, fontSize: 20, fontWeight: '700', color: colors.text },
  body: { flex: 1, paddingHorizontal: space.l },
  footer: { flexDirection: 'row', gap: space.m, paddingHorizontal: space.l, paddingVertical: space.s },
  button: {
    minHeight: 44,
    borderRadius: 10,
    paddingHorizontal: space.l,
    alignItems: 'center',
    justifyContent: 'center',
    flexGrow: 1,
  },
  primary: { backgroundColor: colors.primary },
  secondary: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border },
  danger: { backgroundColor: colors.danger },
  link: { flexGrow: 0, paddingHorizontal: space.s },
  disabled: { opacity: 0.4 },
  buttonText: { color: colors.primaryText, fontWeight: '600', fontSize: 15 },
  secondaryText: { color: colors.primary },
  field: { marginBottom: space.m },
  label: { color: colors.muted, marginBottom: space.xs },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    paddingHorizontal: space.m,
    minHeight: 46,
    fontSize: 16,
    color: colors.text,
  },
  inputError: { borderColor: colors.danger },
  errorText: { color: colors.danger, marginTop: space.xs },
  banner: { borderRadius: 10, padding: space.m, marginBottom: space.m, overflow: 'hidden' },
});
