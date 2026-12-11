import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BigButton, Card } from '../components/ui';
import { useLang } from '../lib/i18n';
import { FAQS, SCHEMES } from '../lib/staticData';
import { colors } from '../lib/theme';

type Tab = 'schemes' | 'faq' | 'diary';
type Note = { id: string; text: string; createdAt: number };
const DIARY_KEY = 'krishi-mitra-farm-diary';

export default function MoreScreen() {
  const { t } = useLang();
  const [tab, setTab] = useState<Tab>('schemes');
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [notes, setNotes] = useState<Note[]>([]);
  const [draft, setDraft] = useState('');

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
            <Text style={s.note}>{t.staticNote}</Text>
            {SCHEMES.map((scheme) => (
              <Card key={scheme.id} style={{ marginBottom: 14 }}>
                <Text style={s.title}>🏛️ {scheme.name}</Text>
                <Text style={s.body}>{scheme.description}</Text>
                <Text style={s.meta}>{t.eligibility}: {scheme.crops} · {scheme.states}</Text>
                <View style={{ marginTop: 12 }}>
                  <BigButton title={t.officialSite} icon="open-outline" variant="secondary"
                    onPress={() => Linking.openURL(scheme.link).catch(() => {})} />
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
  input: { backgroundColor: colors.beige, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, fontSize: 16, color: colors.text, minHeight: 90 },
  deleteBtn: { flexDirection: 'row', gap: 6, alignItems: 'center', alignSelf: 'flex-end', minHeight: 44, paddingHorizontal: 8 },
});
