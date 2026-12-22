import React, { useState } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { theme } from '../theme';

export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function InkPlate({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[styles.inkPlate, style]}>{children}</View>;
}

export function ScreenHeader({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <View style={styles.header}>
      <View style={styles.brandMark} />
      <Text style={styles.overline}>{subtitle}</Text>
      <Text style={styles.title}>{title}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: string }) {
  return (
    <View style={styles.sectionTitleRow}>
      <View style={styles.sectionMark} />
      <Text style={styles.sectionTitle}>{children}</Text>
      <View style={styles.sectionRule} />
    </View>
  );
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.chip,
        active ? styles.chipActive : null,
        pressed ? styles.chipPressed : null,
        focused ? theme.focusRing : null,
      ]}
    >
      <Text style={[styles.chipText, active ? styles.chipTextActive : null]} numberOfLines={1}>
        {label}
      </Text>
    </Pressable>
  );
}

export function Bar({
  ratio,
  tone = 'ink',
  height = 6,
}: {
  ratio: number;
  tone?: 'ink' | 'brand' | 'positive' | 'negative' | 'muted' | 'accent' | 'forest';
  height?: number;
}) {
  const color =
    tone === 'brand' || tone === 'accent'
      ? theme.colors.brand
      : tone === 'positive'
        ? theme.colors.positive
        : tone === 'negative'
          ? theme.colors.negative
          : tone === 'muted'
            ? theme.colors.muted
            : theme.colors.ink;

  return (
    <View style={[styles.barTrack, { height }]}>
      <View
        style={{
          width: `${Math.max(0, Math.min(1, ratio)) * 100}%`,
          height: '100%',
          backgroundColor: color,
          borderRadius: height / 2,
        }}
      />
    </View>
  );
}

export function Badge({
  label,
  tone = 'neutral',
}: {
  label: string;
  tone?: 'positive' | 'negative' | 'neutral' | 'brand' | 'info' | 'soft' | 'accent';
}) {
  const resolved = tone === 'soft' ? 'neutral' : tone === 'accent' ? 'brand' : tone;
  const bg =
    resolved === 'positive'
      ? theme.colors.positiveSoft
      : resolved === 'negative'
        ? theme.colors.negativeSoft
        : resolved === 'brand'
          ? theme.colors.brand
          : resolved === 'info'
            ? theme.colors.infoSoft
            : theme.colors.surfaceSunken;
  const fg =
    resolved === 'positive'
      ? theme.colors.positive
      : resolved === 'negative'
        ? theme.colors.negative
        : resolved === 'brand'
          ? theme.colors.ink
          : resolved === 'info'
            ? theme.colors.info
            : theme.colors.muted;

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.badgeText, { color: fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

export function StatRow({
  label,
  value,
  tone = 'ink',
  last = false,
  emphasis = false,
}: {
  label: string;
  value: string;
  tone?: 'ink' | 'negative' | 'positive' | 'info';
  last?: boolean;
  emphasis?: boolean;
}) {
  return (
    <View style={[styles.statRow, last ? null : styles.statRowBorder]}>
      <Text style={styles.statLabel} numberOfLines={1}>
        {label}
      </Text>
      <Text
        style={[
          styles.statValue,
          emphasis ? styles.statValueEmphasis : null,
          tone === 'negative' ? styles.statValueNegative : null,
          tone === 'positive' ? styles.statValuePositive : null,
          tone === 'info' ? styles.statValueInfo : null,
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={0.78}
      >
        {value}
      </Text>
    </View>
  );
}

export function EmptyNote({ children }: { children: string }) {
  return <Text style={styles.note}>{children}</Text>;
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: theme.colors.surface,
    borderRadius: theme.radius.md,
    padding: 16,
    boxShadow: theme.shadow.card,
  },
  inkPlate: {
    backgroundColor: theme.colors.ink,
    borderRadius: theme.radius.lg,
    padding: 18,
  },
  header: {
    marginBottom: 2,
  },
  brandMark: {
    width: 22,
    height: 3,
    borderRadius: 2,
    backgroundColor: theme.colors.brand,
    marginBottom: 10,
  },
  overline: {
    ...theme.type.label,
    color: theme.colors.muted,
    marginBottom: 4,
  },
  title: {
    ...theme.type.screenTitle,
    color: theme.colors.ink,
  },
  sectionTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 12,
  },
  sectionMark: {
    width: 3,
    height: 14,
    borderRadius: 2,
    backgroundColor: theme.colors.brand,
  },
  sectionTitle: {
    ...theme.type.section,
    color: theme.colors.ink,
  },
  sectionRule: {
    flex: 1,
    height: 1,
    backgroundColor: theme.colors.rule,
  },
  chip: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: theme.radius.pill,
    borderWidth: 1,
    borderColor: theme.colors.ruleStrong,
    backgroundColor: theme.colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
  },
  chipActive: {
    backgroundColor: theme.colors.ink,
    borderColor: theme.colors.ink,
  },
  chipPressed: {
    opacity: 0.72,
  },
  chipText: {
    ...theme.type.label,
    fontWeight: '500',
    color: theme.colors.inkSoft,
  },
  chipTextActive: {
    color: theme.colors.onInk,
    fontWeight: '600',
  },
  barTrack: {
    width: '100%',
    backgroundColor: theme.colors.surfaceSunken,
    borderRadius: theme.radius.pill,
    overflow: 'hidden',
  },
  badge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: theme.radius.pill,
    alignSelf: 'flex-start',
  },
  badgeText: {
    ...theme.type.micro,
    fontWeight: '600',
  },
  note: {
    ...theme.type.body,
    fontSize: 13,
    lineHeight: 20,
    color: theme.colors.muted,
  },
  statRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 11,
  },
  statRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: theme.colors.rule,
  },
  statLabel: {
    ...theme.type.label,
    color: theme.colors.muted,
    flexShrink: 1,
  },
  statValue: {
    ...theme.type.figureMd,
    color: theme.colors.ink,
    textAlign: 'right',
    flexShrink: 0,
  },
  statValueEmphasis: {
    ...theme.type.figure,
  },
  statValueNegative: {
    color: theme.colors.negative,
  },
  statValuePositive: {
    color: theme.colors.positive,
  },
  statValueInfo: {
    color: theme.colors.info,
  },
});
