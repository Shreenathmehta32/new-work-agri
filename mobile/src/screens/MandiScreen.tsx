import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ErrorBox, Loading } from '../components/ui';
import { MANDI_STATES, fetchMarketPrices, rupees, type CropPrice } from '../lib/api';
import { useLang } from '../lib/i18n';
import { colors, radius, shadow } from '../lib/theme';

export default function MandiScreen() {
  const { t } = useLang();
  const [state, setState] = useState('all');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [prices, setPrices] = useState<CropPrice[] | null>(null);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(async (st: string) => {
    setError('');
    try {
      const d = await fetchMarketPrices(st);
      setPrices(d.prices); setLastUpdated(d.lastUpdated);
    } catch (e) { setError((e as Error).message); }
  }, []);

  useEffect(() => { setPrices(null); load(state); }, [state, load]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!prices) return [];
    return q ? prices.filter((p) => `${p.name} ${p.variety} ${p.mandi}`.toLowerCase().includes(q)) : prices;
  }, [prices, query]);

  return (
    <View style={s.screen}>
      <View style={s.controls}>
        <Pressable style={s.stateBtn} onPress={() => setPickerOpen(true)} accessibilityRole="button">
          <Ionicons name="location" size={20} color={colors.darkGreen} />
          <Text style={s.stateText}>{state === 'all' ? t.allIndia : state}</Text>
          <Ionicons name="chevron-down" size={20} color={colors.darkGreen} />
        </Pressable>
        <View style={s.searchBox}>
          <Ionicons name="search" size={20} color={colors.muted} />
          <TextInput style={s.search} value={query} onChangeText={setQuery}
            placeholder={t.searchCrop} placeholderTextColor={colors.muted} returnKeyType="search" />
          {query ? (
            <Pressable onPress={() => setQuery('')} hitSlop={10}><Ionicons name="close-circle" size={22} color={colors.muted} /></Pressable>
          ) : null}
        </View>
        {prices ? (
          <Text style={s.meta}>
            {filtered.length} · {t.perQuintal}{lastUpdated ? ` · ${t.updated}: ${lastUpdated}` : ''}{'\n'}{t.source}
          </Text>
        ) : null}
      </View>

      {error ? <View style={{ padding: 16 }}><ErrorBox message={error} onRetry={() => { setPrices(null); load(state); }} /></View>
        : !prices ? <Loading />
        : (
          <FlatList
            data={filtered} keyExtractor={(p) => p.id}
            contentContainerStyle={{ padding: 16, paddingTop: 4, gap: 12 }}
            initialNumToRender={12} windowSize={7}
            refreshControl={
              <RefreshControl refreshing={refreshing} colors={[colors.green]}
                onRefresh={async () => { setRefreshing(true); await load(state); setRefreshing(false); }} />
            }
            ListEmptyComponent={<Text style={s.empty}>{t.noPrices}</Text>}
            ListFooterComponent={<Text style={s.note}>{t.pricesNote}</Text>}
            renderItem={({ item: p }) => (
              <View style={s.card}>
                <View style={s.row}>
                  <Text style={s.emoji}>🌾</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={s.crop}>{p.name}</Text>
                    <Text style={s.sub}>{[p.variety && p.variety !== '—' ? p.variety : '', p.mandi].filter(Boolean).join(' · ')}</Text>
                    {p.date ? <Text style={s.sub}>{p.date}</Text> : null}
                  </View>
                </View>
                <View style={s.prices}>
                  <View style={s.priceCol}><Text style={s.priceLabel}>{t.min}</Text><Text style={s.price}>{rupees(p.minPrice)}</Text></View>
                  <View style={[s.priceCol, s.modalCol]}>
                    <Text style={[s.priceLabel, { color: colors.darkGreen }]}>{t.modal}</Text>
                    <Text style={s.modal}>{rupees(p.modalPrice)}</Text>
                  </View>
                  <View style={s.priceCol}><Text style={s.priceLabel}>{t.max}</Text><Text style={s.price}>{rupees(p.maxPrice)}</Text></View>
                </View>
              </View>
            )}
          />
        )}

      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={s.modalScreen}>
          <View style={s.modalHead}>
            <Text style={s.modalTitle}>📍 {t.mandi}</Text>
            <Pressable onPress={() => setPickerOpen(false)} hitSlop={12}><Ionicons name="close" size={28} color={colors.text} /></Pressable>
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
            {['all', ...MANDI_STATES].map((st) => (
              <Pressable key={st} style={[s.stateRow, state === st && s.stateRowActive]}
                onPress={() => { setState(st); setPickerOpen(false); }}>
                <Text style={[s.stateRowText, state === st && { color: colors.white, fontWeight: '800' }]}>
                  {st === 'all' ? `🇮🇳 ${t.allIndia}` : st}
                </Text>
                {state === st ? <Ionicons name="checkmark-circle" size={24} color={colors.white} /> : null}
              </Pressable>
            ))}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.beige },
  controls: { padding: 16, paddingBottom: 8, gap: 10 },
  stateBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.lightGreen, borderWidth: 1.5, borderColor: colors.green, borderRadius: 14, minHeight: 56, paddingHorizontal: 14 },
  stateText: { flex: 1, fontSize: 17, fontWeight: '800', color: colors.deepGreen },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, paddingHorizontal: 14, minHeight: 56 },
  search: { flex: 1, fontSize: 16, color: colors.text, paddingVertical: 12 },
  meta: { fontSize: 13, color: colors.muted, lineHeight: 18 },
  card: { backgroundColor: colors.card, borderRadius: radius, borderWidth: 1, borderColor: colors.border, padding: 16, ...shadow },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  emoji: { fontSize: 28 },
  crop: { fontSize: 18, fontWeight: '800', color: colors.text },
  sub: { fontSize: 13, color: colors.muted, marginTop: 2, lineHeight: 17 },
  prices: { flexDirection: 'row', gap: 8, marginTop: 14 },
  priceCol: { flex: 1, backgroundColor: colors.beige, borderRadius: 12, padding: 10, alignItems: 'center' },
  modalCol: { backgroundColor: colors.lightGreen, flex: 1.3 },
  priceLabel: { fontSize: 11, color: colors.muted, fontWeight: '700', textAlign: 'center' },
  price: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 3 },
  modal: { fontSize: 19, fontWeight: '900', color: colors.darkGreen, marginTop: 3 },
  empty: { textAlign: 'center', color: colors.muted, fontSize: 16, padding: 30 },
  note: { fontSize: 12, color: colors.muted, textAlign: 'center', lineHeight: 17, padding: 16 },
  modalScreen: { flex: 1, backgroundColor: colors.beige, paddingTop: 48 },
  modalHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 18, paddingBottom: 8 },
  modalTitle: { fontSize: 21, fontWeight: '800', color: colors.deepGreen },
  stateRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, minHeight: 58, paddingHorizontal: 16 },
  stateRowActive: { backgroundColor: colors.green, borderColor: colors.green },
  stateRowText: { fontSize: 17, color: colors.text },
});
