import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Card, ErrorBox, Loading, SectionTitle, percentText, tempText, weatherIcon } from '../components/ui';
import { fetchMarketPrices, fetchWeather, rupees, type MarketPrices, type WeatherResult } from '../lib/api';
import { useLang } from '../lib/i18n';
import { colors, radius, shadow } from '../lib/theme';
import { useLocation } from '../lib/useLocation';

export default function HomeScreen({ navigation }: any) {
  const { t } = useLang();
  const { place } = useLocation();
  const [weather, setWeather] = useState<WeatherResult | null>(null);
  const [wErr, setWErr] = useState('');
  const [mandi, setMandi] = useState<MarketPrices | null>(null);
  const [mErr, setMErr] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const loadWeather = useCallback(async () => {
    if (!place) return;
    setWErr('');
    try { setWeather(await fetchWeather(place.lat, place.lon)); }
    catch (e) { setWErr((e as Error).message); }
  }, [place]);

  const loadMandi = useCallback(async () => {
    setMErr('');
    try { setMandi(await fetchMarketPrices('all')); }
    catch (e) { setMErr((e as Error).message); }
  }, []);

  useEffect(() => { loadWeather(); }, [loadWeather]);
  useEffect(() => { loadMandi(); }, [loadMandi]);

  const refresh = async () => {
    setRefreshing(true);
    await Promise.allSettled([loadWeather(), loadMandi()]);
    setRefreshing(false);
  };

  const tiles = [
    { key: 'Scan', icon: 'camera' as const, title: t.scan, sub: t.scanTile, bg: colors.green },
    { key: 'Doctor', icon: 'medkit' as const, title: t.doctorTitle, sub: t.doctorTile, bg: '#8A6D1F' },
    { key: 'Mandi', icon: 'trending-up' as const, title: t.mandi, sub: t.mandiTile, bg: colors.brown },
    { key: 'Weather', icon: 'partly-sunny' as const, title: t.weather, sub: t.weatherTile, bg: colors.blue },
  ];

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.green]} />}>
      <View style={s.hero}>
        <Text style={s.heroEmoji}>🌱</Text>
        <Text style={s.namaste}>{t.namaste}</Text>
        <Text style={s.heroSub}>{t.homeSub}</Text>
      </View>

      <SectionTitle>{t.quickActions}</SectionTitle>
      <View style={s.grid}>
        {tiles.map((tile) => (
          <Pressable key={tile.key} style={[s.tile, { backgroundColor: tile.bg }]}
            onPress={() => navigation.navigate(tile.key)} accessibilityRole="button">
            <Ionicons name={tile.icon} size={34} color={colors.white} />
            <Text style={s.tileTitle}>{tile.title}</Text>
            <Text style={s.tileSub}>{tile.sub}</Text>
          </Pressable>
        ))}
      </View>

      <SectionTitle>{t.todayWeather}</SectionTitle>
      {wErr ? <ErrorBox message={wErr} onRetry={loadWeather} />
        : !weather ? <Card><Loading /></Card>
        : (
          <Pressable onPress={() => navigation.navigate('Weather')}>
            <Card style={s.weatherCard}>
              <Ionicons name={weatherIcon(weather.weather.current.description)} size={54} color={colors.blue} />
              <View style={{ flex: 1 }}>
                <Text style={s.temp}>{tempText(weather.weather.current.temp)}</Text>
                <Text style={s.desc}>{weather.weather.current.description}</Text>
                <Text style={s.place}>
                  📍 {place?.isDefault ? `${place.label} · ${t.defaultLocation}` : weather.locationName || t.yourLocation}
                </Text>
                <Text style={s.meta}>{t.humidity}: {percentText(weather.weather.current.humidity)}   ·   {t.wind}: {weather.weather.current.wind}</Text>
              </View>
              <Ionicons name="chevron-forward" size={22} color={colors.muted} />
            </Card>
          </Pressable>
        )}

      <View style={s.rowBetween}>
        <SectionTitle>{t.mandiHighlight}</SectionTitle>
        <Pressable onPress={() => navigation.navigate('Mandi')} style={s.seeAll}>
          <Text style={s.seeAllText}>{t.seeAll} ›</Text>
        </Pressable>
      </View>
      {mErr ? <ErrorBox message={mErr} onRetry={loadMandi} />
        : !mandi ? <Card><Loading /></Card>
        : (
          <Card>
            {mandi.prices.slice(0, 5).map((p, i) => (
              <View key={p.id} style={[s.priceRow, i > 0 && s.divider]}>
                <View style={{ flex: 1 }}>
                  <Text style={s.crop}>{p.name}{p.variety && p.variety !== '—' ? ` · ${p.variety}` : ''}</Text>
                  <Text style={s.mandiName}>{p.mandi}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={s.modal}>{rupees(p.modalPrice)}</Text>
                  <Text style={s.mandiName}>{t.perQuintal}</Text>
                </View>
              </View>
            ))}
            {mandi.prices.length === 0 ? <Text style={s.mandiName}>{t.noPrices}</Text> : null}
            <Text style={s.source}>
              {mandi.lastUpdated ? `${t.updated}: ${mandi.lastUpdated} · ` : ''}{t.source}
            </Text>
          </Card>
        )}
      <View style={{ height: 24 }} />
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 16 },
  hero: { backgroundColor: colors.darkGreen, borderRadius: 22, padding: 20, ...shadow },
  heroEmoji: { fontSize: 34 },
  namaste: { color: colors.white, fontSize: 25, fontWeight: '800', marginTop: 6 },
  heroSub: { color: '#DCE8C4', fontSize: 15, marginTop: 5, lineHeight: 21 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '48%', flexGrow: 1, borderRadius: radius, padding: 16, minHeight: 128, justifyContent: 'center', gap: 5, ...shadow },
  tileTitle: { color: colors.white, fontSize: 18, fontWeight: '800' },
  tileSub: { color: 'rgba(255,255,255,0.88)', fontSize: 13, lineHeight: 17 },
  weatherCard: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  temp: { fontSize: 34, fontWeight: '800', color: colors.text },
  desc: { fontSize: 16, color: colors.text, textTransform: 'capitalize' },
  place: { fontSize: 13, color: colors.muted, marginTop: 3 },
  meta: { fontSize: 13, color: colors.muted, marginTop: 2 },
  rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  seeAll: { minHeight: 44, justifyContent: 'center', paddingLeft: 12, marginTop: 12 },
  seeAllText: { color: colors.darkGreen, fontWeight: '800', fontSize: 15 },
  priceRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 10 },
  divider: { borderTopWidth: 1, borderTopColor: colors.border },
  crop: { fontSize: 16, fontWeight: '700', color: colors.text },
  mandiName: { fontSize: 13, color: colors.muted, marginTop: 2 },
  modal: { fontSize: 18, fontWeight: '800', color: colors.darkGreen },
  source: { fontSize: 12, color: colors.muted, marginTop: 10 },
});
