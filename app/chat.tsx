import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../src/theme/ThemeProvider';
export default function Chat() {
  const t = useTheme();
  return <View style={{ flex: 1, padding: 20, backgroundColor: t.background }}>
    <Pressable onPress={() => router.back()}><Text style={{ color: t.accent }}>← Back</Text></Pressable>
    <Text style={{ fontSize: 25, fontWeight: '900', color: t.text, marginTop: 15 }}>X Chat</Text>
    <Text style={{ color: t.muted, marginTop: 10 }}>Private messaging is not activated yet. The database foundation is included, but the live conversation interface still needs implementation and testing.</Text>
  </View>;
}
