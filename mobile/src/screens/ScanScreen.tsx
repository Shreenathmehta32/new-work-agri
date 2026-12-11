import { Ionicons } from '@expo/vector-icons';
import { CameraView, useCameraPermissions, type CameraType } from 'expo-camera';
import * as ImageManipulator from 'expo-image-manipulator';
import * as ImagePicker from 'expo-image-picker';
import React, { useRef, useState } from 'react';
import { Image, Linking, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BigButton, Card, ErrorBox, Loading, SectionTitle } from '../components/ui';
import { scanCrop, type PossibleIssue } from '../lib/api';
import { aiLanguage, useLang } from '../lib/i18n';
import { colors, radius, shadow } from '../lib/theme';

type Photo = { uri: string; width?: number; height?: number };

/**
 * FLAGSHIP screen: a real in-app camera (expo-camera CameraView), not the
 * system camera app and not a WebView. Live preview -> capture -> retake /
 * use photo -> resize+compress -> POST /api/scan-crop -> native diagnosis.
 * Gallery is only the secondary option.
 */
export default function ScanScreen() {
  const { t, lang } = useLang();
  const [permission, requestPermission] = useCameraPermissions();
  const cameraRef = useRef<CameraView>(null);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [facing, setFacing] = useState<CameraType>('back');
  const [torch, setTorch] = useState(false);
  const [capturing, setCapturing] = useState(false);
  const [photo, setPhoto] = useState<Photo | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [issues, setIssues] = useState<PossibleIssue[] | null>(null);
  const [error, setError] = useState('');

  const openCamera = async () => {
    setError('');
    if (!permission?.granted) {
      const res = await requestPermission();
      if (!res.granted) return; // denied card below explains + settings button
    }
    setIssues(null);
    setCameraOpen(true);
  };

  const capture = async () => {
    if (!cameraRef.current || capturing) return;
    setCapturing(true);
    try {
      const pic = await cameraRef.current.takePictureAsync({ quality: 0.9 });
      if (pic?.uri) {
        setPhoto({ uri: pic.uri, width: pic.width, height: pic.height });
        setIssues(null); setError('');
        setCameraOpen(false);
      }
    } catch (e) {
      setError((e as Error).message || 'Camera could not take the photo. Please try again.');
      setCameraOpen(false);
    } finally { setCapturing(false); }
  };

  const pickFromGallery = async () => {
    setError('');
    const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    const asset = res.canceled ? null : res.assets?.[0];
    if (asset) { setPhoto({ uri: asset.uri, width: asset.width, height: asset.height }); setIssues(null); }
  };

  const analyze = async () => {
    if (!photo || analyzing) return;
    setAnalyzing(true); setError(''); setIssues(null);
    try {
      // Shrink before upload: max 1280px on the long side, JPEG 0.8.
      // Village networks + AI payload limits both need this.
      const longSide = Math.max(photo.width ?? 0, photo.height ?? 0);
      const actions: ImageManipulator.Action[] =
        longSide > 1280
          ? [{ resize: (photo.width ?? 0) >= (photo.height ?? 0) ? { width: 1280 } : { height: 1280 } }]
          : longSide === 0 ? [{ resize: { width: 1280 } }] : [];
      const out = await ImageManipulator.manipulateAsync(photo.uri, actions, {
        compress: 0.8, format: ImageManipulator.SaveFormat.JPEG, base64: true,
      });
      if (!out.base64) throw new Error('Photo could not be prepared. Please retake it.');
      setIssues(await scanCrop(`data:image/jpeg;base64,${out.base64}`, aiLanguage(lang)));
    } catch (e) {
      setError((e as Error).message);
    } finally { setAnalyzing(false); }
  };

  const reset = () => { setPhoto(null); setIssues(null); setError(''); };
  const denied = permission && !permission.granted && !permission.canAskAgain;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content}>
      <Text style={s.title}>📷 {t.scanTitle}</Text>
      <Text style={s.sub}>{t.scanSub}</Text>

      {permission && !permission.granted ? (
        <Card style={s.permissionCard}>
          <Ionicons name="camera-outline" size={40} color={colors.darkGreen} />
          <Text style={s.permissionTitle}>{t.cameraNeeded}</Text>
          <Text style={s.permissionText}>{t.cameraNeededSub}</Text>
          {denied
            ? <BigButton title={t.openSettings} icon="settings-outline" onPress={() => Linking.openSettings()} />
            : <BigButton title={t.allowCamera} icon="camera" onPress={openCamera} />}
        </Card>
      ) : null}

      {!photo ? (
        <View style={{ gap: 12, marginTop: 16 }}>
          <Pressable style={s.cameraHero} onPress={openCamera} accessibilityRole="button">
            <View style={s.shutterRing}><Ionicons name="camera" size={44} color={colors.white} /></View>
            <Text style={s.cameraHeroTitle}>{t.takePhoto}</Text>
            <Text style={s.cameraHeroSub}>{t.cameraTip}</Text>
          </Pressable>
          <BigButton title={t.fromGallery} icon="images-outline" variant="secondary" onPress={pickFromGallery} />
        </View>
      ) : (
        <View style={{ marginTop: 16, gap: 12 }}>
          <Image source={{ uri: photo.uri }} style={s.preview} resizeMode="cover" />
          {analyzing ? <Card><Loading label={t.analyzing} /></Card> : issues === null ? (
            <>
              <BigButton title={t.usePhoto} icon="sparkles" onPress={analyze} />
              <BigButton title={t.retake} icon="camera-reverse-outline" variant="secondary"
                onPress={() => { reset(); openCamera(); }} />
            </>
          ) : (
            <BigButton title={t.scanAgain} icon="camera" variant="secondary" onPress={() => { reset(); openCamera(); }} />
          )}
        </View>
      )}

      {error ? <View style={{ marginTop: 16 }}><ErrorBox message={error} onRetry={photo ? analyze : openCamera} /></View> : null}

      {issues !== null && !analyzing ? (
        issues.length === 0 ? (
          <Card style={{ marginTop: 16 }}><Text style={s.body}>{t.noIssues}</Text></Card>
        ) : (
          <View>
            <SectionTitle>{t.possibleProblems}</SectionTitle>
            {issues.map((issue, i) => (
              <Card key={i} style={{ marginBottom: 14 }}>
                <Text style={s.issueTitle}>🦠 {issue.issue}</Text>
                {issue.recommendation ? <Text style={s.body}>{issue.recommendation}</Text> : null}
                {issue.organic_solutions?.length ? (
                  <View style={[s.solBox, { backgroundColor: colors.lightGreen }]}>
                    <Text style={s.solTitle}>{t.organic}</Text>
                    {issue.organic_solutions.map((sol, j) => (
                      <View key={j} style={{ marginTop: 8 }}>
                        <Text style={s.solName}>{sol.name}</Text>
                        <Text style={s.body}>{sol.instructions}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
                {issue.chemical_solutions?.length ? (
                  <View style={[s.solBox, { backgroundColor: colors.amberBg }]}>
                    <Text style={s.solTitle}>{t.chemical}</Text>
                    {issue.chemical_solutions.map((sol, j) => (
                      <View key={j} style={{ marginTop: 8 }}>
                        <Text style={s.solName}>{sol.name}</Text>
                        <Text style={s.body}>{sol.instructions}</Text>
                      </View>
                    ))}
                  </View>
                ) : null}
              </Card>
            ))}
            <Text style={s.disclaimer}>⚠️ {t.aiDisclaimer}</Text>
          </View>
        )
      ) : null}
      <View style={{ height: 28 }} />

      {/* ---------- Full-screen in-app camera ---------- */}
      <Modal visible={cameraOpen} animationType="slide" onRequestClose={() => setCameraOpen(false)}>
        <View style={s.cameraScreen}>
          <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing}
            enableTorch={torch} mode="picture" />
          <View style={s.cameraTop}>
            <Pressable style={s.roundBtn} onPress={() => setCameraOpen(false)} accessibilityLabel="Close camera">
              <Ionicons name="close" size={28} color={colors.white} />
            </Pressable>
            <Text style={s.cameraLabel}>🌱 {t.appName}</Text>
            <Pressable style={[s.roundBtn, torch && { backgroundColor: colors.amber }]}
              onPress={() => setTorch((v) => !v)} accessibilityLabel="Torch">
              <Ionicons name={torch ? 'flash' : 'flash-outline'} size={26} color={colors.white} />
            </Pressable>
          </View>

          <View style={s.frameWrap} pointerEvents="none">
            <View style={s.frame} />
            <Text style={s.frameTip}>{t.cameraTip}</Text>
          </View>

          <View style={s.cameraBottom}>
            <Pressable style={s.roundBtn} accessibilityLabel="Gallery"
              onPress={() => { setCameraOpen(false); setTimeout(pickFromGallery, 350); }}>
              <Ionicons name="images-outline" size={26} color={colors.white} />
            </Pressable>
            <Pressable style={s.shutter} onPress={capture} disabled={capturing} accessibilityLabel="Take photo">
              <View style={[s.shutterInner, capturing && { opacity: 0.5 }]} />
            </Pressable>
            <Pressable style={s.roundBtn} accessibilityLabel="Flip camera"
              onPress={() => setFacing((f) => (f === 'back' ? 'front' : 'back'))}>
              <Ionicons name="camera-reverse-outline" size={28} color={colors.white} />
            </Pressable>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.beige },
  content: { padding: 16 },
  title: { fontSize: 24, fontWeight: '800', color: colors.deepGreen },
  sub: { fontSize: 15, color: colors.muted, lineHeight: 21, marginTop: 6 },
  permissionCard: { marginTop: 16, alignItems: 'center', gap: 10 },
  permissionTitle: { fontSize: 18, fontWeight: '800', color: colors.text, textAlign: 'center' },
  permissionText: { fontSize: 15, color: colors.muted, textAlign: 'center', lineHeight: 21 },
  cameraHero: { backgroundColor: colors.darkGreen, borderRadius: 22, padding: 28, alignItems: 'center', gap: 10, ...shadow },
  shutterRing: { width: 92, height: 92, borderRadius: 46, borderWidth: 4, borderColor: colors.white, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center' },
  cameraHeroTitle: { color: colors.white, fontSize: 22, fontWeight: '900' },
  cameraHeroSub: { color: '#DCE8C4', fontSize: 14, textAlign: 'center' },
  preview: { width: '100%', aspectRatio: 3 / 4, borderRadius: radius, backgroundColor: colors.border },
  body: { fontSize: 15, color: colors.text, lineHeight: 22, marginTop: 6 },
  issueTitle: { fontSize: 19, fontWeight: '800', color: colors.deepGreen },
  solBox: { borderRadius: 14, padding: 14, marginTop: 14 },
  solTitle: { fontSize: 16, fontWeight: '800', color: colors.text },
  solName: { fontSize: 15, fontWeight: '800', color: colors.darkGreen },
  disclaimer: { fontSize: 13, color: colors.muted, lineHeight: 19, textAlign: 'center', padding: 8 },
  cameraScreen: { flex: 1, backgroundColor: '#000' },
  cameraTop: { position: 'absolute', top: 52, left: 18, right: 18, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cameraLabel: { color: colors.white, fontWeight: '800', fontSize: 16, textShadowColor: '#000', textShadowRadius: 6 },
  roundBtn: { width: 56, height: 56, borderRadius: 28, backgroundColor: 'rgba(0,0,0,0.5)', alignItems: 'center', justifyContent: 'center' },
  frameWrap: { position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, alignItems: 'center', justifyContent: 'center' },
  frame: { width: '78%', aspectRatio: 1, borderWidth: 3, borderColor: 'rgba(255,255,255,0.9)', borderRadius: 24 },
  frameTip: { color: colors.white, marginTop: 16, fontSize: 15, fontWeight: '700', textAlign: 'center', paddingHorizontal: 30, textShadowColor: '#000', textShadowRadius: 6 },
  cameraBottom: { position: 'absolute', bottom: 44, left: 28, right: 28, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  shutter: { width: 88, height: 88, borderRadius: 44, borderWidth: 5, borderColor: colors.white, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.25)' },
  shutterInner: { width: 68, height: 68, borderRadius: 34, backgroundColor: colors.white },
});
