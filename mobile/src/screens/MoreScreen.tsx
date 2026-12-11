import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useMemo, useState } from 'react';
import { Linking, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BigButton, Card } from '../components/ui';
import { NATIONAL_SCHEMES, REGIONS, schemesForRegion } from '../data/schemes';
import { useLang } from '../lib/i18n';
import { FAQS } from '../lib/staticData';
import { colors } from '../lib/theme';

type Tab = 'schemes' | 'faq' | 'diary';
type Note = { id: string; text: string; createdAt: number };
const DIARY_KEY = 'krishi-mitra-farm-diary';

export default function MoreScreen() {
  const { lang, t } = useLang();
  const [tab, setTab] = useState<Tab>('schemes');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');
  const [region, setRegion] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [regionQuery, setRegionQuery] = useState('');
  const schemes = useMemo(() => (region ? schemesForRegion(region) : NATIONAL_SCHEMES), [region]);
  const filteredRegions = useMemo(() => {
    const q = regionQuery.trim().toLowerCase();
    return q ? REGIONS.filter((r) => r.toLowerCase().includes(q)) : REGIONS;
  }, [regionQuery]);

  useEffect(() => {
    AsyncStorage.getItem(DIARY_KEY)
      .then((v) => { if (v) setNotes(JSON.parse(v)); })
      .catch(() => {});
  }, []);

  const save = (next: Note[]) => {
    setNotes(next);
    AsyncStorage.setItem(DIARY_KEY, JSON.stringify(next)).catch(() => {});
  };

  const tabs: { key: Tab; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
    { key: 'schemes', label: t.schemes, icon: 'ribbon-outline' },
    { key: 'faq', label: t.faq, icon: 'help-circle-outline' },
    { key: 'diary', label: t.diary, icon: 'book-outline' },
  ];

  return (
    <View style={s.screen}>
      <View style={s.segment}>
        {tabs.map((x) => (
          <Pressable key={x.key} style={[s.segmentBtn, tab === x.key && s.segmentActive]}
            onPress={() => setTab(x.key)} accessibilityRole="button">
            <Ionicons name={x.icon} size={20} color={tab === x.key ? colors.white : colors.darkGreen} />
            <Text style={[s.segmentText, tab === x.key && { color: colors.white }]} numberOfLines={1}>{x.label}</Text>
          </Pressable>
        ))}
      </View>

      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {tab === 'schemes' && (
          <>
            <Pressable style={s.regionBtn} onPress={() => { setRegionQuery(''); setPickerOpen(true); }} accessibilityRole="button">
              <Ionicons name="location" size={20} color={colors.darkGreen} />
              <Text style={s.regionText}>{region || t.selectRegion}</Text>
              <Ionicons name="chevron-down" size={20} color={colors.darkGreen} />
            </Pressable>
            <Text style={[s.note, { marginTop: 10 }]}>{t.nationalProgrammes}</Text>
            <Text style={s.title2}>{region ? `${t.schemesFor} ${region}` : t.allRegions}</Text>
            <View style={s.disclaimer}>
              <Text style={s.disclaimerText}>⚠️ {t.schemeDisclaimer}</Text>
            </View>
            {schemes.map((scheme) => (
              <Card key={scheme.id} style={{ marginBottom: 14 }}>
                <Text style={s.title}>🏛️ {scheme.name}</Text>
                <Text style={s.body}>{lang === 'hi' ? scheme.descriptionHi : scheme.description}</Text>
                <Text style={s.meta}>⚠️ {lang === 'hi' ? scheme.caveatHi : scheme.caveat}</Text>
                <View style={{ marginTop: 12, gap: 10 }}>
                  <BigButton title={t.officialSite} icon="open-outline" variant="secondary"
                    onPress={() => Linking.openURL(scheme.officialUrl).catch(() => {})} />
                  <BigButton title={t.viewSource} icon="newspaper-outline" variant="secondary"
                    onPress={() => Linking.openURL(scheme.sourceUrl).catch(() => {})} />
                </View>
              </Card>
            ))}
          </>
        )}

        {tab === 'faq' && (
          <>
            <Text style={s.note}>{t.tapToOpen}</Text>
            {FAQS.map((faq, i) => (
              <Card key={i} style={{ marginBottom: 10, padding: 0, overflow: 'hidden' }}>
                <Pressable style={s.faqHead} onPress={() => setOpenFaq(openFaq === i ? null : i)}>
                  <View style={{ flex: 1 }}>
                    <Text style={s.faqCat}>{faq.category}</Text>
                    <Text style={s.faqQ}>{faq.question}</Text>
                  </View>
                  <Ionicons name={openFaq === i ? 'chevron-up' : 'chevron-down'} size={22} color={colors.darkGreen} />
                </Pressable>
                {openFaq === i ? <Text style={s.faqA}>{faq.answer}</Text> : null}
              </Card>
            ))}
          </>
        )}

        {tab === 'diary' && (
          <>
            <Text style={s.note}>📓 {t.diarySub}</Text>
            <Card style={{ gap: 12 }}>
              <TextInput style={s.input} value={draft} onChangeText={setDraft} multiline
                placeholder={t.diaryPlaceholder} placeholderTextColor={colors.muted} textAlignVertical="top" />
              <BigButton title={t.addNote} icon="add-circle" disabled={!draft.trim()}
                onPress={() => {
                  save([{ id: String(Date.now()), text: draft.trim(), createdAt: Date.now() }, ...notes]);
                  setDraft('');
                }} />
            </Card>
            {notes.length === 0 ? <Text style={[s.note, { marginTop: 20 }]}>{t.noNotes}</Text> : null}
            {notes.map((n) => (
              <Card key={n.id} style={{ marginTop: 12 }}>
                <Text style={s.meta}>
                  {new Date(n.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </Text>
                <Text style={s.body}>{n.text}</Text>
                <Pressable style={s.deleteBtn} onPress={() => save(notes.filter((x) => x.id !== n.id))}>
                  <Ionicons name="trash-outline" size={18} color={colors.red} />
                  <Text style={{ color: colors.red, fontWeight: '700' }}>{t.delete}</Text>
                </Pressable>
              </Card>
            ))}
          </>
        )}
        <View style={{ height: 28 }} />
      </ScrollView>

      <Modal visible={pickerOpen} animationType="slide" onRequestClose={() => setPickerOpen(false)}>
        <View style={s.modalScreen}>
          <View style={s.modalHead}>
            <Text style={s.modalTitle}>📍 {t.selectRegion}</Text>
            <Pressable onPress={() => setPickerOpen(false)} hitSlop={12}><Ionicons name="close" size={28} color={colors.text} /></Pressable>
          </View>
          <View style={s.searchBox}>
            <Ionicons name="search" size={20} color={colors.muted} />
            <TextInput style={s.search} value={regionQuery} onChangeText={setRegionQuery}
              placeholder={t.searchRegion} placeholderTextColor={colors.muted} returnKeyType="search" />
          </View>
          <ScrollView contentContainerStyle={{ padding: 16, gap: 8 }}>
            {filteredRegions.map((r) => (
              <Pressable key={r} style={[s.regionRow, region === r && s.regionRowActive]}
                onPress={() => { setRegion(r); setPickerOpen(false); }}>
                <Text style={[s.regionRowText, region === r && { color: colors.white, fontWeight: '800' }]}>{r}</Text>
                {region === r ? <Ionicons name="checkmark-circle" size={24} color={colors.white} /> : null}
              </Pressable>
            ))}
            {filteredRegions.length === 0 ? <Text style={s.note}>{t.noRegions}</Text> : null}
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.beige },
  segment: { flexDirection: 'row', gap: 8, padding: 14, paddingBottom: 6 },
  segmentBtn: { flex: 1, flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.lightGreen, borderRadius: 14, minHeight: 56, paddingHorizontal: 6 },
  segmentActive: { backgroundColor: colors.green },
  segmentText: { color: colors.deepGreen, fontWeight: '800', fontSize: 13, flexShrink: 1 },
  content: { padding: 16 },
  note: { fontSize: 13, color: colors.muted, marginBottom: 12, lineHeight: 18 },
  title: { fontSize: 17, fontWeight: '800', color: colors.deepGreen, lineHeight: 23 },
  body: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 8 },
  meta: { fontSize: 13, color: colors.muted, marginTop: 8 },
  faqHead: { flexDirection: 'row', alignItems: 'center', gap: 10, padding: 16, minHeight: 64 },
  faqCat: { fontSize: 11, fontWeight: '800', color: colors.green, textTransform: 'uppercase' },
  faqQ: { fontSize: 16, fontWeight: '700', color: colors.text, marginTop: 3, lineHeight: 21 },
  faqA: { fontSize: 15, color: colors.text, lineHeight: 22, padding: 16, paddingTop: 0 },
  regionBtn: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.lightGreen, borderWidth: 1.5, borderColor: colors.green, borderRadius: 14, minHeight: 56, paddingHorizontal: 14 },
  regionText: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.darkGreen },
  title2: { fontSize: 17, fontWeight: '800', color: colors.deepGreen, marginBottom: 10 },
  disclaimer: { backgroundColor: colors.lightGreen, borderWidth: 1.5, borderColor: colors.green, borderRadius: 14, padding: 14, marginBottom: 14 },
  disclaimerText: { fontSize: 14, color: colors.deepGreen, lineHeight: 20, fontWeight: '600' },
  modalScreen: { flex: 1, backgroundColor: colors.beige, paddingTop: 56 },
  modalHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingBottom: 10 },
  modalTitle: { fontSize: 19, fontWeight: '800', color: colors.deepGreen },
  searchBox: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, minHeight: 52, paddingHorizontal: 12, marginHorizontal: 16, marginBottom: 6 },
  search: { flex: 1, fontSize: 16, color: colors.text },
  regionRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: 14, minHeight: 56, paddingHorizontal: 16 },
  regionRowActive: { backgroundColor: colors.green, borderColor: colors.green },
  regionRowText: { fontSize: 16, fontWeight: '600', color: colors.text, flex: 1 },
  input: { backgroundColor: colors.beige, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, fontSize: 16, color: colors.text, minHeight: 90 },
  deleteBtn: { flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-end', minHeight: 44, paddingHorizontal: 8 },
});
