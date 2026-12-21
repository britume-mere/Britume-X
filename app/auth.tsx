
import React, { useState } from 'react';
import {
  Alert,
  Pressable,
  Text,
  TextInput,
  View,
  Platform
} from 'react-native';
import { router } from 'expo-router';
import { useTheme } from '../src/theme/ThemeProvider';

export default function Auth() {
  const t = useTheme();

  const [mode, setMode] = useState<'in' | 'up'>('in');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  const showMessage = (title: string, message: string) => {
    if (Platform.OS === 'web') {
      window.alert(`${title}\n\n${message}`);
    } else {
      Alert.alert(title, message);
    }
  };

  const submit = async () => {
    if (!email.includes('@') || password.length < 8 ||
        (mode === 'up' && !name.trim())) {
      showMessage(
        'Check your details',
        'Enter a valid email, a password with at least 8 characters, and your name when registering.'
      );
      return;
    }

    setBusy(true);

    try {
      // Load authentication code only when the user submits.
      const { signIn, signUp } = await import('../src/lib/auth');
      const { supabaseReady } = await import('../src/lib/supabase');

      if (!supabaseReady) {
        showMessage(
          'Supabase not connected',
          'Add your project URL and publishable key to your environment variables.'
        );
        return;
      }

      if (mode === 'up') {
        await signUp(email, password, name);
      } else {
        await signIn(email, password);
      }

      showMessage(
        'Success',
        mode === 'up'
          ? 'Account created. Check your email if confirmation is required.'
          : 'You are signed in.'
      );

      router.replace('/home');

    } catch (error: any) {
      showMessage(
        'Could not continue',
        error?.message ?? 'Please try again.'
      );
    } finally {
      setBusy(false);
    }
  };

  const field = (
    value: string,
    set: (value: string) => void,
    placeholder: string,
    secure = false
  ) => (
    <TextInput
      value={value}
      onChangeText={set}
      placeholder={placeholder}
      secureTextEntry={secure}
      autoCapitalize="none"
      placeholderTextColor={t.muted}
      style={{
        borderWidth: 1,
        borderColor: t.border,
        borderRadius: 12,
        padding: 13,
        marginTop: 11,
        color: t.text,
        backgroundColor: t.surface
      }}
    />
  );

  return (
    <View
      style={{
        flex: 1,
        padding: 22,
        justifyContent: 'center',
        backgroundColor: t.background
      }}
    >
      <Text
        style={{
          color: t.text,
          fontSize: 27,
          fontWeight: '900'
        }}
      >
        {mode === 'in' ? 'Welcome back' : 'Join BRITUME X'}
      </Text>

      <Text style={{ color: t.muted, marginTop: 5 }}>
        Use your email and password.
      </Text>

      {mode === 'up' && field(name, setName, 'Full name')}

      {field(email, setEmail, 'Email address')}

      {field(password, setPassword, 'Password (8+ characters)', true)}

      <Pressable
        onPress={submit}
        disabled={busy}
        style={{
          backgroundColor: t.accent,
          borderRadius: 12,
          padding: 14,
          marginTop: 18,
          alignItems: 'center',
          opacity: busy ? 0.6 : 1
        }}
      >
        <Text style={{ color: 'white', fontWeight: '800' }}>
          {busy
            ? 'Please wait…'
            : mode === 'in'
              ? 'Sign in'
              : 'Create account'}
        </Text>
      </Pressable>

      <Pressable
        onPress={() => setMode(mode === 'in' ? 'up' : 'in')}
        style={{ padding: 14, alignItems: 'center' }}
      >
        <Text style={{ color: t.accent }}>
          {mode === 'in'
            ? 'Create a new account'
            : 'I already have an account'}
        </Text>
      </Pressable>

      <Pressable onPress={() => router.back()}>
        <Text style={{ color: t.muted, textAlign: 'center' }}>
          Back
        </Text>
      </Pressable>
    </View>
  );
}
