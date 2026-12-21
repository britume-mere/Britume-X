import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, Text, TextInput, View } from 'react-native';
import { Link, router } from 'expo-router';
import { useTheme, presets } from '../src/theme/ThemeProvider';
import { loadPublicPosts, Post } from '../src/lib/data';
import { supabaseReady } from '../src/lib/supabase';

const tiles = [
  ['Discover', 'discover'], ['Marketplace', 'marketplace'], ['Chat', 'chat'],
  ['Services', 'services'], ['Deals', 'deals'], ['Opportunities', 'opportunities'],
  ['Events', 'events'], ['Business', 'business'], ['Daily', 'daily']
];
export default function Home() {
  const t = useTheme();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const load = useCallback(async () => {
    if (!supabaseReady) return;
    setLoading(true); setError('');
    try { setPosts(await loadPublicPosts()); }
    catch (e: any) { setError(e.message ?? 'Could not load feed.'); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);
  const tile = (name: string, route: string) => (
    <Pressable key={route} onPress={() => router.push({ pathname: '/section', params: { section: route } })}
      style={{ width: '31%', minHeight: 76, borderRadius: 15, backgroundColor: t.surface, borderWidth: 1, borderColor: t.border, padding: 10, justifyContent: 'center' }}>
      <Text style={{ fontSize: 13, fontWeight: '700', color: t.text }}>{name}</Text>
      <Text style={{ color: t.muted, fontSize: 11, marginTop: 5 }}>Explore</Text>
    </Pressable>
  );
  return <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 18, paddingBottom: 36 }}
    refreshControl={<RefreshControl refreshing={loading} onRefresh={load} />}>
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
      <View><Text style={{ fontSize: 25, fontWeight: '900', color: t.text }}>BRITUME <Text style={{ color: t.accent }}>X</Text></Text>
        <Text style={{ color: t.muted, fontSize: 12 }}>One App. Endless Possibilities.</Text></View>
      <Pressable onPress={() => router.push('/auth')}><Text style={{ color: t.accent, fontWeight: '700' }}>Account</Text></Pressable>
    </View>
    <TextInput value={query} onChangeText={setQuery} placeholder="Search people, products, services…" placeholderTextColor={t.muted}
      onSubmitEditing={() => router.push({ pathname: '/section', params: { section: 'discover', q: query } })}
      style={{ backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: 13, padding: 13, color: t.text, marginBottom: 16 }} />
    <View style={{ padding: 17, borderRadius: 17, backgroundColor: t.accent, marginBottom: 17 }}>
      <Text style={{ color: 'white', fontWeight: '900', fontSize: 20 }}>Your world, in one place.</Text>
      <Text style={{ color: 'white', opacity: 0.9, marginTop: 5 }}>Discover. Connect. Trade. Grow.</Text>
      <Pressable onPress={() => router.push('/create')} style={{ backgroundColor: 'white', padding: 10, borderRadius: 10, alignSelf: 'flex-start', marginTop: 13 }}>
        <Text style={{ color: t.accent, fontWeight: '800' }}>＋ Create something</Text>
      </Pressable>
    </View>
    <Text style={{ color: t.text, fontWeight: '800', fontSize: 17, marginBottom: 10 }}>Explore BRITUME X</Text>
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', gap: 9 }}>{tiles.map(([n, r]) => tile(n, r))}</View>
    <View style={{ marginTop: 22, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text style={{ color: t.text, fontWeight: '800', fontSize: 18 }}>Community feed</Text>
      <Pressable onPress={() => router.push('/create')}><Text style={{ color: t.accent, fontWeight: '700' }}>＋ Post</Text></Pressable>
    </View>
    {!supabaseReady ? <Text style={{ color: t.muted, marginTop: 12 }}>Connect Supabase to load the live feed.</Text> :
      loading && posts.length === 0 ? <ActivityIndicator style={{ margin: 20 }} /> :
      error ? <Text style={{ color: '#B42318', marginTop: 12 }}>{error}</Text> :
      posts.length === 0 ? <Text style={{ color: t.muted, marginTop: 12 }}>No public posts yet. Be the first to share something.</Text> :
      posts.map(p => <View key={p.id} style={{ backgroundColor: t.surface, borderColor: t.border, borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 10 }}>
        <Text style={{ color: t.text, fontWeight: '800' }}>{p.profiles?.display_name || 'BRITUME member'}</Text>
        <Text style={{ color: t.text, marginTop: 8, lineHeight: 21 }}>{p.body}</Text>
        <Text style={{ color: t.muted, fontSize: 11, marginTop: 9 }}>{new Date(p.created_at).toLocaleString()}</Text>
      </View>)}
    <Pressable onPress={() => router.push('/settings')} style={{ paddingVertical: 18 }}><Text style={{ color: t.accent, fontWeight: '700' }}>Personalize appearance →</Text></Pressable>
  </ScrollView>;
}
