import { router } from 'expo-router';
import { ArrowLeft, Moon, Sun } from 'lucide-react-native';
import { useColorScheme, View } from 'react-native';

import { IconButton } from '@/components/IconButton';
import { Wordmark } from '@/components/Wordmark';

type Props = {
  back?: boolean;
  onToggleTheme?: () => void;
};

// Top row of the auth screens: optional back, wordmark, theme toggle (sun in dark, moon in light)
export function AuthTopBar({ back = false, onToggleTheme }: Props) {
  const isDark = useColorScheme() === 'dark';

  return (
    <View className="min-h-11 flex-row items-center gap-1">
      {back ? <IconButton icon={ArrowLeft} label="Back" color="ink" className="-ml-2" onPress={() => router.back()} /> : null}
      <Wordmark />
      <IconButton
        icon={isDark ? Sun : Moon}
        label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        className="ml-auto -mr-2"
        onPress={onToggleTheme}
      />
    </View>
  );
}
