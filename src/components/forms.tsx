import React, { useEffect, useState } from 'react';
import {
  AccessibilityInfo,
  Animated,
  Easing,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
} from 'react-native';
import { theme } from '../theme';

function useReduceMotionEnabled() {
  const [reduceMotion, setReduceMotion] = useState(false);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {});

    const subscription = AccessibilityInfo.addEventListener('reduceMotionChanged', setReduceMotion);
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return reduceMotion;
}

function HeaderClose({ onPress }: { onPress: () => void }) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      hitSlop={6}
      style={({ pressed }) => [
        styles.headerClose,
        pressed ? styles.pressed : null,
        focused ? theme.focusRingOnInk : null,
      ]}
    >
      <Text style={styles.closeText}>Cerrar</Text>
    </Pressable>
  );
}

export function ModalShell({
  visible,
  title,
  onClose,
  onSubmit,
  submitLabel = 'Guardar',
  submitTone = 'default',
  canSubmit = true,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  onSubmit: () => void;
  submitLabel?: string;
  submitTone?: 'default' | 'danger';
  canSubmit?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="none" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.sheet}>
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle} numberOfLines={2}>
              {title}
            </Text>
            <HeaderClose onPress={onClose} />
          </View>

          <ScrollView
            style={styles.sheetBody}
            contentContainerStyle={styles.sheetBodyContent}
            keyboardShouldPersistTaps="handled"
          >
            {children}
          </ScrollView>

          <View style={styles.sheetFooter}>
            <SecondaryButton label="Cancelar" onPress={onClose} />
            <PrimaryButton
              label={submitLabel}
              onPress={onSubmit}
              tone={submitTone}
              disabled={!canSubmit}
            />
          </View>
        </View>
      </View>
    </Modal>
  );
}

export function Field({
  label,
  hint,
  elevated = false,
  children,
}: {
  label: string;
  hint?: string;
  elevated?: boolean;
  children: React.ReactNode;
}) {
  return (
    <View style={[styles.field, elevated ? styles.fieldElevated : null]}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {children}
      {hint ? <Text style={styles.fieldHint}>{hint}</Text> : null}
    </View>
  );
}

export function TextField(props: TextInputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      {...props}
      placeholderTextColor={theme.colors.muted}
      onFocus={(event) => {
        setFocused(true);
        props.onFocus?.(event);
      }}
      onBlur={(event) => {
        setFocused(false);
        props.onBlur?.(event);
      }}
      style={[styles.input, focused ? styles.inputFocused : null, props.style]}
    />
  );
}

export function ChipGroup({
  options,
  value,
  onChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
}) {
  const [focusedValue, setFocusedValue] = useState<string | null>(null);

  return (
    <View style={styles.chipGroup}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            onFocus={() => setFocusedValue(option.value)}
            onBlur={() => setFocusedValue((current) => (current === option.value ? null : current))}
            style={({ pressed }) => [
              styles.chip,
              active ? styles.chipActive : null,
              pressed ? styles.pressed : null,
              focusedValue === option.value ? theme.focusRing : null,
            ]}
          >
            <Text
              style={[styles.chipText, active ? styles.chipTextActive : null]}
              numberOfLines={2}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SelectField({
  options,
  value,
  onChange,
  placeholder = 'Selecciona una opción',
  emptyMessage = 'No hay opciones disponibles.',
  onVisibilityChange,
}: {
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  emptyMessage?: string;
  onVisibilityChange?: (visible: boolean) => void;
}) {
  const [open, setOpen] = useState(false);
  const [panelMounted, setPanelMounted] = useState(false);
  const [triggerHeight, setTriggerHeight] = useState(44);
  const [focusedTrigger, setFocusedTrigger] = useState(false);
  const [focusedValue, setFocusedValue] = useState<string | null>(null);
  const [progress] = useState(() => new Animated.Value(0));
  const reduceMotion = useReduceMotionEnabled();
  const selected = options.find((option) => option.value === value);
  const useNativeDriver = Platform.OS !== 'web';

  useEffect(() => {
    if (!panelMounted) {
      return;
    }
    progress.stopAnimation();
    Animated.timing(progress, {
      toValue: open ? 1 : 0,
      duration: reduceMotion ? 0 : open ? 160 : 120,
      easing: open ? Easing.out(Easing.cubic) : Easing.in(Easing.cubic),
      useNativeDriver,
    }).start(({ finished }) => {
      if (finished && !open) {
        setPanelMounted(false);
      }
    });
  }, [open, panelMounted, progress, reduceMotion, useNativeDriver]);

  useEffect(() => () => progress.stopAnimation(), [progress]);

  useEffect(() => {
    onVisibilityChange?.(panelMounted);
  }, [onVisibilityChange, panelMounted]);

  const togglePanel = () => {
    if (open) {
      setOpen(false);
      return;
    }
    setPanelMounted(true);
    setOpen(true);
  };

  const panelOpacity = progress;
  const panelTranslateY = progress.interpolate({ inputRange: [0, 1], outputRange: [-8, 0] });
  const panelScale = progress.interpolate({ inputRange: [0, 1], outputRange: [0.96, 1] });
  const chevronRotation = progress.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <View style={[styles.selectWrap, panelMounted ? styles.selectWrapOpen : null]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={togglePanel}
        onLayout={(event) => setTriggerHeight(event.nativeEvent.layout.height)}
        onFocus={() => setFocusedTrigger(true)}
        onBlur={() => setFocusedTrigger(false)}
        style={({ pressed }) => [
          styles.selectTrigger,
          open || focusedTrigger ? styles.inputFocused : null,
          pressed ? styles.pressed : null,
        ]}
      >
        <Text
          style={[styles.selectValue, selected ? null : styles.selectPlaceholder]}
          numberOfLines={1}
        >
          {selected ? selected.label : placeholder}
        </Text>
        <Animated.Text
          style={[styles.selectChevron, { transform: [{ rotate: chevronRotation }] }]}
        >
          ▾
        </Animated.Text>
      </Pressable>

      {panelMounted ? (
        <Animated.View
          pointerEvents={open ? 'auto' : 'none'}
          style={[
            styles.selectPanel,
            {
              top: triggerHeight + 6,
              opacity: panelOpacity,
              transform: [{ translateY: panelTranslateY }, { scale: panelScale }],
            },
          ]}
        >
          <ScrollView
            style={styles.selectList}
            contentContainerStyle={styles.selectListContent}
            nestedScrollEnabled
            keyboardShouldPersistTaps="handled"
          >
            {options.length === 0 ? (
              <Text style={styles.selectEmpty}>{emptyMessage}</Text>
            ) : (
              options.map((option) => {
                const active = option.value === value;
                return (
                  <Pressable
                    key={option.value}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => {
                      onChange(option.value);
                      setOpen(false);
                    }}
                    onFocus={() => setFocusedValue(option.value)}
                    onBlur={() =>
                      setFocusedValue((current) => (current === option.value ? null : current))
                    }
                    style={({ pressed }) => [
                      styles.selectOption,
                      active ? styles.selectOptionActive : null,
                      pressed ? styles.selectOptionPressed : null,
                      focusedValue === option.value ? theme.focusRingInset : null,
                    ]}
                  >
                    <Text
                      style={[
                        styles.selectOptionText,
                        active ? styles.selectOptionTextActive : null,
                      ]}
                      numberOfLines={1}
                    >
                      {option.label}
                    </Text>
                    {active ? <Text style={styles.selectCheck}>✓</Text> : null}
                  </Pressable>
                );
              })
            )}
          </ScrollView>
        </Animated.View>
      ) : null}
    </View>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
  tone = 'default',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger';
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      onPress={onPress}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.primaryButton,
        tone === 'danger' ? styles.primaryButtonDanger : null,
        disabled ? styles.buttonDisabled : null,
        pressed && !disabled
          ? tone === 'danger'
            ? styles.primaryPressedDanger
            : styles.primaryPressed
          : null,
        focused ? theme.focusRing : null,
      ]}
    >
      <Text style={styles.primaryButtonText} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function SecondaryButton({
  label,
  onPress,
  disabled,
  tone = 'default',
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
  tone?: 'default' | 'danger';
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: Boolean(disabled) }}
      onPress={onPress}
      disabled={disabled}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.secondaryButton,
        tone === 'danger' ? styles.secondaryButtonDanger : null,
        disabled ? styles.buttonDisabled : null,
        pressed && !disabled
          ? tone === 'danger'
            ? styles.secondaryPressedDanger
            : styles.secondaryPressed
          : null,
        focused ? theme.focusRing : null,
      ]}
    >
      <Text
        style={[
          styles.secondaryButtonText,
          tone === 'danger' ? styles.secondaryButtonTextDanger : null,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) {
    return null;
  }
  return <Text style={styles.error}>{message}</Text>;
}

export function parseAmount(text: string): number {
  const digits = text.replace(/[^0-9]/g, '');
  return digits ? Number(digits) : 0;
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: theme.colors.overlay,
    justifyContent: 'center',
    padding: 12,
  },
  sheet: {
    width: '100%',
    maxWidth: 560,
    maxHeight: '92%',
    alignSelf: 'center',
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.lg,
    overflow: 'hidden',
    boxShadow: theme.shadow.floating,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: theme.colors.ink,
    gap: 12,
  },
  sheetTitle: {
    ...theme.type.cardTitle,
    color: theme.colors.onInk,
    flexShrink: 1,
  },
  headerClose: {
    minHeight: 36,
    minWidth: 44,
    paddingHorizontal: 4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: theme.radius.sm,
  },
  closeText: {
    ...theme.type.labelStrong,
    color: theme.colors.onInkMuted,
  },
  sheetBody: {
    flexGrow: 0,
  },
  sheetBodyContent: {
    padding: 16,
    gap: 14,
  },
  sheetFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: theme.colors.rule,
    backgroundColor: theme.colors.surface,
  },
  field: {
    gap: 6,
  },
  fieldElevated: {
    position: 'relative',
    zIndex: 30,
  },
  fieldLabel: {
    ...theme.type.labelStrong,
    color: theme.colors.inkSoft,
  },
  fieldHint: {
    ...theme.type.label,
    fontSize: 11,
    lineHeight: 16,
    color: theme.colors.muted,
  },
  input: {
    backgroundColor: theme.colors.surfaceMuted,
    borderWidth: 1,
    borderColor: theme.colors.ruleStrong,
    borderRadius: theme.radius.sm,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontFamily: theme.fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    color: theme.colors.ink,
    outlineWidth: 0,
  },
  inputFocused: {
    borderColor: theme.colors.info,
    outlineColor: theme.colors.info,
    outlineStyle: 'solid',
    outlineWidth: 2,
    outlineOffset: -3,
  },
  chipGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    minHeight: 36,
    maxWidth: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.ruleStrong,
    backgroundColor: theme.colors.surface,
    alignItems: 'flex-start',
    justifyContent: 'center',
  },
  chipActive: {
    backgroundColor: theme.colors.ink,
    borderColor: theme.colors.ink,
  },
  chipText: {
    ...theme.type.label,
    color: theme.colors.inkSoft,
  },
  chipTextActive: {
    color: theme.colors.onInk,
    fontWeight: '600',
  },
  selectWrap: {
    position: 'relative',
  },
  selectWrapOpen: {
    zIndex: 20,
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 11,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.ruleStrong,
    backgroundColor: theme.colors.surfaceMuted,
    outlineWidth: 0,
  },
  selectValue: {
    flex: 1,
    fontFamily: theme.fonts.sans,
    fontSize: 15,
    lineHeight: 20,
    color: theme.colors.ink,
  },
  selectPlaceholder: {
    color: theme.colors.muted,
  },
  selectChevron: {
    ...theme.type.label,
    color: theme.colors.muted,
  },
  selectPanel: {
    position: 'absolute',
    left: 0,
    right: 0,
    zIndex: 30,
    elevation: 8,
    maxHeight: 220,
    borderWidth: 1,
    borderColor: theme.colors.rule,
    borderRadius: theme.radius.md,
    backgroundColor: theme.colors.surface,
    boxShadow: theme.shadow.floating,
    transformOrigin: 'top',
  },
  selectList: {
    maxHeight: 218,
    borderRadius: theme.radius.md - 1,
    overflow: 'hidden',
  },
  selectListContent: {
    padding: 4,
  },
  selectEmpty: {
    ...theme.type.body,
    color: theme.colors.muted,
    paddingHorizontal: 8,
    paddingVertical: 8,
  },
  selectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderRadius: theme.radius.sm,
  },
  selectOptionActive: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  selectOptionPressed: {
    backgroundColor: theme.colors.surfaceSunken,
  },
  selectOptionText: {
    ...theme.type.body,
    flex: 1,
    color: theme.colors.inkSoft,
  },
  selectOptionTextActive: {
    color: theme.colors.ink,
    fontWeight: '600',
  },
  selectCheck: {
    ...theme.type.labelStrong,
    color: theme.colors.ink,
  },
  primaryButton: {
    minHeight: 44,
    backgroundColor: theme.colors.ink,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 16,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryPressed: {
    backgroundColor: theme.colors.inkSoft,
  },
  primaryButtonDanger: {
    backgroundColor: theme.colors.negative,
  },
  primaryPressedDanger: {
    opacity: 0.86,
  },
  primaryButtonText: {
    ...theme.type.bodyStrong,
    color: theme.colors.onInk,
  },
  secondaryButton: {
    minHeight: 44,
    borderRadius: theme.radius.sm,
    borderWidth: 1,
    borderColor: theme.colors.ruleStrong,
    backgroundColor: theme.colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonDanger: {
    borderColor: theme.colors.negative,
  },
  secondaryPressed: {
    backgroundColor: theme.colors.surfaceMuted,
  },
  secondaryPressedDanger: {
    backgroundColor: theme.colors.negativeSoft,
  },
  secondaryButtonText: {
    ...theme.type.bodyStrong,
    color: theme.colors.ink,
  },
  secondaryButtonTextDanger: {
    color: theme.colors.negative,
  },
  buttonDisabled: {
    opacity: 0.5,
  },
  pressed: {
    opacity: 0.72,
  },
  error: {
    ...theme.type.labelStrong,
    color: theme.colors.negative,
    backgroundColor: theme.colors.negativeSoft,
    borderRadius: theme.radius.sm,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
