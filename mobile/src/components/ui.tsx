import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { useLang } from '../lib/i18n';
import { colors, radius, shadow } from '../lib/theme';

export function Card({ children, style }: { children: React.ReactNode; style?: object }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function Loading({ label }: { label?: string }) {
  const { t } = useLang();
  return (
    <View style={s.center}>
      <ActivityIndicator size="large" color={colors.green} />
      <Text style={s.muted}>{label ?? t.loading}</Text>
    </View>
  );
}

export function ErrorBox({ message, onRetry }: { message: string; onRetry?: () => void }) {
  const { t } = useLang();
  return (
    <View style={s.error}>
      <Ionicons name="cloud-offline-outline" size={30} color={colors.red} />
      <Text style={s.errorTitle}>{t.somethingWrong}</Text>
      <Text style={s.errorText}>{message}</Text>
      {onRetry ? (
        <Pressable style={s.retryBtn} onPress={onRetry} accessibilityRole="button">
          <Ionicons name="refresh" size={18} color={colors.white} />
          <Text style={s.retryText}>{t.retry}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

export function BigButton({
  title, onPress, icon, variant = 'primary', disabled,
}: {
  title: string; onPress: () => void; icon?: keyof typeof Ionicons.glyphMap;
  variant?: 'primary' | 'secondary'; disabled?: boolean;
}) {
  const primary = variant === 'primary';
  return (
    <Pressable
      onPress={onPress} disabled={disabled} accessibilityRole="button"
      style={({ pressed }) => [
        s.btn, primary ? s.btnPrimary : s.btnSecondary,
        (pressed || disabled) && { opacity: 0.75 },
      ]}>
      {icon ? <Ionicons name={icon} size={22} color={primary ? colors.white : colors.darkGreen} /> : null}
      <Text style={[s.btnText, !primary && { color: colors.darkGreen }]}>{title}</Text>
    </Pressable>
  );
}

export function SectionTitle({ children }: { children: React.ReactNode }) {
  return <Text style={s.section}>{children}</Text>;
}

/** Weather icon from the description text (backend icon codes vary by provider). */
export function weatherIcon(description = ''): keyof typeof Ionicons.glyphMap {
  const d = description.toLowerCase();
  if (/thunder|storm/.test(d)) return 'thunderstorm-outline';
  if (/rain|drizzle|shower/.test(d)) return 'rainy-outline';
  if (/snow/.test(d)) return 'snow-outline';
  if (/fog|mist|haze|smoke/.test(d)) return 'cloud-outline';
  if (/cloud|overcast/.test(d)) return 'partly-sunny-outline';
  return 'sunny-outline';
}

export const tempText = (v: number | string) =>
  typeof v === 'number' ? `${Math.round(v)}°C` : /°|C$/.test(String(v).trim()) ? String(v) : `${v}°C`;

const s = StyleSheet.create({
  card: { backgroundColor: colors.card, borderRadius: radius, borderWidth: 1, borderColor: colors.border, padding: 16, ...shadow },
  center: { alignItems: 'center', justifyContent: 'center', padding: 28, gap: 12 },
  muted: { color: colors.muted, fontSize: 15, textAlign: 'center', lineHeight: 21 },
  error: { backgroundColor: colors.redBg, borderRadius: radius, padding: 18, alignItems: 'center', gap: 8 },
  errorTitle: { fontSize: 17, fontWeight: '700', color: colors.red },
  errorText: { fontSize: 15, color: colors.text, textAlign: 'center', lineHeight: 21 },
  retryBtn: { flexDirection: 'row', gap: 8, alignItems: 'center', backgroundColor: colors.green, paddingHorizontal: 20, minHeight: 50, borderRadius: 25, marginTop: 6 },
  retryText: { color: colors.white, fontSize: 16, fontWeight: '700' },
  btn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 10, minHeight: 60, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 12 },
  btnPrimary: { backgroundColor: colors.green, ...shadow },
  btnSecondary: { backgroundColor: colors.lightGreen, borderWidth: 1.5, borderColor: colors.green },
  btnText: { color: colors.white, fontSize: 17, fontWeight: '800', textAlign: 'center', flexShrink: 1 },
  section: { fontSize: 19, fontWeight: '800', color: colors.deepGreen, marginTop: 22, marginBottom: 10 },
});

/** Humidity may arrive as 60 or '60%'. */
export const percentText = (v: number | string) => `${String(v).replace(/%$/, '').trim()}%`;
