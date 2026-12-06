import { View } from 'react-native';

import { GoogleButton, OrDivider, PasswordEye, SwitchLink } from '@/components/AuthBits';
import { AuthTopBar } from '@/components/AuthTopBar';
import { Button } from '@/components/Button';
import { Screen } from '@/components/Screen';
import { Text } from '@/components/Text';
import { TextField } from '@/components/TextField';

// Markup only. StatusLine comes from '@/components/StateViews'. Wire with react-hook-form + zod: value/onChangeText, field errors into `error`,
// "That email and password do not match an account." into the form error, offline into the status line
export default function Login() {
  return (
    <Screen scroll keyboard padded={false} className="px-6 pt-4">
      <AuthTopBar back />

      <View className="mt-8">
        <Text variant="header" accessibilityRole="header">
          Welcome back
        </Text>
        <Text variant="body" tone="ink2" className="mt-1">
          Log in to see your groups.
        </Text>
      </View>

      <View className="mt-6 gap-4">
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
          placeholder="Your password"
          secureTextEntry
          autoCapitalize="none"
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          right={<PasswordEye shown={false} />}
        />
      </View>

      <View className="mt-6 gap-3 pb-8">
        {/* Form error goes here: <StatusLine tone="neg" text="That email and password do not match an account." /> */}
        {/* Offline: <StatusLine tone="neg" text="You are offline. Reconnect to log in." /> */}
        <Button label="Log in" />
        <OrDivider />
        <GoogleButton />
        <SwitchLink text="New to SplitLive?" linkLabel="Sign up" href="/signup" />
      </View>
    </Screen>
  );
}
