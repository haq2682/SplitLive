import { Link, type Href } from 'expo-router';
import { Eye, EyeOff } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Button } from '@/components/Button';
import { GoogleIcon } from '@/components/GoogleIcon';
import { IconButton } from '@/components/IconButton';
import { Text } from '@/components/Text';

// "or" divider between the main button and Google
export function OrDivider() {
  return (
    <View className="flex-row items-center gap-3" aria-hidden>
      <View className="h-px flex-1 bg-line" />
      <Text variant="caption" tone="muted">
        or
      </Text>
      <View className="h-px flex-1 bg-line" />
    </View>
  );
}

export function GoogleButton({ onPress, disabled }: { onPress?: () => void; disabled?: boolean }) {
  return (
    <Button
      label="Continue with Google"
      kind="secondary"
      icon={<GoogleIcon />}
      onPress={onPress}
      disabled={disabled}
    />
  );
}

// Eye button inside the password field
export function PasswordEye({ shown, onPress }: { shown: boolean; onPress?: () => void }) {
  return <IconButton icon={shown ? EyeOff : Eye} label={shown ? 'Hide password' : 'Show password'} onPress={onPress} />;
}

// "New to SplitLive? Sign up" line
export function SwitchLink({ text, linkLabel, href }: { text: string; linkLabel: string; href: Href }) {
  return (
    <View className="flex-row flex-wrap items-center justify-center gap-1">
      <Text variant="caption" tone="ink2">
        {text}
      </Text>
      <Link href={href} replace asChild>
        <Pressable accessibilityRole="link" hitSlop={8} className="min-h-11 justify-center">
          <Text variant="caption" tone="accent" className="font-title">
            {linkLabel}
          </Text>
        </Pressable>
      </Link>
    </View>
  );
}
