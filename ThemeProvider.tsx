import React, { createContext, useContext, useMemo, useState } from 'react';
import { View } from 'react-native';

type ThemeValue = {
  accent: string;
  brightness: number;
  setAccent: (value: string) => void;
  setBrightness: (value: number) => void;
  background: string;
  surface: string;
  text: string;
  muted: string;
  border: string;
};
const ThemeContext = createContext<ThemeValue | null>(null);
const presets = ['#2864E8', '#7C3AED', '#0F9D78', '#D97706', '#DB2777', '#111827', '#0891B2'];

function mix(hex: string, amount: number) {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  const channels = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  const target = amount < 0 ? 0 : 255;
  const factor = Math.abs(amount) / 100;
  return '#' + channels.map(c => Math.round(c + (target - c) * factor).toString(16).padStart(2, '0')).join('');
}
export { presets };
export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [accent, setAccent] = useState(presets[0]);
  const [brightness, setBrightness] = useState(0);
  const value = useMemo(() => ({
    accent, brightness, setAccent, setBrightness,
    background: mix('#F4F6FA', brightness),
    surface: mix('#FFFFFF', brightness),
    text: brightness > 55 ? '#111827' : '#172033',
    muted: '#667085',
    border: '#E5E9F0'
  }), [accent, brightness]);
  return <ThemeContext.Provider value={value}><View style={{ flex: 1, backgroundColor: value.background }}>{children}</View></ThemeContext.Provider>;
}
export function useTheme() {
  const value = useContext(ThemeContext);
  if (!value) throw new Error('useTheme must be used inside ThemeProvider');
  return value;
}
