import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { BigButton, Card, ErrorBox, Loading } from '../components/ui';
import { askCropDoctor } from '../lib/api';
import { aiLanguage, useLang } from '../lib/i18n';
import { colors } from '../lib/theme';

type Turn = { question: string; crop: string; answer: string };

export default function DoctorScreen() {
  const { t, lang } = useLang();
  const [crop, setCrop] = useState('');
  const [question, setQuestion] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [turns, setTurns] = useState<Turn[]>([]);

  const ask = async (q = question.trim(), c = crop.trim()) => {
    if (!q || busy) return;
    setBusy(true); setError('');
    try {
      const d = await askCropDoctor({
        question: q, language: aiLanguage(lang),
        ...(c ? { crop: c } : {}),
      });
      const answer = (lang === 'hi' ? d.translatedAdvice || d.englishAdvice : d.englishAdvice || d.translatedAdvice).trim();
      if (!answer) throw new Error('The doctor sent an empty answer. Please try again.');
      setTurns((prev) => [{ question: q, crop: c, answer }, ...prev]);
      setQuestion('');
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        <Text style={s.title}>🩺 {t.doctorTitle}</Text>
        <Text style={s.sub}>{t.doctorSub}</Text>

        <Card style={{ marginTop: 16, gap: 12 }}>
          <TextInput style={s.input} value={crop} onChangeText={setCrop}
            placeholder={t.cropOptional} placeholderTextColor={colors.muted} />
          <TextInput style={[s.input, s.multiline]} value={question} onChangeText={setQuestion}
            placeholder={t.questionPlaceholder} placeholderTextColor={colors.muted}
            multiline textAlignVertical="top" />
          <BigButton title={t.ask} icon="send" onPress={() => ask()} disabled={busy || !question.trim()} />
        </Card>

        {busy ? <Card style={{ marginTop: 16 }}><Loading label={t.asking} /></Card> : null}
        {error ? <View style={{ marginTop: 16 }}><ErrorBox message={error} onRetry={() => ask()} /></View> : null}

        {turns.map((turn, i) => (
          <View key={i} style={{ marginTop: 18, gap: 10 }}>
            <View style={s.questionBubble}>
              <Text style={s.questionText}>🧑‍🌾 {turn.crop ? `[${turn.crop}] ` : ''}{turn.question}</Text>
            </View>
            <Card>
              <Text style={s.answerTitle}>🌱 {t.answer}</Text>
              <Text style={s.answer}>{turn.answer}</Text>
            </Card>
          </View>
        ))}
        {turns.length ? <Text style={s.disclaimer}>⚠️ {t.aiDisclaimer}</Text> : null}
        <View style={{ height: 28 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.deepGreen },
  sub: { fontSize: 15, color: colors.muted, lineHeight: 21, marginTop: 6 },
  input: { backgroundColor: colors.beige, borderWidth: 1, borderColor: colors.border, borderRadius: 14, padding: 14, fontSize: 16, color: colors.text, minHeight: 56 },
  multiline: { minHeight: 120, lineHeight: 22 },
  questionBubble: { backgroundColor: colors.lightGreen, borderRadius: 16, borderBottomRightRadius: 4, padding: 14, marginLeft: 40 },
  questionText: { fontSize: 15, color: colors.deepGreen, lineHeight: 21, fontWeight: '600' },
  answerTitle: { fontSize: 16, fontWeight: '800', color: colors.darkGreen, marginBottom: 8 },
  answer: { fontSize: 16, color: colors.text, lineHeight: 24 },
  disclaimer: { fontSize: 13, color: colors.muted, lineHeight: 19, textAlign: 'center', marginTop: 18 },
});
