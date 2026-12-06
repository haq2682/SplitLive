import { View } from 'react-native';

import { GoogleButton, OrDivider, PasswordEye, SwitchLink } from '@/components/AuthBits';
import { AuthTopBar } from '@/components/AuthTopBar';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';

// Markup only. Field rules and messages: CLAUDE.md section 8 "Sign up validation".
// Username hint: muted when empty, pos "@name is available.", neg "@name is already taken. Pick another."
export default function SignUp() {
  return (
    <Screen scroll keyboard padded={false} className="px-6 pt-4">
      <AuthTopBar back />

      <View className="mt-8">
        <Text variant="header" accessibilityRole="header">
          Create your account
        </Text>
        <Text variant="body" tone="ink2" className="mt-1">
          It takes a minute. No card needed.
        </Text>
      </View>

      <View className="mt-6 gap-4">
        <TextField
          label="Full name"
          placeholder="Abdur Rehman"
          autoComplete="name"
          textContentType="name"
          returnKeyType="next"
        />
        <TextField
          label="Unique username"
          prefix="@"
          placeholder="yourname"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username"
          maxLength={20}
          returnKeyType="next"
          hint="3 to 20 characters: letters, numbers or underscore."
        />
        <TextField
          label="Email"
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
        />
        <TextField
          label="Password"
          placeholder="At least 8 characters"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="next"
          right={<PasswordEye shown={false} />}
        />
        <TextField
          label="Confirm password"
          placeholder="Type it again"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          right={<PasswordEye shown={false} />}
        />
      </View>

      <View className="mt-6 gap-3 pb-8">
        {/* Offline: <StatusLine tone="neg" text="You are offline. Reconnect to create your account." /> */}
        <Button label="Create account" />
        <OrDivider />
        <GoogleButton />
        <SwitchLink text="Already have an account?" linkLabel="Log in" href="/login" />
      </View>
    </Screen>
  );
}
