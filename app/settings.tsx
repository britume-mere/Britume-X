import React from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { presets, useTheme } from '../src/theme/ThemeProvider';
import { router } from 'expo-router';

export default function Settings() {
  const t = useTheme();
  return <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: t.background, flexGrow: 1 }}>
    <Pressable onPress={() => router.back()}><Text style={{ color: t.accent, fontWeight: '700' }}>← Back</Text></Pressable>
    <Text style={{ color: t.text, fontSize: 25, fontWeight: '900', marginTop: 15 }}>Appearance</Text>
    <Text style={{ color: t.muted, marginTop: 6 }}>Choose an accent colour and adjust brightness.</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 20 }}>
      {presets.map(c => <Pressable key={c} onPress={() => t.setAccent(c)} style={{ width: 42, height: 42, borderRadius: 22, backgroundColor: c, borderWidth: t.accent === c ? 4 : 1, borderColor: t.accent === c ? t.text : '#D0D5DD' }} />)}
    </View>
    <Text style={{ color: t.text, fontWeight: '800', marginTop: 25 }}>Brightness: {t.brightness}</Text>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 10 }}>
      <Pressable onPress={() => t.setBrightness(Math.max(-100, t.brightness - 10))}><Text style={{ color: t.accent, fontWeight: '800' }}>− Darker</Text></Pressable>
      <Pressable onPress={() => t.setBrightness(0)}><Text style={{ color: t.accent, fontWeight: '800' }}>Reset</Text></Pressable>
      <Pressable onPress={() => t.setBrightness(Math.min(100, t.brightness + 10))}><Text style={{ color: t.accent, fontWeight: '800' }}>Lighter ＋</Text></Pressable>
    </View>
    <View style={{ height: 260, marginTop: 18, alignItems: 'center', justifyContent: 'center' }}>
      <View style={{ width: 54, height: 240, borderRadius: 30, backgroundColor: '#D0D5DD', justifyContent: 'center', alignItems: 'center' }}>
        <View style={{ width: 42, height: 42, borderRadius: 22, backgroundColor: t.accent, position: 'absolute', top: `${(100 - (t.brightness + 100)) / 200 * 198}px` as any }} />
      </View>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, flexDirection: 'row', justifyContent: 'space-between' }}>
        <View style={{ justifyContent: 'space-between', paddingVertical: 8 }}><Text style={{ color: t.muted }}>+100</Text><Text style={{ color: t.muted }}>0</Text><Text style={{ color: t.muted }}>−100</Text></View>
        <View style={{ flex: 1 }} />
      </View>
    </View>
    <Text style={{ color: t.muted, fontSize: 12 }}>Use the controls above for now. A continuous drag slider and full custom colour picker are still to be implemented.</Text>
  </ScrollView>;
}
