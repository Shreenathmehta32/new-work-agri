import { Ionicons } from '@expo/vector-icons';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { LanguageProvider, useLang } from './src/lib/i18n';
import { colors } from './src/lib/theme';
import DoctorScreen from './src/screens/DoctorScreen';
import HomeScreen from './src/screens/HomeScreen';
import MandiScreen from './src/screens/MandiScreen';
import MoreScreen from './src/screens/MoreScreen';
import ScanScreen from './src/screens/ScanScreen';
import WeatherScreen from './src/screens/WeatherScreen';

const Tab = createBottomTabNavigator();

function LanguageToggle() {
  const { lang, setLang } = useLang();
  return (
    <View style={s.toggle}>
      {(['en', 'hi'] as const).map((l) => (
        <Pressable key={l} onPress={() => setLang(l)} accessibilityRole="button"
          style={[s.toggleBtn, lang === l && s.toggleActive]}>
          <Text style={[s.toggleText, lang === l && { color: colors.white }]}>
            {l === 'en' ? 'EN' : 'हिंदी'}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

function Tabs() {
  const { t } = useLang();
  const icon = (name: keyof typeof Ionicons.glyphMap) =>
    ({ color, size }: { color: string; size: number }) => <Ionicons name={name} size={size + 2} color={color} />;

  return (
    <Tab.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: colors.darkGreen },
        headerTintColor: colors.white,
        headerTitleStyle: { fontWeight: '800', fontSize: 18 },
        headerRight: () => <LanguageToggle />,
        tabBarActiveTintColor: colors.darkGreen,
        tabBarInactiveTintColor: colors.muted,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 72, paddingBottom: 10, paddingTop: 6 },
        tabBarLabelStyle: { fontSize: 11, fontWeight: '700' },
        sceneStyle: { backgroundColor: colors.beige },
      }}>
      <Tab.Screen name="Home" component={HomeScreen}
        options={{ title: `🌱 ${t.appName}`, tabBarLabel: t.home, tabBarIcon: icon('home') }} />
      <Tab.Screen name="Mandi" component={MandiScreen}
        options={{ title: `🌾 ${t.mandi}`, tabBarLabel: t.mandi, tabBarIcon: icon('trending-up') }} />
      <Tab.Screen name="Scan" component={ScanScreen}
        options={{
          title: `📷 ${t.scan}`, tabBarLabel: t.scan,
          // Flagship tab: raised green camera button in the middle.
          tabBarIcon: () => (
            <View style={s.scanTab}>
              <Ionicons name="camera" size={26} color={colors.white} />
            </View>
          ),
        }} />
      <Tab.Screen name="Doctor" component={DoctorScreen}
        options={{ title: `🩺 ${t.doctorTitle}`, tabBarLabel: t.doctor, tabBarIcon: icon('medkit') }} />
      <Tab.Screen name="Weather" component={WeatherScreen}
        options={{ title: `🌤️ ${t.weather}`, tabBarLabel: t.weather, tabBarIcon: icon('partly-sunny') }} />
      <Tab.Screen name="More" component={MoreScreen}
        options={{ title: t.more, tabBarLabel: t.more, tabBarIcon: icon('grid') }} />
    </Tab.Navigator>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <LanguageProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Tabs />
        </NavigationContainer>
      </LanguageProvider>
    </SafeAreaProvider>
  );
}

const s = StyleSheet.create({
  toggle: { flexDirection: 'row', backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 20, padding: 3, marginRight: 12 },
  toggleBtn: { paddingHorizontal: 14, minHeight: 38, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  toggleActive: { backgroundColor: colors.green },
  toggleText: { color: '#DCE8C4', fontWeight: '800', fontSize: 14 },
  scanTab: { width: 54, height: 54, borderRadius: 27, backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center', marginBottom: 18, borderWidth: 3, borderColor: colors.card, elevation: 5, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 5, shadowOffset: { width: 0, height: 2 } },
});
