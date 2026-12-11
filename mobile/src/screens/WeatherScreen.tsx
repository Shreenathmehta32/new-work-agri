import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton, Card, ErrorBox, Loading, SectionTitle, percentText, tempText, weatherIcon } from '../components/ui';
import { fetchWeather, type WeatherResult } from '../lib/api';
import { useLang } from '../lib/i18n';
import { colors, shadow } from '../lib/theme';
import { useLocation } from '../lib/useLocation';

export default function WeatherScreen() {
  const { t } = useLang();
  const { place, locate } = useLocation();
  const [data, setData] = useState<WeatherResult | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async () => {
    if (!place) return;
    setError('');
    try { setData(await fetchWeather(place.lat, place.lon)); }
    catch (e) { setError((e as Error).message); }
  }, [place]);

  useEffect(() => { load(); }, [load]);
  const c = data?.weather.current;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={refreshing} colors={[colors.green]}
        onRefresh={async () => { setRefreshing(true); await load(); setRefreshing(false); }} />}>
      {error ? <ErrorBox message={error} onRetry={load} />
        : !data || !c ? <Loading />
        : (
          <>
            <View style={s.hero}>
              <Text style={s.place}>
                📍 {place?.isDefault ? `${place.label}` : data.locationName || t.yourLocation}
              </Text>
              {place?.isDefault ? <Text style={s.defaultNote}>{t.defaultLocation}</Text> : null}
              <Ionicons name={weatherIcon(c.description)} size={84} color={colors.white} style={{ marginTop: 10 }} />
              <Text style={s.temp}>{tempText(c.temp)}</Text>
              <Text style={s.desc}>{c.description}</Text>
              <View style={s.stats}>
                <View style={s.stat}>
                  <Ionicons name="water-outline" size={24} color={colors.white} />
                  <Text style={s.statValue}>{percentText(c.humidity)}</Text>
                  <Text style={s.statLabel}>{t.humidity}</Text>
                </View>
                <View style={s.stat}>
                  <Ionicons name="speedometer-outline" size={24} color={colors.white} />
                  <Text style={s.statValue}>{c.wind}</Text>
                  <Text style={s.statLabel}>{t.wind}</Text>
                </View>
              </View>
            </View>

            {place?.isDefault ? (
              <View style={{ marginTop: 14 }}>
                <BigButton title={t.useMyLocation} icon="navigate" variant="secondary" onPress={locate} />
              </View>
            ) : null}

            {c.recommendation ? (
              <Card style={s.tip}>
                <Text style={s.tipTitle}>🌾 {t.farmingTip}</Text>
                <Text style={s.tipText}>{c.recommendation}</Text>
              </Card>
            ) : null}

            <SectionTitle>{t.forecast}</SectionTitle>
            <Card>
              {data.weather.forecast.map((d, i) => (
                <View key={i} style={[s.dayRow, i > 0 && s.divider]}>
                  <Text style={s.day}>{d.day}</Text>
                  <Ionicons name={weatherIcon(d.description)} size={28} color={colors.blue} />
                  <Text style={s.dayDesc} numberOfLines={2}>{d.description}</Text>
                  <Text style={s.dayTemp}>{tempText(d.temp)}</Text>
                </View>
              ))}
              {data.weather.forecast.length === 0 ? <Text style={s.dayDesc}>—</Text> : null}
            </Card>
          </>
        )}
      <View style={{ height: 28 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 16 },
  hero: { backgroundColor: colors.blue, borderRadius: 24, padding: 24, alignItems: 'center', ...shadow },
  place: { color: colors.white, fontSize: 18, fontWeight: '800', textAlign: 'center' },
  defaultNote: { color: '#CFE6EE', fontSize: 13, marginTop: 4, textAlign: 'center' },
  temp: { color: colors.white, fontSize: 64, fontWeight: '900', marginTop: 4 },
  desc: { color: colors.white, fontSize: 18, textTransform: 'capitalize', textAlign: 'center' },
  stats: { flexDirection: 'row', gap: 14, marginTop: 20 },
  stat: { backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 16, padding: 14, minWidth: 128, alignItems: 'center', gap: 3 },
  statValue: { color: colors.white, fontSize: 18, fontWeight: '800' },
  statLabel: { color: '#CFE6EE', fontSize: 13 },
  tip: { marginTop: 16, backgroundColor: colors.lightGreen, borderColor: colors.green },
  tipTitle: { fontSize: 16, fontWeight: '800', color: colors.deepGreen },
  tipText: { fontSize: 16, color: colors.text, lineHeight: 23, marginTop: 8 },
  dayRow: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 13 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  day: { width: 92, fontSize: 15, fontWeight: '700', color: colors.text },
  dayDesc: { flex: 1, fontSize: 14, color: colors.muted, textTransform: 'capitalize' },
  dayTemp: { fontSize: 17, fontWeight: '800', color: colors.text },
});
