import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View } from 'react-native';
import { useLocalSearchParams, router } from 'expo-router';
import { loadListings } from '../src/lib/data';
import { useTheme } from '../src/theme/ThemeProvider';

export default function Section() {
  const { section, q } = useLocalSearchParams<{ section: string; q?: string }>();
  const t = useTheme();
  const [items, setItems] = useState<any[]>([]);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState('');
  useEffect(() => {
    let live = true;
    const kindMap: Record<string,string> = { marketplace: 'product', services: 'service', deals: 'deal', opportunities: 'opportunity', events: 'event', business: 'business' };
    const kind = kindMap[section ?? ''];
    if (!kind) { setBusy(false); return; }
    loadListings(kind).then(data => { if (live) setItems(data); })
      .catch(e => { if (live) setError(e.message ?? 'Could not load.'); })
      .finally(() => { if (live) setBusy(false); });
    return () => { live = false; };
  }, [section]);
  const title = (section ?? 'discover').replace(/^\w/, c => c.toUpperCase());
  return <ScrollView contentContainerStyle={{ padding: 18, backgroundColor: t.background, flexGrow: 1 }}>
    <Pressable onPress={() => router.back()}><Text style={{ color: t.accent, fontWeight: '700' }}>← Back</Text></Pressable>
    <Text style={{ color: t.text, fontSize: 25, fontWeight: '900', marginTop: 12 }}>{title}</Text>
    {q ? <Text style={{ color: t.muted }}>Search: {q}</Text> : null}
    {busy ? <ActivityIndicator style={{ margin: 25 }} /> : error ? <Text style={{ color: '#B42318', marginTop: 16 }}>{error}</Text> :
      items.length === 0 ? <Text style={{ color: t.muted, marginTop: 16 }}>Nothing has been published here yet.</Text> :
      items.map(item => <View key={item.id} style={{ padding: 14, borderRadius: 13, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, marginTop: 10 }}>
        <Text style={{ color: t.text, fontWeight: '800', fontSize: 16 }}>{item.title}</Text>
        <Text style={{ color: t.muted, marginTop: 6 }}>{item.description}</Text>
        {item.price_amount != null ? <Text style={{ color: t.accent, fontWeight: '800', marginTop: 8 }}>{item.currency || 'USD'} {item.price_amount}</Text> : null}
        {item.location_text ? <Text style={{ color: t.muted, marginTop: 5 }}>{item.location_text}</Text> : null}
      </View>)}
  </ScrollView>;
}
