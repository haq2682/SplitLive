import { View } from 'react-native';

import { AuthTopBar } from '@/components/AuthTopBar';
import { Avatar } from '@/components/Avatar';
import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';

// Markup only. Shown after POST /api/auth/google returns 202 (new Google user).
// Name and email come from Google; username is prefilled with the lowercased first name
export default function GoogleUsername() {
  return (
    <Screen scroll keyboard padded={false} className="px-6 pt-4">
      <AuthTopBar back />

      <View className="mt-8">
        <Text variant="header" accessibilityRole="header">
          One more step
        </Text>
        <Text variant="body" tone="ink2" className="mt-1">
          Pick a username so friends can find you.
        </Text>
      </View>

      <Card className="mt-6 flex-row items-center gap-3">
        <Avatar name="Abdur Rehman" color={0} />
        <View className="min-w-0 flex-1">
          <Text variant="strong" numberOfLines={1}>
            Abdur Rehman
          </Text>
          <Text variant="caption" tone="muted" numberOfLines={1}>
            abdur@example.com
          </Text>
        </View>
      </Card>

      <TextField
        className="mt-4"
        label="Unique username"
        prefix="@"
        placeholder="yourname"
        defaultValue="abdur"
        autoCapitalize="none"
        autoCorrect={false}
        maxLength={20}
        returnKeyType="go"
        hint="@abdur is available."
        hintTone="pos"
      />

      <View className="mt-6 gap-1 pb-8">
        <Button label="Create account" />
        <Button label="Use a different Google account" kind="secondary" className="mt-2" />
      </View>
    </Screen>
  );
}
