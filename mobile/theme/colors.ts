import { useColorScheme } from 'react-native';

// Same values as global.css, for props that need a real colour (icons, placeholders)
export const palette = {
  light: {
    bg: '#F4F4F2',
    card: '#FFFFFF',
    ink: '#17171A',
    ink2: '#52525A',
    muted: '#66666E',
    onPrimary: '#FFFFFF',
    accent: '#2F54EB',
    accentText: '#2F54EB',
    pos: '#17703F',
    neg: '#B93C27',
    warn: '#8A5A06',
  },
  dark: {
    bg: '#0E0E10',
    card: '#1B1B1F',
    ink: '#F3F3F4',
    ink2: '#ABABB3',
    muted: '#8F8F97',
    onPrimary: '#0E0E10',
    accent: '#4A67F0',
    accentText: '#8FA3FF',
    pos: '#56C48E',
    neg: '#F07A66',
    warn: '#E3A94F',
  },
};

export type ColorName = keyof typeof palette.light;

export function useColors() {
  return useColorScheme() === 'dark' ? palette.dark : palette.light;
}
