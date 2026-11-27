import { ThemeColor } from '@openlearn/schema';

export interface ThemePalette {
  id: ThemeColor;
  name: string;
  main: string;
  dark: string;
  light: string;
  accent: string;
}

export const THEMES: Record<ThemeColor, ThemePalette> = {
  navy: { id: 'navy', name: 'Navy', main: '#1b3b6f', dark: '#12284d', light: '#e8f0fe', accent: '#ffc800' },
  blue: { id: 'blue', name: 'Blue', main: '#2563eb', dark: '#1d4ed8', light: '#dbeafe', accent: '#ffc800' },
  green: { id: 'green', name: 'Emerald', main: '#16a34a', dark: '#15803d', light: '#dcfce7', accent: '#ffc800' },
  orange: { id: 'orange', name: 'Amber', main: '#ea580c', dark: '#c2410c', light: '#ffedd5', accent: '#1b3b6f' },
  rose: { id: 'rose', name: 'Rose', main: '#e11d48', dark: '#be123c', light: '#ffe4e6', accent: '#ffc800' },
  purple: { id: 'purple', name: 'Indigo', main: '#7c3aed', dark: '#6d28d9', light: '#ede9fe', accent: '#ffc800' },
  teal: { id: 'teal', name: 'Teal', main: '#0d9488', dark: '#0f766e', light: '#ccfbf1', accent: '#ffc800' },
};

export interface TopicInfo {
  id: string;
  label: string;
  ico: string;
  theme: ThemeColor;
}

export const TOPICS: TopicInfo[] = [
  { id: 'all', label: 'All Topics', ico: '✨', theme: 'navy' },
  { id: 'languages', label: 'Languages', ico: '🗣️', theme: 'navy' },
  { id: 'fitness', label: 'Fitness & Body', ico: '💪', theme: 'blue' },
  { id: 'coding', label: 'Coding & Tech', ico: '💻', theme: 'purple' },
  { id: 'cooking', label: 'Cooking & Food', ico: '🍳', theme: 'orange' },
  { id: 'music', label: 'Music & Audio', ico: '🎵', theme: 'orange' },
  { id: 'science', label: 'Science & Mind', ico: '🧪', theme: 'rose' },
  { id: 'life', label: 'Money & Life', ico: '💰', theme: 'teal' },
  { id: 'art', label: 'Art & Hobbies', ico: '🎨', theme: 'orange' },
];

export function getTheme(theme?: ThemeColor): ThemePalette {
  return THEMES[theme || 'navy'] || THEMES.navy;
}
