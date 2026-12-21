import React, { useState } from 'react';
import { Alert, Pressable, ScrollView, Text, TextInput } from 'react-native';
import { router } from 'expo-router';
import { createPost, createListing } from '../src/lib/data';
import { useTheme } from '../src/theme/ThemeProvider';

const kinds = ['post','product','service','deal','opportunity','event','business'];
export default function Create() {
  const t = useTheme();
  const [kind, setKind] = useState('post');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [price, setPrice] = useState('');
  const [location, setLocation] = useState('');
  const [busy, setBusy] = useState(false);
  const submit = async () => {
    if (!body.trim() && !title.trim()) return Alert.alert('Add details', 'Write a title or description first.');
    setBusy(true);
    try {
      if (kind === 'post') {
        await createPost(body);
      } else {
        await createListing({
          title: title.trim(), description: body.trim(), kind,
          price_amount: price.trim() ? Number(price) : null,
          currency: 'USD', location_text: location.trim() || null
        });
      }
      Alert.alert('Published', 'Your content was submitted successfully.');
      router.replace('/home');
    } catch (e: any) { Alert.alert('Could not publish', e.message ?? 'Please try again.'); }
    finally { setBusy(false); }
  };
  const inputStyle = { borderWidth: 1 as const, borderColor: t.border, borderRadius: 12, padding: 13, marginTop: 12, color: t.text, backgroundColor: t.surface };
  return <ScrollView contentContainerStyle={{ padding: 20, backgroundColor: t.background, flexGrow: 1 }}>
    <Text style={{ fontSize: 25, fontWeight: '900', color: t.text }}>Create</Text>
    <Text style={{ color: t.muted, marginTop: 5 }}>Choose what you want to publish.</Text>
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 16 }}>
      {kinds.map(k => <Pressable key={k} onPress={() => setKind(k)} style={{ padding: 10, marginRight: 7, borderRadius: 10, backgroundColor: kind === k ? t.accent : t.surface, borderWidth: 1, borderColor: t.border }}>
        <Text style={{ color: kind === k ? 'white' : t.text, fontWeight: '700', textTransform: 'capitalize' }}>{k}</Text>
      </Pressable>)}
    </ScrollView>
    {kind !== 'post' && <TextInput value={title} onChangeText={setTitle} placeholder="Title" style={inputStyle} />}
    <TextInput value={body} onChangeText={setBody} placeholder={kind === 'post' ? 'What would you like to share?' : 'Description'} multiline style={[inputStyle, { minHeight: 130, textAlignVertical: 'top' }]} />
    {kind !== 'post' && <TextInput value={price} onChangeText={setPrice} placeholder="Price (optional, numbers only)" keyboardType="decimal-pad" style={inputStyle} />}
    {kind !== 'post' && <TextInput value={location} onChangeText={setLocation} placeholder="Location (optional)" style={inputStyle} />}
    <Pressable onPress={submit} disabled={busy} style={{ backgroundColor: t.accent, borderRadius: 12, padding: 15, marginTop: 18, alignItems: 'center' }}>
      <Text style={{ color: 'white', fontWeight: '800' }}>{busy ? 'Publishing…' : 'Publish'}</Text>
    </Pressable>
  </ScrollView>;
}
